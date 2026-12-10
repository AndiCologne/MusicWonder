// Gemeinsame Hilfsfunktionen für alle API-Endpunkte (Cloudflare Pages Functions + D1)

const SCHEMA_VERSION = "3";
let schemaReady = false;

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS parties (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     code TEXT NOT NULL UNIQUE,
     name TEXT NOT NULL,
     open INTEGER NOT NULL DEFAULT 1,
     ended INTEGER NOT NULL DEFAULT 0,
     max_wishes INTEGER NOT NULL DEFAULT 5,
     created_at INTEGER NOT NULL
   )`,
  `CREATE TABLE IF NOT EXISTS wishes (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     party_id INTEGER NOT NULL,
     track_id TEXT NOT NULL,
     title TEXT NOT NULL,
     artist TEXT NOT NULL,
     album TEXT,
     artwork TEXT,
     duration INTEGER,
     device TEXT NOT NULL,
     status TEXT NOT NULL DEFAULT 'open',
     created_at INTEGER NOT NULL,
     updated_at INTEGER,
     apple_url TEXT -- derzeit ungenutzt (Apple-Music-Link, Versuch vom 6.12.2026)
   )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS wishes_party_track ON wishes(party_id, track_id)`,
  `CREATE INDEX IF NOT EXISTS wishes_party_status ON wishes(party_id, status)`,
  `CREATE TABLE IF NOT EXISTS votes (
     wish_id INTEGER NOT NULL,
     device TEXT NOT NULL,
     created_at INTEGER NOT NULL,
     PRIMARY KEY (wish_id, device)
   )`,
];

export async function db(env) {
  if (!env.DB) {
    throw new HttpError(500, "Die Datenbank ist nicht verbunden (D1-Binding „DB“ fehlt).");
  }
  if (!schemaReady) {
    const DB = env.DB;
    await DB.prepare("CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT)").run();
    const row = await DB.prepare("SELECT value FROM meta WHERE key = 'schema_version'").first();
    if (row && row.value === "2") {
      // Version 2 → 3: Spalte für den Apple-Music-Link ergänzen, Daten bleiben erhalten
      try {
        await DB.prepare("ALTER TABLE wishes ADD COLUMN apple_url TEXT").run();
      } catch (err) {
        if (!/duplicate column/i.test(String(err && err.message))) throw err;
      }
      await DB.batch([
        ...SCHEMA.map((sql) => DB.prepare(sql)),
        DB.prepare("UPDATE meta SET value = ? WHERE key = 'schema_version'").bind(SCHEMA_VERSION),
      ]);
    } else if (!row || row.value !== SCHEMA_VERSION) {
      // Version 1 (oder unbekannt) hatte keine Partys: alte Testdaten verwerfen und neu anlegen
      await DB.batch([
        DB.prepare("DROP TABLE IF EXISTS votes"),
        DB.prepare("DROP TABLE IF EXISTS wishes"),
        DB.prepare("DROP TABLE IF EXISTS settings"),
        ...SCHEMA.map((sql) => DB.prepare(sql)),
        DB.prepare(
          "INSERT INTO meta (key, value) VALUES ('schema_version', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
        ).bind(SCHEMA_VERSION),
      ]);
    } else {
      await DB.batch(SCHEMA.map((sql) => DB.prepare(sql)));
    }
    schemaReady = true;
  }
  return env.DB;
}

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

export function handle(fn) {
  return async (context) => {
    try {
      return await fn(context);
    } catch (err) {
      if (err instanceof HttpError) return json({ error: err.message }, err.status);
      console.error(err);
      return json({ error: "Interner Fehler. Bitte später noch einmal versuchen." }, 500);
    }
  };
}

export function deviceId(request) {
  const id = request.headers.get("x-device") || "";
  if (!/^[a-zA-Z0-9-]{16,64}$/.test(id)) {
    throw new HttpError(400, "Gerätekennung fehlt. Bitte die Seite neu laden.");
  }
  return id;
}

export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    throw new HttpError(400, "Ungültige Anfrage.");
  }
}

// ---------- Partys ----------

// Ohne leicht verwechselbare Zeichen (0/O, 1/I/L)
const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export function newPartyCode(length = 6) {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (b) => CODE_ALPHABET[b % CODE_ALPHABET.length]).join("");
}

export function normalizeCode(code) {
  return String(code || "").trim().toUpperCase();
}

function partyOut(p) {
  return {
    id: p.id,
    code: p.code,
    name: p.name,
    open: !!p.open,
    ended: !!p.ended,
    max_wishes: p.max_wishes,
    created_at: p.created_at,
  };
}

// Party für Gäste anhand des Codes (Header „x-party“)
export async function partyFromRequest(DB, request) {
  const code = normalizeCode(request.headers.get("x-party"));
  if (!/^[A-Z0-9]{4,12}$/.test(code)) throw new HttpError(404, "Diese Party gibt es nicht. Bitte den Code prüfen.");
  const p = await DB.prepare("SELECT * FROM parties WHERE code = ?").bind(code).first();
  if (!p) throw new HttpError(404, "Diese Party gibt es nicht. Bitte den Code prüfen.");
  if (p.ended) throw new HttpError(410, "Diese Party ist beendet. Danke fürs Mitmachen!");
  return partyOut(p);
}

// Party für den DJ anhand der ID
export async function partyById(DB, id) {
  const pid = parseInt(id, 10);
  if (!pid) throw new HttpError(400, "Keine Party ausgewählt.");
  const p = await DB.prepare("SELECT * FROM parties WHERE id = ?").bind(pid).first();
  if (!p) throw new HttpError(404, "Diese Party gibt es nicht mehr.");
  return partyOut(p);
}

export async function listParties(DB) {
  const { results } = await DB.prepare(
    `SELECT p.*,
            (SELECT COUNT(*) FROM wishes w WHERE w.party_id = p.id AND w.status IN ('open', 'queued')) AS open_wishes,
            (SELECT COUNT(*) FROM wishes w WHERE w.party_id = p.id) AS all_wishes
       FROM parties p
      ORDER BY p.ended ASC, p.created_at DESC`
  ).all();
  return results.map((p) => ({ ...partyOut(p), open_wishes: p.open_wishes, all_wishes: p.all_wishes }));
}

// ---------- DJ ----------

export function requireDj(request, env) {
  const expected = env.DJ_PASSWORD;
  if (!expected) {
    throw new HttpError(500, "Kein DJ-Passwort gesetzt (Variable „DJ_PASSWORD“ fehlt).");
  }
  const given = request.headers.get("x-dj-password") || "";
  if (!safeEqual(given, expected)) {
    throw new HttpError(401, "Falsches Passwort.");
  }
}

function safeEqual(a, b) {
  const enc = new TextEncoder();
  const x = enc.encode(a);
  const y = enc.encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) {
    diff |= (x[i] || 0) ^ (y[i] || 0);
  }
  return diff === 0;
}

// ---------- Wünsche ----------

// Wünsche einer Party inkl. Stimmenzahl; "voted" zeigt, ob dieses Gerät schon abgestimmt hat,
// "mine", ob der Wunsch von diesem Gerät stammt. Status: open | queued (eingeplant) | played | rejected
export async function listWishes(DB, partyId, status, device = "") {
  const { results } = await DB.prepare(
    `SELECT w.id, w.track_id, w.title, w.artist, w.album, w.artwork, w.duration,
            w.status, w.created_at, w.updated_at,
            COUNT(v.device) AS votes,
            COALESCE(MAX(v.device = ?1), 0) AS voted,
            (w.device = ?1 AND ?1 <> '') AS mine
       FROM wishes w
       LEFT JOIN votes v ON v.wish_id = w.id
      WHERE w.party_id = ?2 AND w.status = ?3
      GROUP BY w.id
      ORDER BY ${status === "open" ? "votes DESC, w.created_at ASC" : status === "queued" ? "w.updated_at ASC" : "w.updated_at DESC"}
      LIMIT 300`
  )
    .bind(device, partyId, status)
    .all();
  return results.map((r) => ({ ...r, voted: !!r.voted, mine: !!r.mine }));
}

// Einheitlicher Schlüssel für einen Song, unabhängig von der Suchquelle
// (gleicher Interpret + gleicher Titel = derselbe Wunsch). Identisch in public/app.js.
export function songKey(artist, title) {
  const norm = (s) =>
    String(s || "")
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/\(.*?\)|\[.*?\]/g, " ")
      .replace(/\s-\s.*$/, " ")
      .replace(/\b(feat|ft|featuring)\b.*$/, " ")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const mainArtist = String(artist || "").split(/,|&|\sx\s|\sand\s|\sund\s/i)[0];
  const t = norm(title) || String(title || "").toLowerCase().trim();
  return (norm(mainArtist) + "|" + t).slice(0, 200);
}


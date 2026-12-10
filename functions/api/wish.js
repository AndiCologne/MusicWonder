import { db, partyFromRequest, json, handle, deviceId, readJson, songKey, HttpError } from "../../lib/db.js";

// Erlaubte Bildquellen: Apple, Spotify, Deezer
const ARTWORK = /^https:\/\/(is\d+-ssl\.mzstatic\.com|i\.scdn\.co|[a-z0-9-]+\.dzcdn\.net)\/[^\s"'<>]+$/;

function text(value, max) {
  return String(value ?? "").trim().slice(0, max);
}

// POST /api/wish – einen Song wünschen (der Wünschende stimmt automatisch mit ab)
export const onRequestPost = handle(async ({ request, env }) => {
  const device = deviceId(request);
  const body = await readJson(request);

  const title = text(body.title, 200);
  const artist = text(body.artist, 200);
  const album = text(body.album, 200);
  const artwork = ARTWORK.test(body.artwork || "") ? body.artwork : null;
  const duration = Number.isFinite(body.duration) ? Math.round(body.duration) : null;

  if (!title || !artist) throw new HttpError(400, "Ungültiger Song.");
  const key = songKey(artist, title);

  const DB = await db(env);
  const party = await partyFromRequest(DB, request);
  if (!party.open) throw new HttpError(403, "Der DJ nimmt gerade keine Wünsche an.");

  const now = Date.now();
  const existing = await DB.prepare("SELECT id, status FROM wishes WHERE party_id = ? AND track_id = ?")
    .bind(party.id, key)
    .first();

  if (existing) {
    if (existing.status === "played") throw new HttpError(409, "Dieser Song wurde schon gespielt.");
    if (existing.status === "queued") throw new HttpError(409, "Dieser Song ist schon eingeplant ;-)");
    if (existing.status === "rejected") throw new HttpError(409, "Dieser Song steht heute nicht auf der Liste.");
    await DB.prepare("INSERT OR IGNORE INTO votes (wish_id, device, created_at) VALUES (?, ?, ?)")
      .bind(existing.id, device, now)
      .run();
    return json({ ok: true, message: "Den Song hat sich schon jemand gewünscht – deine Stimme ist dabei!" });
  }

  const mine = await DB.prepare("SELECT COUNT(*) AS n FROM wishes WHERE party_id = ? AND device = ?")
    .bind(party.id, device)
    .first();
  if (mine.n >= party.max_wishes) {
    throw new HttpError(429, `Deine Wünsche sind aufgebraucht (${party.max_wishes} pro Gast). Stimm doch für die Wünsche der anderen ab!`);
  }

  const res = await DB.prepare(
    `INSERT INTO wishes (party_id, track_id, title, artist, album, artwork, duration, device, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'open', ?, ?)`
  )
    .bind(party.id, key, title, artist, album || null, artwork, duration, device, now, now)
    .run();

  await DB.prepare("INSERT OR IGNORE INTO votes (wish_id, device, created_at) VALUES (?, ?, ?)")
    .bind(res.meta.last_row_id, device, now)
    .run();

  return json({ ok: true, message: "Dein Wunsch ist beim DJ angekommen!" });
});

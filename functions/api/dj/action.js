import { db, partyById, newPartyCode, json, handle, requireDj, readJson, HttpError } from "../../../lib/db.js";

function maxWishes(value) {
  const n = parseInt(value, 10);
  if (!(n >= 1 && n <= 100)) throw new HttpError(400, "Wünsche pro Gast: bitte 1 bis 100.");
  return n;
}

function partyName(value) {
  const name = String(value || "").trim().slice(0, 80);
  if (!name) throw new HttpError(400, "Bitte einen Namen für die Party eingeben.");
  return name;
}

// POST /api/dj/action – Aktionen des DJs (nur mit DJ-Passwort)
//   { action: "login" }                                  – prüft nur das Passwort
//   { action: "create_party", name, max_wishes }         – neue Party mit Code
//   { action: "settings", party, name?, open?, max_wishes? }
//   { action: "end_party", party, ended: true|false }    – Party beenden / wieder öffnen
//   { action: "reset", party }                           – alle Wünsche der Party löschen
//   { action: "delete_party", party }                    – Party samt Wünschen löschen
//   { action: "status", party, id, status }              – Wunsch: open | queued | played | rejected
//   { action: "delete", party, id }                      – Wunsch löschen
export const onRequestPost = handle(async ({ request, env }) => {
  requireDj(request, env);
  const body = await readJson(request);
  const DB = await db(env);
  const now = Date.now();

  if (body.action === "login") return json({ ok: true });

  if (body.action === "create_party") {
    const name = partyName(body.name);
    const max = body.max_wishes === undefined ? 5 : maxWishes(body.max_wishes);
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = newPartyCode();
      const taken = await DB.prepare("SELECT 1 AS x FROM parties WHERE code = ?").bind(code).first();
      if (taken) continue;
      const res = await DB.prepare(
        "INSERT INTO parties (code, name, open, ended, max_wishes, created_at) VALUES (?, ?, 1, 0, ?, ?)"
      )
        .bind(code, name, max, now)
        .run();
      return json({ ok: true, id: res.meta.last_row_id, code });
    }
    throw new HttpError(500, "Es konnte kein freier Code erzeugt werden. Bitte noch einmal versuchen.");
  }

  const party = await partyById(DB, body.party);
  const wishIds = "SELECT id FROM wishes WHERE party_id = ?";

  switch (body.action) {
    case "settings": {
      const sets = [];
      const args = [];
      if (body.name !== undefined) { sets.push("name = ?"); args.push(partyName(body.name)); }
      if (typeof body.open === "boolean") { sets.push("open = ?"); args.push(body.open ? 1 : 0); }
      if (body.max_wishes !== undefined) { sets.push("max_wishes = ?"); args.push(maxWishes(body.max_wishes)); }
      if (sets.length) {
        await DB.prepare(`UPDATE parties SET ${sets.join(", ")} WHERE id = ?`).bind(...args, party.id).run();
      }
      return json({ ok: true });
    }

    case "end_party":
      await DB.prepare("UPDATE parties SET ended = ?, open = CASE WHEN ? = 1 THEN 0 ELSE open END WHERE id = ?")
        .bind(body.ended ? 1 : 0, body.ended ? 1 : 0, party.id)
        .run();
      return json({ ok: true });

    case "reset":
      await DB.batch([
        DB.prepare(`DELETE FROM votes WHERE wish_id IN (${wishIds})`).bind(party.id),
        DB.prepare("DELETE FROM wishes WHERE party_id = ?").bind(party.id),
      ]);
      return json({ ok: true });

    case "delete_party":
      await DB.batch([
        DB.prepare(`DELETE FROM votes WHERE wish_id IN (${wishIds})`).bind(party.id),
        DB.prepare("DELETE FROM wishes WHERE party_id = ?").bind(party.id),
        DB.prepare("DELETE FROM parties WHERE id = ?").bind(party.id),
      ]);
      return json({ ok: true });

    case "status": {
      const id = parseInt(body.id, 10);
      if (!id || !["open", "queued", "played", "rejected"].includes(body.status)) {
        throw new HttpError(400, "Ungültige Aktion.");
      }
      await DB.prepare("UPDATE wishes SET status = ?, updated_at = ? WHERE id = ? AND party_id = ?")
        .bind(body.status, now, id, party.id)
        .run();
      return json({ ok: true });
    }

    default:
      throw new HttpError(400, "Unbekannte Aktion.");
  }
});


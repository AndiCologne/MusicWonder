import { db, partyById, listWishes, json, handle, requireDj } from "../../../lib/db.js";

// GET /api/dj/state?party=<ID> – Dashboard-Daten einer Party (nur mit DJ-Passwort)
export const onRequestGet = handle(async ({ request, env }) => {
  requireDj(request, env);
  const DB = await db(env);
  const party = await partyById(DB, new URL(request.url).searchParams.get("party"));
  const [open, queued, played, rejected] = await Promise.all([
    listWishes(DB, party.id, "open"),
    listWishes(DB, party.id, "queued"),
    listWishes(DB, party.id, "played"),
    listWishes(DB, party.id, "rejected"),
  ]);
  const guests = await DB.prepare(
    `SELECT COUNT(DISTINCT device) AS n FROM (
       SELECT device FROM wishes WHERE party_id = ?1
       UNION
       SELECT v.device FROM votes v JOIN wishes w ON w.id = v.wish_id WHERE w.party_id = ?1
     )`
  )
    .bind(party.id)
    .first();
  return json({ party, open, queued, played, rejected, guests: guests.n });
});

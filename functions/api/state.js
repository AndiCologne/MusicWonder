import { db, partyFromRequest, listWishes, json, handle, deviceId } from "../../lib/db.js";

// GET /api/state – alles, was die Gästeseite braucht (Party über Header „x-party“)
export const onRequestGet = handle(async ({ request, env }) => {
  const device = deviceId(request);
  const DB = await db(env);
  const party = await partyFromRequest(DB, request);
  const queued = await listWishes(DB, party.id, "queued", device);
  const open = await listWishes(DB, party.id, "open", device);
  const played = (await listWishes(DB, party.id, "played", device)).slice(0, 5);
  const mine = await DB.prepare("SELECT COUNT(*) AS n FROM wishes WHERE party_id = ? AND device = ?")
    .bind(party.id, device)
    .first();
  return json({
    code: party.code,
    party_name: party.name,
    open: party.open,
    max_wishes: party.max_wishes,
    my_wishes: mine.n,
    wishes: [...queued, ...open],
    played,
  });
});

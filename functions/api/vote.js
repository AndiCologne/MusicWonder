import { db, partyFromRequest, json, handle, deviceId, readJson, HttpError } from "../../lib/db.js";

// POST /api/vote – Stimme für einen Wunsch abgeben oder zurücknehmen
export const onRequestPost = handle(async ({ request, env }) => {
  const device = deviceId(request);
  const body = await readJson(request);
  const id = parseInt(body.id, 10);
  if (!id) throw new HttpError(400, "Ungültiger Wunsch.");

  const DB = await db(env);
  const party = await partyFromRequest(DB, request);
  const wish = await DB.prepare("SELECT id, status FROM wishes WHERE id = ? AND party_id = ?")
    .bind(id, party.id)
    .first();
  if (wish && wish.status === "queued") throw new HttpError(409, "Dieser Song ist schon eingeplant ;-)");
  if (!wish || wish.status !== "open") throw new HttpError(404, "Diesen Wunsch gibt es nicht mehr.");

  const had = await DB.prepare("SELECT 1 AS x FROM votes WHERE wish_id = ? AND device = ?")
    .bind(id, device)
    .first();

  if (had) {
    await DB.prepare("DELETE FROM votes WHERE wish_id = ? AND device = ?").bind(id, device).run();
  } else {
    await DB.prepare("INSERT INTO votes (wish_id, device, created_at) VALUES (?, ?, ?)")
      .bind(id, device, Date.now())
      .run();
  }
  return json({ ok: true, voted: !had });
});

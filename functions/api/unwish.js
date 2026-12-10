import { db, partyFromRequest, json, handle, deviceId, readJson, HttpError } from "../../lib/db.js";

// POST /api/unwish – eigenen Wunsch wieder entfernen, solange der DJ ihn nicht eingeplant oder gespielt hat
export const onRequestPost = handle(async ({ request, env }) => {
  const device = deviceId(request);
  const body = await readJson(request);
  const id = parseInt(body.id, 10);
  if (!id) throw new HttpError(400, "Ungültiger Wunsch.");

  const DB = await db(env);
  const party = await partyFromRequest(DB, request);
  const wish = await DB.prepare("SELECT id, device, status FROM wishes WHERE id = ? AND party_id = ?")
    .bind(id, party.id)
    .first();

  if (!wish) throw new HttpError(404, "Diesen Wunsch gibt es nicht mehr.");
  if (wish.device !== device) throw new HttpError(403, "Du kannst nur deine eigenen Wünsche entfernen.");
  if (wish.status === "queued" || wish.status === "played") {
    throw new HttpError(409, "Song bereits gespielt bzw. eingeplant ;-)");
  }

  await DB.batch([
    DB.prepare("DELETE FROM votes WHERE wish_id = ?").bind(id),
    DB.prepare("DELETE FROM wishes WHERE id = ?").bind(id),
  ]);
  return json({ ok: true, message: "Dein Wunsch wurde entfernt." });
});

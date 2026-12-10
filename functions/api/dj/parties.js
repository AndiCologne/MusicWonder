import { db, listParties, json, handle, requireDj } from "../../../lib/db.js";

// GET /api/dj/parties – alle Partys mit Anzahl der Wünsche (nur mit DJ-Passwort)
export const onRequestGet = handle(async ({ request, env }) => {
  requireDj(request, env);
  const DB = await db(env);
  return json({ parties: await listParties(DB) });
});

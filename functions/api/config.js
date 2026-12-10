import { json, handle } from "../../lib/db.js";

// GET /api/config – öffentliche Einstellungen für die Gästeseite
// SUPPORT_EMAIL (optional, Cloudflare-Variable): Kontaktadresse im Fußbereich
export const onRequestGet = handle(async ({ env }) => {
  const email = String(env.SUPPORT_EMAIL || "").trim();
  return json({
    support_email: /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(email) ? email : null,
  });
});

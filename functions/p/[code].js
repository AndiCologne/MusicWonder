// GET /p/<CODE> – liefert die Gästeseite aus; der Code wird im Browser aus der Adresse gelesen
export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  url.pathname = "/";
  url.search = "";
  const res = await env.ASSETS.fetch(new Request(url.toString(), { headers: request.headers }));
  const out = new Response(res.body, res);
  out.headers.set("cache-control", "no-cache");
  return out;
}

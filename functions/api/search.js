import { json, handle, HttpError } from "../../lib/db.js";

// GET /api/search?q=…
// Sucht nacheinander bei Spotify (falls Zugangsdaten hinterlegt), Deezer und Apple (iTunes).
// Ergebnisse werden eine Stunde zwischengespeichert.
export const onRequestGet = handle(async ({ request, env, waitUntil }) => {
  const q = (new URL(request.url).searchParams.get("q") || "").trim().replace(/\s+/g, " ").slice(0, 100);
  if (q.length < 2) return json({ source: null, results: [] });

  const cache = caches.default;
  const cacheKey = new Request("https://cache.musicwonder.invalid/search?q=" + encodeURIComponent(q.toLowerCase()));
  const cached = await cache.match(cacheKey);
  if (cached) return json(await cached.json());

  const sources = [];
  if (env.SPOTIFY_CLIENT_ID && env.SPOTIFY_CLIENT_SECRET) sources.push(["spotify", spotify]);
  sources.push(["deezer", deezer], ["apple", itunes]);

  const errors = [];
  for (const [name, fn] of sources) {
    try {
      const results = await fn(q, env);
      const payload = { source: name, results };
      waitUntil(
        cache.put(
          cacheKey,
          new Response(JSON.stringify(payload), {
            headers: { "content-type": "application/json", "cache-control": "public, max-age=3600" },
          })
        )
      );
      return json(payload);
    } catch (err) {
      errors.push(name + ": " + err.message);
    }
  }
  console.warn("Suche fehlgeschlagen:", errors.join(" | "));
  throw new HttpError(502, "Die Suche ist gerade nicht erreichbar.");
});

async function getJson(url, init) {
  const res = await fetch(url, init);
  if (!res.ok) throw new Error("HTTP " + res.status);
  try {
    return await res.json();
  } catch {
    throw new Error("keine gültige Antwort");
  }
}

// ---------- Spotify (Client Credentials, nur Katalogsuche) ----------
let spotifyToken = null;
let spotifyTokenExpires = 0;

async function spotify(q, env) {
  if (!spotifyToken || Date.now() > spotifyTokenExpires - 60000) {
    const tok = await getJson("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        authorization: "Basic " + btoa(env.SPOTIFY_CLIENT_ID + ":" + env.SPOTIFY_CLIENT_SECRET),
        "content-type": "application/x-www-form-urlencoded",
      },
      body: "grant_type=client_credentials",
    });
    spotifyToken = tok.access_token;
    spotifyTokenExpires = Date.now() + (tok.expires_in || 3600) * 1000;
  }
  const params = new URLSearchParams({ q, type: "track", limit: "10", market: "DE" });
  const data = await getJson("https://api.spotify.com/v1/search?" + params, {
    headers: { authorization: "Bearer " + spotifyToken },
  });
  return (data.tracks?.items || []).map((t) => {
    const images = t.album?.images || [];
    const img = images.find((i) => i.width && i.width <= 320) || images[images.length - 1];
    return {
      id: "sp:" + t.id,
      title: t.name,
      artist: (t.artists || []).map((a) => a.name).join(", "),
      album: t.album?.name || "",
      artwork: img?.url || "",
      duration: t.duration_ms || null,
    };
  });
}

// ---------- Deezer (ohne Schlüssel) ----------
async function deezer(q) {
  const data = await getJson("https://api.deezer.com/search?" + new URLSearchParams({ q, limit: "20" }));
  if (data.error) throw new Error(data.error.message || "Fehler");
  return (data.data || []).map((t) => ({
    id: "dz:" + t.id,
    title: t.title,
    artist: t.artist?.name || "",
    album: t.album?.title || "",
    artwork: t.album?.cover_medium || "",
    duration: t.duration ? t.duration * 1000 : null,
  }));
}

// ---------- Apple / iTunes (ohne Schlüssel, aber strenges Limit pro IP) ----------
async function itunes(q) {
  const params = new URLSearchParams({ term: q, media: "music", entity: "song", country: "DE", lang: "de_de", limit: "20" });
  const data = await getJson("https://itunes.apple.com/search?" + params, {
    headers: { "user-agent": "MusicWonder/1.0", accept: "application/json" },
  });
  return (data.results || [])
    .filter((t) => t.kind === "song" && t.trackId)
    .map((t) => ({
      id: "it:" + t.trackId,
      title: t.trackName,
      artist: t.artistName,
      album: t.collectionName || "",
      artwork: t.artworkUrl100 || "",
      duration: t.trackTimeMillis || null,
    }));
}

// Gemeinsame Hilfsfunktionen für Gästeseite und DJ-Dashboard

function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  Object.assign(node, props);
  for (const c of children) node.append(c);
  return node;
}

// Anonyme Gerätekennung (für Stimmen und Wunsch-Limit), bleibt im Browser gespeichert
const DEVICE = (() => {
  const make = () =>
    (crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join(""));
  try {
    let id = localStorage.getItem("mw_device");
    if (!id || !/^[a-zA-Z0-9-]{16,64}$/.test(id)) {
      id = make();
      localStorage.setItem("mw_device", id);
    }
    return id;
  } catch {
    return make();
  }
})();

// Party-Code aus der Adresse: /p/CODE oder ?p=CODE
const PARTY = (() => {
  const m = location.pathname.match(/^\/p\/([A-Za-z0-9]{4,12})\/?$/);
  const code = m ? m[1] : new URLSearchParams(location.search).get("p") || "";
  return /^[A-Za-z0-9]{4,12}$/.test(code) ? code.toUpperCase() : "";
})();

async function api(path, body, extraHeaders = {}) {
  const opts = { headers: { "x-device": DEVICE, ...extraHeaders } };
  if (PARTY) opts.headers["x-party"] = PARTY;
  if (body !== undefined) {
    opts.method = "POST";
    opts.headers["content-type"] = "application/json";
    opts.body = JSON.stringify(body);
  }
  let res;
  try {
    res = await fetch(path, opts);
  } catch {
    throw new Error("Keine Verbindung. Bitte Internet prüfen.");
  }
  let data = {};
  try { data = await res.json(); } catch {}
  if (!res.ok) {
    const err = new Error(data.error || "Fehler " + res.status);
    err.status = res.status;
    throw err;
  }
  return data;
}

let toastTimer = null;
function toast(msg, isError = false) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.className = "toast show" + (isError ? " err" : "");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.className = "toast" + (isError ? " err" : "")), 3200);
}

// Songsuche: zuerst über den eigenen Server (Spotify/Deezer/Apple),
// bei Problemen direkt aus dem Browser bei Apple bzw. Deezer.
// Liefert immer { source, results: [{ id, title, artist, album, artwork, duration }] }
async function searchSongs(term) {
  try {
    const data = await api("/api/search?q=" + encodeURIComponent(term));
    if (Array.isArray(data.results)) return data;
  } catch (err) {
    console.warn("Server-Suche fehlgeschlagen:", err.message);
  }
  try {
    return await itunesSearch(term);
  } catch (err) {
    console.warn("Apple-Suche fehlgeschlagen:", err.message);
  }
  return await deezerSearch(term);
}

function jsonp(url, cbParam = "callback") {
  return new Promise((resolve, reject) => {
    const cb = "mw_cb_" + Date.now() + "_" + Math.floor(Math.random() * 1e6);
    const script = document.createElement("script");
    const done = () => {
      clearTimeout(timer);
      window[cb] = () => {};
      script.remove();
    };
    const timer = setTimeout(() => { done(); reject(new Error("timeout")); }, 8000);
    window[cb] = (data) => { done(); resolve(data); };
    script.onerror = () => { done(); reject(new Error("network")); };
    script.src = url + (url.includes("?") ? "&" : "?") + cbParam + "=" + cb;
    document.head.append(script);
  });
}

async function itunesSearch(term) {
  const params = new URLSearchParams({ term, media: "music", entity: "song", country: "DE", lang: "de_de", limit: "20" });
  const data = await jsonp("https://itunes.apple.com/search?" + params);
  const results = (data.results || [])
    .filter((t) => t.kind === "song" && t.trackId)
    .map((t) => ({
      id: "it:" + t.trackId,
      title: t.trackName,
      artist: t.artistName,
      album: t.collectionName || "",
      artwork: t.artworkUrl100 || "",
      duration: t.trackTimeMillis || null,
    }));
  return { source: "apple", results };
}

async function deezerSearch(term) {
  const params = new URLSearchParams({ q: term, limit: "20", output: "jsonp" });
  const data = await jsonp("https://api.deezer.com/search?" + params);
  if (data.error) throw new Error(data.error.message || "Deezer-Fehler");
  const results = (data.data || []).map((t) => ({
    id: "dz:" + t.id,
    title: t.title,
    artist: t.artist?.name || "",
    album: t.album?.title || "",
    artwork: t.album?.cover_medium || "",
    duration: t.duration ? t.duration * 1000 : null,
  }));
  return { source: "deezer", results };
}

// Gleicher Schlüssel wie songKey() in lib/db.js
function songKey(artist, title) {
  const norm = (s) =>
    String(s || "")
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\(.*?\)|\[.*?\]/g, " ")
      .replace(/\s-\s.*$/, " ")
      .replace(/\b(feat|ft|featuring)\b.*$/, " ")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const mainArtist = String(artist || "").split(/,|&|\sx\s|\sand\s|\sund\s/i)[0];
  const t = norm(title) || String(title || "").toLowerCase().trim();
  return (norm(mainArtist) + "|" + t).slice(0, 200);
}

function fmtDuration(ms) {
  if (!ms) return "";
  const s = Math.round(ms / 1000);
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

function fmtAgo(ts) {
  const min = Math.round((Date.now() - ts) / 60000);
  if (min < 1) return "gerade eben";
  if (min < 60) return "vor " + min + " Min.";
  const h = Math.floor(min / 60);
  return "vor " + h + " Std.";
}

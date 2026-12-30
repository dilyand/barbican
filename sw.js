// Offline support.
// App files: served from cache straight away, refreshed in the background
// (so an edit shows up on the next visit). Bump VERSION to force a clean cache.
// Map tiles: cached as you view them, capped, never bulk-downloaded
// (per the OpenStreetMap tile usage policy).

const VERSION = "v31";
const APP_CACHE = `barbican-app-${VERSION}`;
const TILE_CACHE = "barbican-tiles";
const TILE_LIMIT = 600;

const APP_FILES = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./content/tour.js",
  "./content/photos.js",
  "./lib/report.js",
  "./lib/closure.js",
  "./vendor/leaflet.js",
  "./vendor/leaflet.css",
  "./manifest.webmanifest",
  "./icons/icon.svg",
  "./icons/icon-180.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  // Photos (~1.7 MB): precached so they show without signal on the estate.
  // `npm run check` fails if this list and content/photos.js disagree.
  ...[
    "hero", "charterhouse-square", "golden-lane", "golden-lane--gl-2", "fann-street", "beech-street",
    "beech-gardens", "beech-gardens--bg-1", "beech-gardens--bg-3", "seddon-highwalk", "seddon-highwalk--sh-5",
    "ironmongers-hall", "wallside", "st-giles", "st-giles--sg-1", "gilbert-bridge", "lakeside-terrace",
    "lakeside-terrace--lt-1", "barbican-centre", "art-gallery", "sculpture-court", "conservatory",
    "conservatory--co-5", "speed-house", "silk-street", "london-wall-place", "library",
  ].map((k) => `./images/${k}.avif`),
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(APP_CACHE).then((c) => c.addAll(APP_FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("barbican-app-") && k !== APP_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  if (url.hostname === "tile.openstreetmap.org") {
    event.respondWith(tile(req));
    return;
  }
  if (url.origin === self.location.origin) {
    // The static stop pages (/stop/<id>/) are for search visitors: always fetch those fresh and never
    // let them overwrite the cached app shell. Only the app's own entry point maps to index.html.
    const isShell = url.pathname === "/" || url.pathname === "/index.html";
    if (req.mode === "navigate" && !isShell) {
      event.respondWith(fetch(req).catch(async () => (await caches.match("./index.html")) || new Response("Offline", { status: 503 })));
      return;
    }
    event.respondWith(staleWhileRevalidate(req));
  }
});

async function staleWhileRevalidate(req) {
  const cache = await caches.open(APP_CACHE);
  const key = req.mode === "navigate" ? "./index.html" : req;
  const cached = await cache.match(key, { ignoreSearch: true });
  const network = fetch(req)
    .then((res) => {
      if (res.ok) cache.put(key, res.clone());
      return res;
    })
    .catch(() => null);
  return cached || (await network) || new Response("Offline", { status: 503 });
}

async function tile(req) {
  const cache = await caches.open(TILE_CACHE);
  const cached = await cache.match(req);
  if (cached) return cached;
  try {
    const res = await fetch(req);
    if (res.ok || res.type === "opaque") {
      await cache.put(req, res.clone());
      trim(cache);
    }
    return res;
  } catch {
    return new Response("", { status: 504 });
  }
}

async function trim(cache) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - TILE_LIMIT; i++) await cache.delete(keys[i]);
}

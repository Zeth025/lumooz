const CACHE = "lumooz-v2";

const PRECACHE = [
  "/",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
  "/apple-touch-icon.png",
  "/buddies/terra.png",
  "/buddies/mallow.png",
  "/buddies/blueprint.png",
  "/buddies/sprout.png",
  "/buddies/clover.png",
  "/buddies/sage.png",
  "/sounds/rain.mp3",
  "/sounds/cafe.mp3",
  "/sounds/forest.mp3",
  "/sounds/waves.mp3",
  "/sounds/lofi.mp3",
  "/sounds/storm.mp3",
  "/sounds/fire.wav",
  "/sounds/wind.wav",
  "/fx/waves.jpg",
  "/fx/fire-bg.jpg",
  "/fx/forest-bg.jpg",
  "/fx/cafe-bg.jpg",
  "/fx/lofi-bg.jpg",
  "/fx/wind-bg.jpg",
  "/fx/rain-bg.jpg",
  "/fx/storm-bg.jpg"
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.all(
        PRECACHE.map((url) => cache.add(url).catch(() => {}))
      )
    )
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function isStatic(url) {
  return /\.(png|jpg|jpeg|webp|gif|svg|mp3|wav|woff2?|css|js|json|webmanifest)$/i.test(url.pathname);
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (isStatic(url)) {
    event.respondWith(
      caches.match(req).then((hit) => {
        if (hit) return hit;
        return fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        });
      })
    );
    return;
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match("/")))
  );
});

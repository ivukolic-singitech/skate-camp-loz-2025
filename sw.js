const CACHE_NAME = "skatecamp-cache-v1";
const APP_SHELL = [
  "./index.html",
  "./manifest.webmanifest",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.map(k => (k !== CACHE_NAME ? caches.delete(k) : null)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const isSheets = request.url.includes("docs.google.com/spreadsheets");
  if (isSheets) {
    event.respondWith(
      fetch(request).then(resp => resp).catch(() => caches.match(request))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((resp) => {
      return resp || fetch(request).then((fetched) => {
        const copy = fetched.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy)).catch(()=>{});
        return fetched;
      }).catch(() => caches.match("./index.html"));
    })
  );
});
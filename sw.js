// aamaritoaid service worker: makes the site installable as a phone/desktop app
// and opens the app screens instantly. Data always comes live from Supabase;
// only this site's own files are cached, and the newest version is always tried first.
const CACHE = "aamaritoaid-v3";
const SHELL = [
  "./", "./index.html", "./css/app.css", "./manifest.webmanifest",
  "./js/main.js", "./js/state.js", "./js/data.js", "./js/views.js", "./js/drawer.js",
  "./js/auth.js", "./js/util.js", "./js/lib/supabase.js",
  "./assets/favicon.svg", "./assets/icon-192.png", "./assets/icon-512.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  // Only this site's own files. Never the database, sign-in or receipts. Never the config file.
  if (req.method !== "GET" || url.origin !== self.location.origin || url.pathname.endsWith("/js/config.js")) return;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then((hit) => hit || caches.match("./index.html")))
  );
});

// Keeps the whole app on the phone so it opens instantly, with or without signal.
const VERSION = "plog-v1";
const FILES = ["./", "index.html", "exceljs.min.js", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return; // Google sign-in and Drive go straight to the network
  // Serve from the phone first; quietly fetch a newer copy in the background for next time
  e.respondWith(caches.open(VERSION).then(async c => {
    const key = e.request.mode === "navigate" ? "index.html" : e.request;
    const hit = await c.match(key, {ignoreSearch: true});
    const fresh = fetch(e.request).then(r => { if (r.ok) c.put(key, r.clone()); return r; }).catch(() => null);
    return hit || (await fresh) || new Response("Offline", {status: 503});
  }));
});

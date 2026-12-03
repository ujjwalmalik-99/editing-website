/* Keeps the website's files on the visitor's device.
   - Pages (HTML) and scripts: network first, so changes you push show up right away; the saved copy is used offline.
   - Everything else (images, fonts, frames, css): served from the saved copy at once and refreshed in the background.
   - Videos and partial (range) requests are left to the browser. */
const CACHE = "site-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== location.origin || req.headers.has("range") || /\.(mp4|mov|webm)$/i.test(url.pathname)) return;
  const save = res => { if (res.ok && res.status === 200 && res.type === "basic") { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {}); } return res; };
  if (req.mode === "navigate" || /\.(html|js)$/i.test(url.pathname) || url.pathname.endsWith("/")) {
    e.respondWith(fetch(req).then(save).catch(() => caches.match(req)));
  } else {
    e.respondWith(caches.match(req).then(hit => { const net = fetch(req).then(save).catch(() => hit); return hit || net; }));
  }
});

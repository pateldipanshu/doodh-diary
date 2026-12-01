// Keeps the app screen available when there is no internet. Data is stored by the app itself.
const C = "dd-shell-v1";
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(C).then((c) => c.add("/")).catch(() => {})); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || u.pathname.startsWith("/api/")) return;
  if (r.mode === "navigate" || u.pathname === "/" || u.pathname === "/index.html") {
    e.respondWith(new Promise((res) => {
      let done = false;
      const fallback = () => caches.match("/").then((m) => { if (!done) { done = true; res(m || Response.error()); } });
      const timer = setTimeout(fallback, 4000);
      fetch(r).then((n) => {
        clearTimeout(timer);
        if (n && n.ok) { const cp = n.clone(); caches.open(C).then((c) => c.put("/", cp)); }
        if (!done) { done = true; res(n); }
      }).catch(() => { clearTimeout(timer); fallback(); });
    }));
  }
});
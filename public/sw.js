/* Garde le sanglier 3D (et three.js) sur le téléphone : téléchargé une seule fois par version du site.
   L'adresse contient la version (?v=…) : quand le site change, l'ancienne copie est remplacée toute seule. */
const CACHE = 'kq-3d';
const MATCH = ['/js/boar3d.min.js'];
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || !MATCH.includes(u.pathname)) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(e.request);
    if (hit) return hit;
    const res = await fetch(e.request);
    if (res.ok) {
      for (const k of await c.keys()) if (new URL(k.url).pathname === u.pathname) await c.delete(k);
      await c.put(e.request, res.clone());
    }
    return res;
  }));
});

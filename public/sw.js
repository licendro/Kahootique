/* Met en cache le sanglier 3D (et three.js) une fois pour toutes sur le téléphone. Changer VERSION à chaque nouvelle version du modèle. */
const VERSION = 'kq3d-4';
const PRE = ['/js/boar3d.min.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(PRE))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== VERSION).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin === location.origin && PRE.includes(u.pathname)) e.respondWith(caches.open(VERSION).then(c => c.match(u.pathname).then(r => r || fetch(e.request).then(res => { c.put(u.pathname, res.clone()); return res; }))));
});

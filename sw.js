// Keeps a copy of the game on the phone. Newest version is used when there is internet.
const CACHE = 'pavan-car-v30';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
  'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/objects/Reflector.js',
  'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {                     // throw away older versions so they can never come back
  e.waitUntil(caches.keys()
    .then(names => Promise.all(names.filter(n => n.startsWith('pavan-car-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const ours = new URL(e.request.url).origin === location.origin;
  const fresh = () => fetch(ours ? e.request.url : e.request, ours ? { cache: 'no-cache' } : undefined).then(r => {
    if (r.ok) { const copy = r.clone(), key = ours ? e.request.url.split('?')[0] : e.request; caches.open(CACHE).then(c => c.put(key, copy)); }
    return r;
  });
  e.respondWith(ours
    ? caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => {          // weak or no internet: use the saved copy
        if (!hit) return fresh();
        const slow = new Promise(done => setTimeout(() => done(hit), 15000));
        return Promise.race([fresh().catch(() => hit), slow]);
      })
    : caches.match(e.request).then(hit => hit || fresh()));
});

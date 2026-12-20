/* FROSTLINE service worker (owner: A): makes the app work offline. Network first, cache as backup. */
const CACHE = 'frostline-v1';
const SHELL = ['./', 'index.html', 'manifest.json', 'icon.svg', 'css/style.css', 'css/radar.css', 'css/survive.css', 'css/respond.css',
  'js/app.js', 'js/snow.js', 'js/risk.js', 'js/radar.js', 'js/scenarios.js', 'js/survive.js', 'js/respond.js', 'js/boot.js',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js', 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok || r.type === 'opaque') { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request).then(m => m || caches.match('index.html')))
  );
});

/* FROSTLINE service worker: cache only this app's shell and static assets. */
const CACHE = 'frostline-v2';
const CACHE_PREFIX = 'frostline-';
const SHELL = [
  './', 'index.html', 'manifest.json', 'icon.svg',
  'css/style.css', 'css/radar.css', 'css/survive.css', 'css/respond.css',
  'js/app.js', 'js/snow.js', 'js/risk.js', 'js/radar.js',
  'js/scenarios.js', 'js/survive.js', 'js/respond.js', 'js/boot.js'
].map(path => new URL(path, self.registration.scope).href);

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      // GitHub Pages hosts multiple projects on one origin. Never delete another
      // application's cache; only retire previous Frostline cache versions.
      .then(keys => Promise.all(keys
        .filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE)
        .map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const scope = new URL(self.registration.scope);
  const inAppScope = url.origin === scope.origin && url.pathname.startsWith(scope.pathname);
  if (!inAppScope) return; // Do not cache external API, maps, or location-bearing requests.

  const isAppAsset = ['document', 'script', 'style', 'image', 'font'].includes(request.destination);
  if (!isAppAsset) return;

  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if (response.ok) {
        const cache = await caches.open(CACHE);
        await cache.put(request, response.clone());
      }
      return response;
    } catch (error) {
      const cached = await caches.match(request);
      if (cached) return cached;
      if (request.mode === 'navigate') {
        const appShell = await caches.match(new URL('index.html', scope).href);
        if (appShell) return appShell;
      }
      return new Response('Offline: this resource is not available in the local app cache.', {
        status: 503,
        statusText: 'Offline',
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
  })());
});

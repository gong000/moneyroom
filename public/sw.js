const CACHE_NAME = 'moneyroom-offline-v1';
const FALLBACK = ['index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'src/main.js', 'src/style.css'];
function scoped(path) { return new URL(path, self.registration.scope).href; }
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    let files = FALLBACK;
    try {
      const response = await fetch(scoped('precache.json'), { cache: 'no-store' });
      if (response.ok) files = await response.json();
    } catch { /* Development server fallback. */ }
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(files.map(scoped));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith('moneyroom-offline-') && name !== CACHE_NAME).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    let response;
    try { response = await fetch(request); }
    catch { return (await cache.match(request)) || (request.mode === 'navigate' ? await cache.match(scoped('index.html')) : Response.error()); }
    if (response.ok) { try { await cache.put(request, response.clone()); } catch {} }
    return response;
  })());
});

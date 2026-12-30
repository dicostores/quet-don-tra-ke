const CACHE = 'quetdon-v4'; // đổi số này mỗi lần deploy bản mới
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || e.request.url.includes('translate.google.com')) return;
  const own = new URL(e.request.url).origin === location.origin;
  e.respondWith(caches.open(CACHE).then(async c => {
    try {
      const r = await fetch(e.request, own ? {cache: 'no-cache'} : undefined);
      if (r.ok || r.type === 'opaque') c.put(e.request, r.clone());
      return r;
    } catch { return (await c.match(e.request)) || Response.error(); }
  }));
});

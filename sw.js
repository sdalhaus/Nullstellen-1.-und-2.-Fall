// Service Worker: cache on first load (variant 2, compact)
const CACHE_NAME = 'nst-trainer-v2-full-001';
const PRECACHE_URLS = [
  './',
  './index.html',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(keys.map(k => k !== CACHE_NAME ? caches.delete(k) : Promise.resolve())))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  const isMathJax = url.host.includes('cdn.jsdelivr.net') && url.pathname.includes('/mathjax@3/');
  const isSameOrigin = url.origin === self.location.origin;

  if (isMathJax || isSameOrigin) {
    event.respondWith(
      caches.match(event.request).then((resp) => {
        return resp || fetch(event.request).then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy)).catch(()=>{});
          return response;
        });
      })
    );
  }
});

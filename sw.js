// DBIT Security Club Offline Service Worker
const CACHE_NAME = 'securityclub-static-v2.1';
const STATIC_ASSETS = [
  './',
  './index.html',
  './404.html',
  './styles.css',
  './SecurityLogoTrace.css',
  './script.js',
  './cursor.js',
  './SecurityLogoTrace.js',
  './events/events.js',
  './flagships/flagships.js',
  './ctf/challenges.js',
  './team/team.js',
  './awareness/awareness.js',
  './gallery/gallery.js',
  './assets/security-club-logo-small.png',
  './manifest.webmanifest'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const reqUrl = new URL(event.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  const isDocumentOrCode =
    event.request.mode === 'navigate' ||
    /\.(html|css|js|webmanifest)$/i.test(reqUrl.pathname) ||
    reqUrl.pathname === '/';

  // Network-first for HTML, CSS, and JS so updates reach returning users immediately
  if (isDocumentOrCode) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(event.request, { ignoreSearch: true }).then((cached) => {
            if (cached) return cached;
            if (event.request.mode === 'navigate') return caches.match('./index.html');
            return Response.error();
          })
        )
    );
    return;
  }

  // Cache-first for static media assets
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      });
    })
  );
});

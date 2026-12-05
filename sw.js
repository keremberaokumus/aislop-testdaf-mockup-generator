const CACHE_NAME = 'testdaf-studio-v1';
const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './styles/base.css',
  './styles/exam.css',
  './styles/print.css',
  './src/main.js',
  './src/config/models.js',
  './src/config/schemas.js',
  './src/core/store.js',
  './src/core/firebase.js',
  './src/core/gemini-client.js',
  './src/core/print-engine.js',
  './src/modules/leseverstehen.js',
  './src/modules/wortschatz.js',
  './src/modules/upcoming.js',
  './src/data/demo-exams.js',
  './src/data/redemittel.js',
  './assets/icon-192.png',
  './assets/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET') return;
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});

const CACHE_NAME = 'casanova-guia-v2';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './crypto-vault.js',
  './data-entorno.js',
  './i18n.js',
  './app.js',
  './manifest.webmanifest',
  './VectisW01-Regular.ttf',
  './cabecera.webp',
  './logo-blanco.webp',
  './cafetera-italiana.png',
  './cafetera-dolce-gusto.png',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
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
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        }
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

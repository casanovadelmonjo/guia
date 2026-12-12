const CACHE_NAME = 'casanova-guia-v4';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css?v=4',
  './crypto-vault.js?v=4',
  './data-entorno.js?v=4',
  './i18n.js?v=4',
  './app.js?v=4',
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
  const url = new URL(event.request.url);
  const isSameOrigin = url.origin === self.location.origin;

  event.respondWith(
    fetch(event.request, isSameOrigin ? { cache: 'no-cache' } : undefined)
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

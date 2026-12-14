const CACHE_NAME = 'casanova-guia-v11';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css?v=11',
  './crypto-vault.js?v=11',
  './data-entorno.js?v=11',
  './i18n.js?v=11',
  './app.js?v=11',
  './manifest.webmanifest?v=6',
  './VectisW01-Regular.ttf',
  './masia-rural-casanova-del-monjo-montseny-arbucies.webp',
  './logotipo-casanova-del-monjo-montseny-blanco.webp',
  './animacion-oca-volando-casanova-del-monjo-montseny.gif',
  './cafetera-italiana-apartamento-la-masia-casanova-del-monjo.png',
  './cafetera-dolce-gusto-apartamento-les-agudes-casanova-del-monjo.png',
  './icono-app-oca-casanova-del-monjo-192.png?v=6',
  './icono-app-oca-casanova-del-monjo-512.png?v=6'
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

  // version.json y /api/ siempre directos a red (nunca caché)
  if (isSameOrigin && (url.pathname.endsWith('/version.json') || url.pathname.startsWith('/api/'))) {
    event.respondWith(fetch(event.request, { cache: 'no-store' }));
    return;
  }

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

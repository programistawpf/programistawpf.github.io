//const CACHE_NAME = 'klimczewski-pwa-v1';

const CACHE_NAME = 'klimczewski-pwa-v2';
const PRECACHE_URLS = [
  '/',
  '/css/style.css',
  '/manifest.json'
];


// 1. Instalacja Service Workera
self.addEventListener('install', (event) => {
    event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

// 2. Aktywacja i czyszczenie starych wersji cache
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// 3. Strategia "Network First" (najpierw sieć, a w razie braku zasięgu - pamięć telefonu)
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
		if (response && response.ok) {
			const clone = response.clone();
			caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
		}
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});

const CACHE_NAME = 'supply-chain-cache-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/manifest.json',
  '/assets/icon.svg',
  '/libs/ckeditor.js',
  '/libs/ckeditor-fa.js',
  '/libs/chart.umd.js',
  '/index.css',
  '/vazirmatn.css'
];

// Install event: pre-cache the main application shell
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('Opened cache for pre-caching');
      // Use addAll with a catch block to prevent a single failed asset from stopping the entire SW installation.
      return cache.addAll(urlsToCache).catch(err => {
          console.error('Failed to cache some URLs:', err);
      });
    })
  );
});

// Activate event: clean up old caches
self.addEventListener('activate', event => {
  const cacheWhitelist = [CACHE_NAME];
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheWhitelist.indexOf(cacheName) === -1) {
            console.log('Deleting old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});

// Fetch event: Cache first, then network. Bypass for API calls.
self.addEventListener('fetch', event => {
  const requestUrl = new URL(event.request.url);

  // Don't cache API requests. Let them go to the network.
  if (requestUrl.pathname.startsWith('/api/')) {
    return;
  }
  
  // For non-GET requests, network only.
  if (event.request.method !== 'GET') {
      return;
  }

  // For other requests, use a cache-first strategy.
  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      // Cache hit - return response
      if (cachedResponse) {
        return cachedResponse;
      }

      // Not in cache - fetch from network, then cache it for future use.
      return fetch(event.request).then(networkResponse => {
        // Check if we received a valid response before caching.
        if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
          return networkResponse;
        }

        // We clone the response to be able to cache it and return it.
        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then(cache => {
            cache.put(event.request, responseToCache);
        });

        return networkResponse;
      }).catch(err => {
        console.error('Service Worker fetch failed:', err);
        // You could return a fallback offline page here if you have one.
        throw err;
      });
    })
  );
});

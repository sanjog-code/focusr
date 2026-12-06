const CACHE_NAME = 'focusr-cache-v12-swr';
const STATIC_ASSETS = [
    '/',
    '/index.html',
    '/manifest.json',
    '/assets/three.min.js',
    '/backgrounds/zen-mist.jpg',
    '/backgrounds/deep-forest.jpg',
    '/backgrounds/nordic-aurora.jpg'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(STATIC_ASSETS).catch((err) => console.warn('Cache pre-fetch warning:', err));
        }).then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys.map((key) => {
                    if (key !== CACHE_NAME) {
                        console.log('Purging legacy cache:', key);
                        return caches.delete(key);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    if (event.request.method !== 'GET') return;
    const reqUrl = new URL(event.request.url);
    if (reqUrl.pathname.startsWith('/src/') || reqUrl.pathname.startsWith('/@') || reqUrl.pathname.startsWith('/node_modules/')) {
        return;
    }

    // Fast Network-First with 1500ms timeout race for HTML/navigation requests
    if (event.request.mode === 'navigate' || (event.request.headers.get('accept') && event.request.headers.get('accept').includes('text/html'))) {
        event.respondWith(
            Promise.race([
                fetch(event.request).then((response) => {
                    if (response && response.status === 200) {
                        const copy = response.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
                    }
                    return response;
                }),
                new Promise((_, reject) => setTimeout(() => reject(new Error('NetworkTimeout')), 1500))
            ]).catch(() => {
                return caches.match(event.request).then((cached) => cached || caches.match('/index.html') || fetch(event.request));
            })
        );
        return;
    }

    // Stale-while-revalidate for static assets
    event.respondWith(
        caches.match(event.request).then((cached) => {
            const networkFetch = fetch(event.request).then((response) => {
                if (response && response.status === 200 && response.type === 'basic') {
                    const responseToCache = response.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, responseToCache);
                    });
                }
                return response;
            }).catch(() => cached);
            return cached || networkFetch;
        })
    );
});

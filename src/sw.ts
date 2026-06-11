const CACHE_NAME = 'sari-sari-cache-v1'
const ASSETS = [
  '/',
  '/index.html',
  '/src/main.tsx',
]

self.addEventListener('install', (event: any) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  )
})

self.addEventListener('fetch', (event: any) => {
  event.respondWith(
    caches.match(event.request).then((res) => res || fetch(event.request))
  )
})

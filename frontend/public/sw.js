// Healora PRO Basic Service Worker
const CACHE_NAME = 'healora-cache-v1';

self.addEventListener('install', (e) => {
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (e) => {
  // Pass-through network fetch for clinical data
  e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
});
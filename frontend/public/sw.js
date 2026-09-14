// Healora PRO Basic Service Worker
const CACHE_NAME = 'healora-cache-v1';

self.addEventListener('install', (e) => {
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    self.clients.claim().then(() => {
      // Unregister itself
      self.registration.unregister();
    })
  );
});

self.addEventListener('fetch', (e) => {
  // Completely bypass the service worker for all fetch requests
  e.respondWith(fetch(e.request));
});
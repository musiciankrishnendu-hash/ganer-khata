/* Ganer Khata v2.0.7 Pro service worker. */
'use strict';
const CACHE_NAME = 'ganer-khata-v2.0.7-shell';
const SHELL_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(SHELL_URLS);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(
      names.filter(name => name.startsWith('ganer-khata-') && name !== CACHE_NAME).map(name => caches.delete(name))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  // Bypass Gemini API, Firebase SDK/Firestore/Auth, and all cross-origin traffic
  if (
    url.hostname === 'generativelanguage.googleapis.com' ||
    url.hostname.endsWith('.googleapis.com') ||
    url.hostname.endsWith('.firebaseio.com') ||
    url.hostname.endsWith('.gstatic.com') ||
    url.hostname.endsWith('.firebaseapp.com') ||
    url.origin !== self.location.origin
  ) {
    return;
  }
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const exact = await cache.match(request);
      if (exact) return exact;
      const app = await cache.match('./index.html');
      if (app) return app;
      try { return await fetch(request); }
      catch {
        return new Response('Ganer Khata is not cached yet. Connect once and reload to prepare offline use.', {
          status: 503,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    })());
    return;
  }
  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    return fetch(request);
  })());
});

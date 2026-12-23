// Graphing calculator offline support: keep the app's files on the device so it opens without internet.
// Change the number in VERSION whenever the app is updated.
const PREFIX = 'graphing-calculator-';
const VERSION = PREFIX + '20261223-2';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
// Other apps on the same site share this storage, so only remove this app's own old copies.
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Each time the app opens, put back any saved file that has gone missing.
self.addEventListener('message', e => {
  if (e.data === 'keep') e.waitUntil(caches.open(VERSION).then(c => Promise.all(FILES.map(async f => { if (!await c.match(f)) await c.add(f); }))).catch(() => {}));
});
// Try the network first so updates arrive; fall back to the saved copy when offline.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(VERSION).then(c => c.put(e.request, copy))); }
      return r;
    }).catch(() => caches.open(VERSION).then(c => c.match(e.request, {ignoreSearch: true}).then(r => r || (e.request.mode === 'navigate' ? c.match('index.html') : undefined))).then(r => r || Response.error()))
  );
});

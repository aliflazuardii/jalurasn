// Service worker: berkas statis dimuat dari cache dulu (instan), diperbarui di belakang layar.
// Panggilan ke server Apps Script (lintas-origin) TIDAK pernah di-cache.
const V = 'jp-v2.0.0';
const INTI = ['./', 'index.html', 'css/app.css', 'js/main.js', 'js/config.js', 'js/core/api.js', 'js/core/store.js', 'js/core/ui.js', 'js/core/router.js', 'js/core/boot.js', 'img/logo-96.png', 'manifest.webmanifest'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(V).then((c) => c.addAll(INTI)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then((x) => { const k = x.clone(); caches.open(V).then((c) => c.put('index.html', k)); return x; }).catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.open(V).then(async (c) => {
    const hit = await c.match(r);
    const net = fetch(r).then((x) => { if (x.ok) c.put(r, x.clone()); return x; }).catch(() => hit);
    return hit || net;
  }));
});

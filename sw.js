/* CONEXIÓN · service worker: la app abre aunque el internet vaya y venga. */
var CACHE = 'conexion-f4-v16';
var ARCHIVOS = [
  './',
  './index.html',
  './app.css',
  './app.js',
  './vistas.js',
  './vistas2.js',
  './vistas3.js',
  './stickers.js',
  './fase3.css',
  './fase4.css',
  './assets/pareja.jpg',
  './assets/pareja-cuadrada.jpg',
  './assets/avatar-denni.jpg',
  './assets/avatar-mabel.jpg',
  './vistas4.js',
  './fase2.css',
  './config.js',
  './manifest.webmanifest',
  './fonts/quicksand-latin.woff2',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/chars/pareja-enamorados.svg',
  './assets/chars/pareja-manos.svg',
  './assets/chars/angel-cara.svg',
  './assets/chars/mabel-cara.svg'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARCHIVOS); }).then(function () {
    return self.skipWaiting();
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (claves) {
    return Promise.all(claves.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  // las llamadas al backend nunca se cachean
  if (e.request.method !== 'GET' || url.hostname === 'script.google.com') return;
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      if (hit) return hit;
      return fetch(e.request).then(function (r) {
        if (r && r.ok && url.origin === location.origin) {
          var copia = r.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copia); });
        }
        return r;
      }).catch(function () {
        return caches.match('./index.html');
      });
    })
  );
});

/* Service worker de Aguante: guarda la app para que funcione sin conexión (RNF2).
   No hace peticiones a ningún servidor propio: solo cachea los archivos de la propia app. */
var CACHE = 'aguante-0.108.5';
var ARCHIVOS = ['./', './index.html', './manifest.webmanifest', './icono-192.png', './icono-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ARCHIVOS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    // Solo las versiones anteriores de Aguante: otras apps del mismo sitio pueden tener las suyas
    return Promise.all(ks.filter(function (k) { return k.indexOf('aguante-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(function (c) { return c.match(e.request, { ignoreSearch: true }); }).then(function (r) { return r || fetch(e.request); }));
});

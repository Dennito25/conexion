/* CONEXIÓN · service worker: la app abre aunque el internet vaya y venga,
   y recibe los avisos (Web Push) aunque la app esté cerrada. */

var CACHE = 'conexion-f5-v1';
var CACHE_ESTADO = 'conexion-estado';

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
  './fase6.css',
  './fase6.js',
  './fase5.css',
  './fase5.js',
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
  './assets/icon-maskable-192.png',
  './assets/icon-maskable-512.png',
  './assets/apple-touch-icon.png',
  './assets/favicon-32.png',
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
    return Promise.all(claves.filter(function (k) {
      return k !== CACHE && k !== CACHE_ESTADO;
    }).map(function (k) { return caches.delete(k); }));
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

// =========================================================
//  AVISOS (Fase 6)
//  El servidor manda un push vacío; aquí se pregunta qué hay que
//  avisar y se muestra la notificación. Si no hay nada, no se
//  muestra nada.
// =========================================================

function leerEstado(clave) {
  return caches.open(CACHE_ESTADO).then(function (c) {
    return c.match('/__' + clave);
  }).then(function (r) {
    return r ? r.text() : '';
  }).catch(function () { return ''; });
}

function guardarEstado(clave, valor) {
  return caches.open(CACHE_ESTADO).then(function (c) {
    return c.put('/__' + clave, new Response(String(valor || ''), {
      headers: { 'Content-Type': 'text/plain' }
    }));
  }).catch(function () { });
}

function pedirPendientes() {
  return Promise.all([leerEstado('token'), leerEstado('config')]).then(function (v) {
    var token = v[0], endpoint = v[1];
    if (!token || !endpoint) return [];
    return fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ accion: 'avisos.pendientes', token: token }),
        redirect: 'follow'
      }).then(function (r) { return r.json(); }).then(function (j) {
        return (j && j.ok && j.avisos) ? j.avisos : [];
    });
  }).catch(function () { return null; });
}

self.addEventListener('push', function (e) {
  e.waitUntil(pedirPendientes().then(function (avisos) {
    // null = no se pudo preguntar (sin internet o backend caído):
    // mejor un aviso suave que nada.
    if (avisos === null) {
      return self.registration.showNotification('CONEXIÓN', {
        body: 'Tienes algo nuevo en su espacio.',
        icon: './assets/icon-192.png',
        badge: './assets/favicon-32.png',
        tag: 'conexion-generico',
        data: { ir: 'hoy' }
      });
    }
    if (!avisos.length) return;
    return Promise.all(avisos.map(function (a) {
      return self.registration.showNotification(a.titulo || 'CONEXIÓN', {
        body: a.texto || '',
        icon: './assets/icon-192.png',
        badge: './assets/favicon-32.png',
        tag: a.id || 'conexion',
        renotify: false,
        data: { ir: a.ir || 'hoy' }
      });
    }));
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var ir = (e.notification.data && e.notification.data.ir) || 'hoy';
  var destino = './index.html#/' + ir;
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (lista) {
      for (var i = 0; i < lista.length; i++) {
        var c = lista[i];
        if (c.url.indexOf('index.html') >= 0 || c.url.replace(/\/$/, '') === location.origin) {
          if (c.navigate) return c.navigate(destino).then(function (x) { return x && x.focus ? x.focus() : x; });
          return c.focus();
        }
      }
      return self.clients.openWindow(destino);
    })
  );
});

// Si el teléfono renueva la suscripción, se avisa sola a la app.
self.addEventListener('pushsubscriptionchange', function (e) {
  e.waitUntil(Promise.all([leerEstado('clave'), leerEstado('prefs')]).then(function (v) {
    var clave = v[0], prefs = v[1];
    if (!clave) return;
    function b64u(base64) {
      var relleno = '='.repeat((4 - base64.length % 4) % 4);
      var limpio = (base64 + relleno).replace(/-/g, '+').replace(/_/g, '/');
      var crudo = atob(limpio);
      var salida = new Uint8Array(crudo.length);
      for (var i = 0; i < crudo.length; i++) salida[i] = crudo.charCodeAt(i);
      return salida;
    }
    return self.registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: b64u(clave)
    }).then(function (sub) {
      return guardarEstado('pendiente', JSON.stringify(sub));
    }).catch(function () { });
  }));
});

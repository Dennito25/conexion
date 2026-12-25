/* CONEXIÓN · Fase 6 — avisos e ícono de la app.
   Los avisos son Web Push de verdad: gratis, sin servicios pagados.
   Si el teléfono no los permite, la app avisa igual al abrirla. */
(function () {
  'use strict';
  var C = window.CONEXION;
  if (!C) return;
  var V = window.CONEXION_VISTAS = window.CONEXION_VISTAS || {};
  var esc = C.esc;

  var CLAVE_PREFS = 'conexion.avisos';
  var CACHE_ESTADO = 'conexion-estado';

  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

  var Estado = {
    soportado: false,
    permiso: 'default',
    suscrito: false,
    clave: '',
    prefs: { pregunta: true, reunion: true, dia: 0 },
    error: ''
  };

  function leerPrefs() {
    try {
      var g = JSON.parse(localStorage.getItem(CLAVE_PREFS) || 'null');
      if (g && typeof g === 'object') {
        Estado.prefs = {
          pregunta: g.pregunta !== false,
          reunion: g.reunion !== false,
          dia: (typeof g.dia === 'number' && g.dia >= 0 && g.dia <= 6) ? g.dia : 0
        };
      }
    } catch (e) { }
  }
  function guardarPrefs() {
    try { localStorage.setItem(CLAVE_PREFS, JSON.stringify(Estado.prefs)); } catch (e) { }
  }

  function soportado() {
    return ('serviceWorker' in navigator) && ('PushManager' in window) && ('Notification' in window);
  }

  function b64uAUint8(base64) {
    var relleno = '='.repeat((4 - base64.length % 4) % 4);
    var limpio = (base64 + relleno).replace(/-/g, '+').replace(/_/g, '/');
    var crudo = atob(limpio);
    var salida = new Uint8Array(crudo.length);
    for (var i = 0; i < crudo.length; i++) salida[i] = crudo.charCodeAt(i);
    return salida;
  }

  // El service worker necesita el token para preguntar qué hay que avisar
  // cuando llega un push y la app está cerrada. Se guarda en el Cache API.
  function guardarEnSW(clave, valor) {
    if (!('caches' in window)) return Promise.resolve();
    return caches.open(CACHE_ESTADO).then(function (c) {
      return c.put('/__' + clave, new Response(String(valor || ''), {
        headers: { 'Content-Type': 'text/plain' }
      }));
    }).catch(function () { });
  }

  function registro() {
    return navigator.serviceWorker.register('sw.js').then(function (r) {
      return navigator.serviceWorker.ready.then(function () { return r; });
    });
  }

  function suscripcionActual() {
    return registro().then(function (r) { return r.pushManager.getSubscription(); });
  }

  function pedirClave() {
    if (Estado.clave) return Promise.resolve(Estado.clave);
    return C.api('avisos.clave').then(function (r) {
      Estado.clave = r.clave || '';
      return Estado.clave;
    });
  }

  // Suscribe este teléfono y lo registra en el servidor.
  function activar() {
    if (!soportado()) return Promise.reject({ mensaje: 'Este navegador no permite avisos.' });
    Estado.error = '';
    return pedirClave().then(function (clave) {
      if (!clave) throw { mensaje: 'El servidor no entregó la clave de los avisos.' };
      return Notification.requestPermission().then(function (permiso) {
        Estado.permiso = permiso;
        if (permiso !== 'granted') {
          throw {
            mensaje: permiso === 'denied'
              ? 'El teléfono tiene los avisos bloqueados para esta app. Se activan desde el candado de la barra de arriba.'
              : 'No diste el permiso. Prueba otra vez y elige «Permitir».'
          };
        }
        return registro();
      });
    }).then(function (r) {
      return r.pushManager.getSubscription().then(function (ya) {
        if (ya) return ya;
        return r.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: b64uAUint8(Estado.clave)
        });
      });
    }).then(function (sub) {
      var json = sub.toJSON ? sub.toJSON() : sub;
      return C.api('avisos.suscribir', {
        suscripcion: {
          endpoint: json.endpoint,
          keys: { p256dh: json.keys && json.keys.p256dh, auth: json.keys && json.keys.auth }
        },
        prefs: Estado.prefs
      }).then(function () {
        Estado.suscrito = true;
        guardarPrefs();
        return Promise.all([
          guardarEnSW('token', C.Estado.token),
          guardarEnSW('clave', Estado.clave),
          guardarEnSW('config', C.URL_BASE),
          guardarEnSW('prefs', JSON.stringify(Estado.prefs))
        ]);
      });
    }).catch(function (e) {
      Estado.error = (e && e.mensaje) || 'No se pudieron activar los avisos.';
      throw e;
    });
  }

  function apagar() {
    return suscripcionActual().then(function (sub) {
      var fin = sub ? sub.unsubscribe().catch(function () { }) : Promise.resolve();
      return fin.then(function () {
        return C.api('avisos.quitar').catch(function () { });
      });
    }).then(function () {
      Estado.suscrito = false;
      return guardarEnSW('token', '');
    });
  }

  function guardarPrefsEnServidor() {
    guardarPrefs();
    if (!Estado.suscrito) return Promise.resolve();
    return C.api('avisos.prefs', { prefs: Estado.prefs }).catch(function () { });
  }

  // Al abrir la app: refresca el token del service worker y, si ya hay permiso,
  // vuelve a registrar la suscripción (por si el teléfono la renovó).
  function sincronizar() {
    if (!C.Estado.token) return Promise.resolve();
    return Promise.all([
      guardarEnSW('token', C.Estado.token),
      guardarEnSW('config', C.URL_BASE)
    ]).then(function () {
      if (!soportado()) return;
      Estado.permiso = Notification.permission;
      if (Estado.permiso !== 'granted') return;
      return suscripcionActual().then(function (sub) {
        if (!sub) { Estado.suscrito = false; return; }
        Estado.suscrito = true;
        return activar().catch(function () { });
      });
    }).catch(function () { });
  }

  // ---------------- lo que se muestra al abrir la app ----------------
  function pendientes() {
    if (!C.Estado.token) return Promise.resolve([]);
    return C.api('avisos.pendientes').then(function (r) {
      return (r && r.avisos) || [];
    }).catch(function () { return []; });
  }

  function tarjetaAviso(a) {
    return '<div class="aviso-app">' +
      '<div class="aviso-app-arte">🔔</div>' +
      '<div class="aviso-app-texto"><div class="t">' + esc(a.titulo || '') + '</div>' +
      '<div class="d">' + esc(a.texto || '') + '</div></div>' +
      (a.ir ? '<button class="btn chico" type="button" data-ir="' + esc(a.ir) + '">Ver</button>' : '') +
      '</div>';
  }

  // ---------------- la tarjeta de Perfil ----------------
  function estadoTexto() {
    if (!soportado()) {
      return 'Este navegador no sabe mostrar avisos. Abre CONEXIÓN desde Chrome en el teléfono.';
    }
    if (Estado.permiso === 'denied') {
      return 'El teléfono tiene los avisos bloqueados para CONEXIÓN. Se arregla en el candado de la barra de direcciones: Permisos → Notificaciones → Permitir.';
    }
    if (Estado.suscrito) return 'Están encendidos en este teléfono.';
    return 'Apagados en este teléfono. Se encienden con un toque.';
  }

  function htmlTarjeta() {
    var p = Estado.prefs;
    var opcionesDia = DIAS.map(function (d, i) {
      return '<option value="' + i + '"' + (p.dia === i ? ' selected' : '') + '>' + d + '</option>';
    }).join('');
    return '<div class="card" id="card-avisos">' +
      '<h2>Avisos</h2>' +
      '<p class="sub mt-6" id="avisos-estado">' + esc(estadoTexto()) + '</p>' +
      '<div class="aviso error oculto" id="avisos-error" role="alert"></div>' +
      (Estado.suscrito ? '' :
        '<button class="btn full mt-14" type="button" id="btn-avisos-on">Encender los avisos</button>') +
      '<div class="' + (Estado.suscrito ? '' : 'oculto') + '" id="avisos-opciones">' +
      '<div class="fila-aviso mt-14"><span>La pregunta de cada día</span>' +
      '<button class="interruptor' + (p.pregunta ? ' on' : '') + '" type="button" role="switch" aria-checked="' + (p.pregunta ? 'true' : 'false') + '" data-aviso="pregunta"><span></span></button></div>' +
      '<div class="fila-aviso mt-10"><span>La reunión semanal</span>' +
      '<button class="interruptor' + (p.reunion ? ' on' : '') + '" type="button" role="switch" aria-checked="' + (p.reunion ? 'true' : 'false') + '" data-aviso="reunion"><span></span></button></div>' +
      '<div class="campo mt-10"><label for="aviso-dia">La reunión la hacemos el</label>' +
      '<select id="aviso-dia">' + opcionesDia + '</select></div>' +
      '<div class="fila-botones mt-14">' +
      '<button class="btn ghost chico" type="button" id="btn-avisos-probar">Probar un aviso</button>' +
      '<button class="btn ghost chico" type="button" id="btn-avisos-off">Apagar</button></div>' +
      '</div>' +
      '</div>';
  }

  function montarTarjeta(nodo) {
    var caja = nodo.querySelector('#card-avisos');
    if (!caja) return;
    var err = nodo.querySelector('#avisos-error');
    var estado = nodo.querySelector('#avisos-estado');

    function mostrarError(t) {
      if (!err) return;
      if (!t) { err.classList.add('oculto'); return; }
      err.textContent = t;
      err.classList.remove('oculto');
    }

    var btnOn = nodo.querySelector('#btn-avisos-on');
    if (btnOn) {
      btnOn.addEventListener('click', function () {
        btnOn.disabled = true;
        btnOn.textContent = 'Encendiendo…';
        mostrarError('');
        activar().then(function () {
          C.brindis('Avisos encendidos en este teléfono.');
          repintar();
        }).catch(function (e) {
          btnOn.disabled = false;
          btnOn.textContent = 'Encender los avisos';
          mostrarError((e && e.mensaje) || 'No se pudieron encender.');
        });
      });
    }

    Array.prototype.forEach.call(nodo.querySelectorAll('[data-aviso]'), function (b) {
      b.addEventListener('click', function () {
        var cual = b.getAttribute('data-aviso');
        Estado.prefs[cual] = !Estado.prefs[cual];
        b.classList.toggle('on', Estado.prefs[cual]);
        b.setAttribute('aria-checked', Estado.prefs[cual] ? 'true' : 'false');
        guardarPrefsEnServidor();
      });
    });

    var sel = nodo.querySelector('#aviso-dia');
    if (sel) {
      sel.addEventListener('change', function () {
        Estado.prefs.dia = parseInt(sel.value, 10) || 0;
        guardarPrefsEnServidor();
        C.brindis('Listo: la reunión queda los ' + DIAS[Estado.prefs.dia] + '.');
      });
    }

    var btnProbar = nodo.querySelector('#btn-avisos-probar');
    if (btnProbar) {
      btnProbar.addEventListener('click', function () {
        btnProbar.disabled = true;
        btnProbar.textContent = 'Mandando…';
        mostrarError('');
        C.api('avisos.probar').then(function (r) {
          btnProbar.disabled = false;
          btnProbar.textContent = 'Probar un aviso';
          if (r && r.enviados) C.brindis('Te mandé un aviso. Mira la barra de notificaciones.');
          else C.brindis('El servidor no encontró este teléfono. Apaga y vuelve a encender los avisos.', 'error');
        }).catch(function (e) {
          btnProbar.disabled = false;
          btnProbar.textContent = 'Probar un aviso';
          mostrarError(C.mensajeDe(e));
        });
      });
    }

    var btnOff = nodo.querySelector('#btn-avisos-off');
    if (btnOff) {
      btnOff.addEventListener('click', function () {
        btnOff.disabled = true;
        apagar().then(function () {
          C.brindis('Avisos apagados.');
          repintar();
        }).catch(function () {
          btnOff.disabled = false;
          mostrarError('No se pudieron apagar. Intenta de nuevo.');
        });
      });
    }

    function repintar() {
      var tarjeta = caja.parentNode;
      var nuevo = document.createElement('div');
      nuevo.innerHTML = htmlTarjeta();
      tarjeta.replaceChild(nuevo.firstChild, caja);
      montarTarjeta(nodo);
      var st = nodo.querySelector('#avisos-estado');
      if (st) st.textContent = estadoTexto();
    }
  }

  // ---------------- enganche en las vistas que ya existen ----------------
  function envolver(nombre, alHtml, alMontar) {
    var vista = V[nombre];
    if (!vista) return;
    var htmlOriginal = vista.html;
    var montarOriginal = vista.montar;
    vista.html = function (E, o) {
      var h = htmlOriginal.call(vista, E, o);
      return alHtml ? alHtml(h, E, o) : h;
    };
    vista.montar = function (nodo, E, o) {
      if (montarOriginal) montarOriginal.call(vista, nodo, E, o);
      if (alMontar) alMontar(nodo, E, o);
    };
  }

  // Avisos dentro de la app, arriba del contenido de «Hoy».
  envolver('hoy', function (h) {
    return h.replace('<div id="contenido">', '<div id="avisos-app" class="oculto"></div><div id="contenido">');
  }, function (nodo) {
    var caja = nodo.querySelector('#avisos-app');
    if (!caja) return;
    pendientes().then(function (lista) {
      if (!lista.length) return;
      caja.innerHTML = lista.map(tarjetaAviso).join('');
      caja.classList.remove('oculto');
    });
  });

  // Tarjeta de Avisos en el Perfil, antes de Seguridad.
  envolver('perfil', function (h) {
    return h.replace('<div class="card">' +
      '<h2>Seguridad</h2>', htmlTarjeta() + '<div class="card"><h2>Seguridad</h2>');
  }, function (nodo) {
    montarTarjeta(nodo);
  });

  // ---------------- arranque ----------------
  leerPrefs();
  Estado.soportado = soportado();
  if (soportado()) Estado.permiso = Notification.permission;

  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () { sincronizar(); }, 1500);
  });
  window.addEventListener('online', function () { sincronizar(); });

  window.CONEXION_AVISOS = {
    Estado: Estado,
    activar: activar,
    apagar: apagar,
    sincronizar: sincronizar,
    pendientes: pendientes,
    htmlTarjeta: htmlTarjeta
  };
})();

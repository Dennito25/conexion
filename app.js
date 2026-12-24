/* CONEXIÓN · Fase 1 — cuentas, vinculación y espacio compartido
   App sin build: se sirve tal cual desde GitHub Pages. */

(function () {
  'use strict';

  var CLAVE_TOKEN = 'conexion.token';
  var CLAVE_URL = 'conexion.endpoint';
  var CLAVE_CODIGO = 'conexion.codigo';
  var CLAVE_TEMA = 'conexion.tema';
  var CLAVE_LETRA = 'conexion.letra';

  var Estado = {
    token: localStorage.getItem(CLAVE_TOKEN) || '',
    perfil: null,
    pareja: { pareja: null, miembros: [], yo_confirmado: false },
    online: navigator.onLine,
    temporizador: null,
    sondeo: null
  };

  var URL_BASE = (window.CONEXION_CONFIG && window.CONEXION_CONFIG.ENDPOINT) || localStorage.getItem(CLAVE_URL) || '';

  // ---------------- utilidades ----------------
  function $(sel, raiz) { return (raiz || document).querySelector(sel); }
  function $$(sel, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(sel)); }

  function esc(t) {
    return String(t === undefined || t === null ? '' : t)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function avatarDe(nombre) { return nombre === 'mabel' ? 'mabel' : 'angel'; }

  function carita(nombre, clase) {
    return '<span class="carita' + (clase ? ' ' + clase : '') + '">' +
      '<img src="assets/chars/' + avatarDe(nombre) + '-cara.svg" alt=""></span>';
  }

  function fechaCorta(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d)) return '';
    var meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio',
      'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
    return d.getDate() + ' de ' + meses[d.getMonth()] + ' de ' + d.getFullYear();
  }

  function restante(iso) {
    var ms = new Date(iso).getTime() - Date.now();
    if (ms <= 0) return 'vencido';
    var s = Math.floor(ms / 1000);
    var m = Math.floor(s / 60);
    return m + ':' + String(s % 60).padStart(2, '0');
  }

  var temporizadorBrindis = null;

  function brindis(texto, tipo) {
    var previo = $('.brindis');
    if (previo) previo.remove();
    if (temporizadorBrindis) clearTimeout(temporizadorBrindis);
    var el = document.createElement('div');
    el.className = 'brindis' + (tipo === 'error' ? ' error' : '');
    el.setAttribute('role', 'status');
    el.textContent = texto;
    document.body.appendChild(el);
    var app = $('#app');
    if (app) app.classList.add('con-brindis');
    temporizadorBrindis = setTimeout(function () {
      if (el.parentNode) el.remove();
      if (app) app.classList.remove('con-brindis');
      temporizadorBrindis = null;
    }, 3200);
  }

  function confirmar(titulo, texto, etiquetaSi, etiquetaNo) {
    return new Promise(function (resolver) {
      var fondo = $('#modal');
      $('#modal-titulo').textContent = titulo;
      $('#modal-texto').textContent = texto;
      var si = $('#modal-si');
      var no = $('#modal-no');
      si.textContent = etiquetaSi || 'Sí';
      no.textContent = etiquetaNo || 'Cancelar';
      fondo.hidden = false;
      function cerrar(v) {
        fondo.hidden = true;
        si.removeEventListener('click', okSi);
        no.removeEventListener('click', okNo);
        document.removeEventListener('keydown', escucha);
        resolver(v);
      }
      function okSi() { cerrar(true); }
      function okNo() { cerrar(false); }
      function escucha(e) { if (e.key === 'Escape') cerrar(false); }
      si.addEventListener('click', okSi);
      no.addEventListener('click', okNo);
      document.addEventListener('keydown', escucha);
      si.focus();
    });
  }

  // ---------------- llamadas al backend ----------------
  function api(accion, datos) {
    if (!URL_BASE) return Promise.reject({ error: 'SIN_CONFIG', mensaje: 'Falta la dirección del servidor.' });
    var cuerpo = Object.assign({ accion: accion }, datos || {});
    if (Estado.token && !cuerpo.token) cuerpo.token = Estado.token;
    return fetch(URL_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(cuerpo),
      redirect: 'follow'
    }).then(function (r) {
      if (!r.ok) throw { error: 'RED', mensaje: 'El servidor respondió ' + r.status + '. Intenta de nuevo.' };
      return r.json();
    }).then(function (json) {
      if (!json.ok) throw json;
      return json;
    }).catch(function (e) {
      if (e && e.error) throw e;
      throw { error: 'RED', mensaje: 'No pudimos conectar. Revisa el internet e intenta otra vez.' };
    });
  }

  function mensajeDe(e) {
    if (!e) return 'Algo salió mal.';
    if (e.mensaje) return e.mensaje;
    return 'Algo salió mal. Intenta de nuevo.';
  }

  // ---------------- sesión ----------------
  function guardarToken(t) {
    Estado.token = t || '';
    if (t) localStorage.setItem(CLAVE_TOKEN, t); else localStorage.removeItem(CLAVE_TOKEN);
  }

  function cerrarSesionLocal() {
    guardarToken('');
    Estado.perfil = null;
    Estado.pareja = { pareja: null, miembros: [], yo_confirmado: false };
  }

  function aplicarPreferencias(perfil) {
    var tema = (perfil && perfil.tema) || localStorage.getItem(CLAVE_TEMA) || 'dia';
    var letra = (perfil && perfil.letra) || localStorage.getItem(CLAVE_LETRA) || 'normal';
    document.documentElement.setAttribute('data-tema', tema);
    document.documentElement.setAttribute('data-letra', letra);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', tema === 'noche' ? '#16233A' : '#FFF6EC');
  }

  function guardarPreferencia(tipo, valor) {
    localStorage.setItem(tipo === 'tema' ? CLAVE_TEMA : CLAVE_LETRA, valor);
    var p = Object.assign({}, Estado.perfil || {});
    p[tipo] = valor;
    Estado.perfil = p;
    aplicarPreferencias(p);
    if (Estado.token) {
      api('perfil.actualizar', { tema: p.tema || 'dia', letra: p.letra || 'normal' }).catch(function () { });
    }
  }

  // ---------------- router ----------------
  var VISTAS = window.CONEXION_VISTAS = window.CONEXION_VISTAS || {};

  function ir(vista, opciones) {
    var hash = '#/' + vista + (opciones && opciones.dato ? '/' + opciones.dato : '');
    if (location.hash === hash) pintar(vista, opciones);
    else location.hash = hash;
  }

  function vistaActual() {
    var h = (location.hash || '').replace(/^#\/?/, '');
    var partes = h.split('/');
    return { nombre: partes[0] || 'inicio', dato: partes[1] || '' };
  }

  function limpiarTemporizadores() {
    if (Estado.temporizador) { clearInterval(Estado.temporizador); Estado.temporizador = null; }
    if (Estado.sondeo) { clearInterval(Estado.sondeo); Estado.sondeo = null; }
    if (Estado.escuchaVisibilidad) {
      document.removeEventListener('visibilitychange', Estado.escuchaVisibilidad);
      Estado.escuchaVisibilidad = null;
    }
  }

  function pintar(nombre, opciones) {
    limpiarTemporizadores();
    var v = vistaActual();
    nombre = nombre || v.nombre;
    var vista = VISTAS[nombre] || VISTAS.inicio;
    var contenedor = $('#app');
    contenedor.innerHTML = '';
    var nodo = document.createElement('div');
    nodo.className = 'pantalla';
    nodo.innerHTML = vista.html(Estado, opciones || {});
    contenedor.appendChild(nodo);
    if (nodo.querySelector('.nav')) nodo.style.paddingBottom = '96px';
    if (vista.montar) vista.montar(nodo, Estado, opciones || {});
    var primero = nodo.querySelector('input, button:not(.volver)');
    if (primero && window.innerWidth > 520) primero.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  window.addEventListener('hashchange', function () { pintar(); });

  // ---------------- componentes compartidos ----------------
  function barra(titulo, volverA) {
    return '<div class="barra">' +
      (volverA ? '<button class="volver" type="button" data-ir="' + esc(volverA) + '" aria-label="Volver">←</button>' : '') +
      '<h1>' + esc(titulo) + '</h1></div>';
  }

  var ICONOS = {
    hoy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-6.5-4.1-6.5-9A3.9 3.9 0 0 1 12 8.4 3.9 3.9 0 0 1 18.5 11c0 4.9-6.5 9-6.5 9z"/></svg>',
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7A2.5 2.5 0 0 1 17.5 16H10l-4.5 3.5V16H6.5A2.5 2.5 0 0 1 4 13.5z"/></svg>',
    espacio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M9.5 20v-5.5h5V20"/></svg>',
    perfil: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.5" r="3.6"/><path d="M4.5 20c1.4-3.6 4.2-5.3 7.5-5.3s6.1 1.7 7.5 5.3"/></svg>'
  };

  function nav(activo) {
    if (!Estado.token) return '';
    return '<nav class="nav" aria-label="Menú principal">' +
      '<button class="tab' + (activo === 'hoy' ? ' on' : '') + '" type="button" data-ir="hoy">' +
      '<span class="punto">' + ICONOS.hoy + '</span>Hoy</button>' +
      '<button class="tab' + (activo === 'chat' ? ' on' : '') + '" type="button" data-ir="chat">' +
      '<span class="punto">' + ICONOS.chat + '</span>Chat</button>' +
      '<button class="tab' + (activo === 'espacio' ? ' on' : '') + '" type="button" data-ir="espacio">' +
      '<span class="punto">' + ICONOS.espacio + '</span>Espacio</button>' +
      '<button class="tab' + (activo === 'perfil' ? ' on' : '') + '" type="button" data-ir="perfil">' +
      '<span class="punto">' + ICONOS.perfil + '</span>Perfil</button>' +
      '</nav>';
  }

  function bloqueCargando(texto) {
    return '<div class="card centro" style="padding:26px"><div class="sub">' + esc(texto || 'Un segundo…') + '</div></div>';
  }

  // ---------------- vistas de cuenta ----------------
  VISTAS.inicio = {
    html: function () {
      if (!URL_BASE) {
        return '<div class="bienvenida">' +
          '<div class="marca"><div class="logo">CONEXIÓN</div>' +
          '<div class="lema">nuestro pequeño mundo</div></div>' +
          '<div class="card mt-18"><h2>Falta un paso de instalación</h2>' +
          '<p class="sub mt-6">Esta app todavía no sabe dónde está su servidor. Pega abajo la dirección que termina en <b>/exec</b>.</p>' +
          '<div class="campo"><label for="url-endpoint">Dirección del servidor</label>' +
          '<input id="url-endpoint" type="url" inputmode="url" placeholder="https://script.google.com/macros/s/…/exec"></div>' +
          '<div class="aviso error oculto" id="err-url" role="alert"></div>' +
          '<button class="btn full mt-14" id="guardar-url" type="button">Guardar y empezar</button></div>' +
          '</div>';
      }
      return '<div class="bienvenida">' +
        '<div class="marca"><div class="logo">CONEXIÓN</div>' +
        '<div class="lema">nuestro pequeño mundo</div></div>' +
        '<img class="pareja-arte" src="assets/chars/pareja-enamorados.svg" alt="Los dos personajes de CONEXIÓN, Angel y Mabel">' +
        '<p class="frase">«No se trata de tener siempre la razón.<br>Se trata de aprender a entendernos.»</p>' +
        '<div class="mt-24"><button class="btn full" type="button" data-ir="registro">Crear mi cuenta</button></div>' +
        '<div class="mt-10"><button class="btn ghost full" type="button" data-ir="entrar">Ya tengo cuenta</button></div>' +
        '<div class="sello">🔒 Solo para dos personas. Nadie más entra.</div>' +
        '</div>';
    },
    montar: function (nodo) {
      var btn = $('#guardar-url', nodo);
      if (btn) {
        btn.addEventListener('click', function () {
          var url = $('#url-endpoint', nodo).value.trim();
          var err = $('#err-url', nodo);
          if (!/^https:\/\/\S+\/exec$/.test(url)) {
            err.textContent = 'Tiene que empezar con https:// y terminar en /exec.';
            err.classList.remove('oculto');
            return;
          }
          localStorage.setItem(CLAVE_URL, url);
          URL_BASE = url;
          brindis('Listo, ya está configurado.');
          pintar('inicio');
        });
      }
    }
  };

  VISTAS.registro = {
    html: function () {
      return barra('Crear mi cuenta', 'inicio') +
        '<p class="sub">Una cuenta para cada uno. Después unen las dos y queda el espacio de ustedes.</p>' +
        '<form id="form-registro" novalidate>' +
        '<div class="campo"><label for="nombre">¿Cómo te llamas?</label>' +
        '<input id="nombre" name="nombre" type="text" autocomplete="given-name" placeholder="Denni" maxlength="40" required>' +
        '<div class="error-campo oculto" data-error="nombre"></div></div>' +
        '<div class="campo"><label for="email">Tu correo</label>' +
        '<input id="email" name="email" type="email" autocomplete="email" inputmode="email" placeholder="tucorreo@gmail.com" required>' +
        '<div class="pista">Ahí te llega el código si algún día olvidas la clave.</div>' +
        '<div class="error-campo oculto" data-error="email"></div></div>' +
        '<div class="campo"><label for="clave">Tu clave</label>' +
        '<div class="clave-caja"><input id="clave" name="clave" type="password" autocomplete="new-password" placeholder="Mínimo 8 caracteres" required>' +
        '<button class="ver-clave" type="button" data-ver="clave" aria-label="Mostrar la clave">VER</button></div>' +
        '<div class="error-campo oculto" data-error="clave"></div></div>' +
        '<div class="campo"><label for="clave2">Repite la clave</label>' +
        '<div class="clave-caja"><input id="clave2" name="clave2" type="password" autocomplete="new-password" placeholder="Otra vez" required>' +
        '<button class="ver-clave" type="button" data-ver="clave2" aria-label="Mostrar la clave">VER</button></div>' +
        '<div class="error-campo oculto" data-error="clave2"></div></div>' +
        '<div class="campo"><label>¿Cuál de los dos dibujitos eres?</label>' +
        '<div class="elige-personaje">' +
        '<button class="personaje-op" type="button" data-personaje="angel" aria-pressed="false">' +
        '<img src="assets/chars/angel-cara.svg" alt=""><span>Angel</span></button>' +
        '<button class="personaje-op" type="button" data-personaje="mabel" aria-pressed="false">' +
        '<img src="assets/chars/mabel-cara.svg" alt=""><span>Mabel</span></button>' +
        '</div>' +
        '<div class="error-campo oculto" data-error="avatar"></div></div>' +
        '<div class="aviso error oculto" id="err-registro" role="alert"></div>' +
        '<button class="btn full mt-18" type="submit" id="btn-registro">Crear mi cuenta</button>' +
        '</form>' +
        '<p class="tiny centro mt-14">Tus datos quedan en la hoja privada de ustedes. No se comparten con nadie.</p>';
    },
    montar: function (nodo) {
      conectarVerClaves(nodo);
      limpiarAlEscribir(nodo);
      var personaje = '';
      $$('[data-personaje]', nodo).forEach(function (b) {
        b.addEventListener('click', function () {
          personaje = b.getAttribute('data-personaje');
          $$('[data-personaje]', nodo).forEach(function (x) {
            var on = x.getAttribute('data-personaje') === personaje;
            x.classList.toggle('on', on);
            x.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
          var err = nodo.querySelector('[data-error="avatar"]');
          if (err) { err.classList.add('oculto'); }
        });
      });
      var form = $('#form-registro', nodo);
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        limpiarErrores(nodo);
        var nombre = $('#nombre', nodo).value.trim();
        var email = $('#email', nodo).value.trim();
        var clave = $('#clave', nodo).value;
        var clave2 = $('#clave2', nodo).value;
        var mal = false;
        if (nombre.length < 2) { marcarError(nodo, 'nombre', 'Escribe tu nombre.'); mal = true; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { marcarError(nodo, 'email', 'Ese correo no se ve bien.'); mal = true; }
        if (clave.length < 8) { marcarError(nodo, 'clave', 'La clave necesita al menos 8 caracteres.'); mal = true; }
        if (clave !== clave2) { marcarError(nodo, 'clave2', 'Las dos claves no coinciden.'); mal = true; }
        if (!personaje) { marcarError(nodo, 'avatar', 'Elige cuál de los dos eres.'); mal = true; }
        if (mal) return;
        var btn = $('#btn-registro', nodo);
        btn.disabled = true; btn.textContent = 'Creando…';
        api('registro', {
          nombre: nombre, email: email, clave: clave, avatar: personaje,
          dispositivo: (navigator.userAgent || '').slice(0, 60)
        }).then(function (r) {
          guardarToken(r.token);
          Estado.perfil = r.perfil;
          Estado.pareja = r.pareja || Estado.pareja;
          aplicarPreferencias(r.perfil);
          ir('vincular');
        }).catch(function (e) {
          btn.disabled = false; btn.textContent = 'Crear mi cuenta';
          mostrarAviso(nodo, '#err-registro', mensajeDe(e));
        });
      });
    }
  };

  VISTAS.entrar = {
    html: function () {
      return barra('Entrar', 'inicio') +
        '<img src="assets/chars/pareja-manos.svg" alt="" style="width:100%;max-width:280px;margin:0 auto 6px;display:block">' +
        '<form id="form-entrar" novalidate>' +
        '<div class="campo"><label for="email">Tu correo</label>' +
        '<input id="email" type="email" autocomplete="email" inputmode="email" placeholder="tucorreo@gmail.com" required>' +
        '<div class="error-campo oculto" data-error="email"></div></div>' +
        '<div class="campo"><label for="clave">Tu clave</label>' +
        '<div class="clave-caja"><input id="clave" type="password" autocomplete="current-password" placeholder="Tu clave" required>' +
        '<button class="ver-clave" type="button" data-ver="clave" aria-label="Mostrar la clave">VER</button></div>' +
        '<div class="error-campo oculto" data-error="clave"></div></div>' +
        '<div class="aviso error oculto" id="err-entrar" role="alert"></div>' +
        '<button class="btn full mt-18" type="submit" id="btn-entrar">Entrar</button>' +
        '</form>' +
        '<div class="mt-14 centro"><button class="btn ghost chico" type="button" data-ir="recuperar">Olvidé mi clave</button></div>';
    },
    montar: function (nodo) {
      conectarVerClaves(nodo);
      limpiarAlEscribir(nodo);
      var form = $('#form-entrar', nodo);
      form.addEventListener('submit', function (ev) {
        ev.preventDefault();
        limpiarErrores(nodo);
        var email = $('#email', nodo).value.trim();
        var clave = $('#clave', nodo).value;
        if (!email) { marcarError(nodo, 'email', 'Escribe tu correo.'); return; }
        if (!clave) { marcarError(nodo, 'clave', 'Escribe tu clave.'); return; }
        var btn = $('#btn-entrar', nodo);
        btn.disabled = true; btn.textContent = 'Entrando…';
        api('entrar', { email: email, clave: clave, dispositivo: (navigator.userAgent || '').slice(0, 60) })
          .then(function (r) {
            guardarToken(r.token);
            Estado.perfil = r.perfil;
            Estado.pareja = r.pareja;
            aplicarPreferencias(r.perfil);
            var activa = r.pareja && r.pareja.pareja && r.pareja.pareja.estado === 'activa';
            ir(activa ? 'hoy' : 'vincular');
          }).catch(function (e) {
            btn.disabled = false; btn.textContent = 'Entrar';
            mostrarAviso(nodo, '#err-entrar', mensajeDe(e));
          });
      });
    }
  };

  VISTAS.recuperar = {
    html: function () {
      return barra('Recuperar la clave', 'entrar') +
        '<div class="card"><h2>Te mandamos un código</h2>' +
        '<p class="sub mt-6">Pon tu correo y te llega un código de 6 números. Sirve 15 minutos.</p>' +
        '<div class="campo"><label for="email">Tu correo</label>' +
        '<input id="email" type="email" inputmode="email" autocomplete="email" placeholder="tucorreo@gmail.com" required></div>' +
        '<button class="btn full mt-14" type="button" id="btn-pedir">Mandarme el código</button>' +
        '<div class="aviso info oculto mt-14" id="aviso-pedido" role="status"></div></div>' +
        '<div class="card oculto" id="paso2"><h2>Ya tengo el código</h2>' +
        '<div class="campo"><label for="codigo">Código de 6 números</label>' +
        '<input id="codigo" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="000000"></div>' +
        '<div class="campo"><label for="clave-nueva">Clave nueva</label>' +
        '<div class="clave-caja"><input id="clave-nueva" type="password" autocomplete="new-password" placeholder="Mínimo 8 caracteres">' +
        '<button class="ver-clave" type="button" data-ver="clave-nueva" aria-label="Mostrar la clave">VER</button></div></div>' +
        '<div class="aviso error oculto" id="err-rec" role="alert"></div>' +
        '<button class="btn menta full mt-14" type="button" id="btn-canjear">Cambiar mi clave</button></div>';
    },
    montar: function (nodo) {
      conectarVerClaves(nodo);
      $('#btn-pedir', nodo).addEventListener('click', function () {
        var email = $('#email', nodo).value.trim();
        if (!email) { brindis('Escribe tu correo primero.', 'error'); return; }
        var btn = $('#btn-pedir', nodo);
        btn.disabled = true; btn.textContent = 'Mandando…';
        api('recuperar.pedir', { email: email }).then(function (r) {
          var aviso = $('#aviso-pedido', nodo);
          aviso.textContent = r.mensaje || 'Si ese correo tiene cuenta, te llegó un código.';
          aviso.classList.remove('oculto');
          $('#paso2', nodo).classList.remove('oculto');
          btn.disabled = false; btn.textContent = 'Mandarme otro código';
        }).catch(function (e) {
          btn.disabled = false; btn.textContent = 'Mandarme el código';
          var aviso = $('#aviso-pedido', nodo);
          aviso.textContent = mensajeDe(e);
          aviso.className = 'aviso error mt-14';
        });
      });
      $('#btn-canjear', nodo).addEventListener('click', function () {
        var email = $('#email', nodo).value.trim();
        var codigo = $('#codigo', nodo).value.replace(/\D/g, '');
        var nueva = $('#clave-nueva', nodo).value;
        var err = $('#err-rec', nodo);
        if (codigo.length !== 6) { err.textContent = 'El código son 6 números.'; err.classList.remove('oculto'); return; }
        if (nueva.length < 8) { err.textContent = 'La clave nueva necesita al menos 8 caracteres.'; err.classList.remove('oculto'); return; }
        var btn = $('#btn-canjear', nodo);
        btn.disabled = true; btn.textContent = 'Cambiando…';
        api('recuperar.canjear', { email: email, codigo: codigo, clave_nueva: nueva }).then(function (r) {
          guardarToken(r.token);
          Estado.perfil = r.perfil;
          Estado.pareja = r.pareja;
          aplicarPreferencias(r.perfil);
          brindis('Clave cambiada. Ya estás adentro.');
          var activa = r.pareja && r.pareja.pareja && r.pareja.pareja.estado === 'activa';
          ir(activa ? 'hoy' : 'vincular');
        }).catch(function (e) {
          btn.disabled = false; btn.textContent = 'Cambiar mi clave';
          err.textContent = mensajeDe(e);
          err.classList.remove('oculto');
        });
      });
    }
  };

  // ---------------- helpers de formulario ----------------
  function marcarError(nodo, campo, texto) {
    var caja = nodo.querySelector('[data-error="' + campo + '"]');
    if (caja) { caja.textContent = texto; caja.classList.remove('oculto'); }
    var input = nodo.querySelector('#' + campo);
    if (input) {
      var cont = input.closest('.campo');
      if (cont) cont.classList.add('con-error');
      input.setAttribute('aria-invalid', 'true');
    }
  }

  function limpiarErrores(nodo) {
    $$('.error-campo', nodo).forEach(function (e) { e.textContent = ''; e.classList.add('oculto'); });
    $$('.campo', nodo).forEach(function (c) { c.classList.remove('con-error'); });
    $$('input', nodo).forEach(function (i) { i.removeAttribute('aria-invalid'); });
    var aviso = nodo.querySelector('.aviso.error');
    if (aviso) aviso.classList.add('oculto');
  }

  function mostrarAviso(nodo, selector, texto) {
    var el = nodo.querySelector(selector);
    if (!el) { brindis(texto, 'error'); return; }
    el.textContent = texto;
    el.classList.remove('oculto');
  }

  function limpiarAlEscribir(nodo) {
    $$('input', nodo).forEach(function (input) {
      input.addEventListener('input', function () {
        var caja = nodo.querySelector('[data-error="' + input.id + '"]');
        if (caja) { caja.textContent = ''; caja.classList.add('oculto'); }
        var cont = input.closest('.campo');
        if (cont) cont.classList.remove('con-error');
        input.removeAttribute('aria-invalid');
      });
    });
  }

  function conectarVerClaves(nodo) {
    $$('.ver-clave', nodo).forEach(function (b) {
      b.addEventListener('click', function () {
        var input = nodo.querySelector('#' + b.getAttribute('data-ver'));
        if (!input) return;
        var mostrar = input.type === 'password';
        input.type = mostrar ? 'text' : 'password';
        b.textContent = mostrar ? 'OCULTAR' : 'VER';
        b.setAttribute('aria-label', mostrar ? 'Ocultar la clave' : 'Mostrar la clave');
      });
    });
  }

  // ---------------- delegación global ----------------
  document.addEventListener('click', function (ev) {
    var el = ev.target.closest('[data-ir]');
    if (el) { ev.preventDefault(); ir(el.getAttribute('data-ir')); }
  });

  window.addEventListener('online', function () {
    Estado.online = true;
    var a = $('#aviso-offline');
    if (a) a.hidden = true;
  });
  window.addEventListener('offline', function () {
    Estado.online = false;
    var a = $('#aviso-offline');
    if (a) a.hidden = false;
  });

  // ---------------- arranque ----------------
  function arrancar() {
    aplicarPreferencias(Estado.perfil);
    if (!URL_BASE) { pintar('inicio'); return; }
    if (!Estado.token) { pintar(vistaActual().nombre === 'inicio' ? 'inicio' : vistaActual().nombre); return; }

    var inicial = $('#cargando-inicial');
    api('yo').then(function (r) {
      Estado.perfil = r.perfil;
      Estado.pareja = r.pareja;
      aplicarPreferencias(r.perfil);
      var activa = r.pareja && r.pareja.pareja && r.pareja.pareja.estado === 'activa';
      var pedida = vistaActual().nombre;
      if (pedida === 'inicio' || pedida === 'registro' || pedida === 'entrar') {
        pintar(activa ? 'hoy' : 'vincular');
      } else {
        pintar(pedida);
      }
    }).catch(function (e) {
      if (e && e.error === 'SESION') {
        cerrarSesionLocal();
        pintar('inicio');
      } else {
        if (inicial) inicial.remove();
        pintar('inicio');
        brindis(mensajeDe(e), 'error');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (navigator.onLine === false) {
      var a = $('#aviso-offline');
      if (a) a.hidden = false;
    }
    if ('serviceWorker' in navigator && location.protocol === 'https:') {
      navigator.serviceWorker.register('sw.js').catch(function () { });
    }
    arrancar();
  });

  // expuesto para las vistas de vinculación, espacio y perfil
  window.CONEXION = {
    Estado: Estado, api: api, ir: ir, pintar: pintar, esc: esc, brindis: brindis,
    confirmar: confirmar, barra: barra, nav: nav, carita: carita, fechaCorta: fechaCorta,
    restante: restante, guardarToken: guardarToken, cerrarSesionLocal: cerrarSesionLocal,
    aplicarPreferencias: aplicarPreferencias, guardarPreferencia: guardarPreferencia,
    marcarError: marcarError, limpiarErrores: limpiarErrores, mostrarAviso: mostrarAviso,
    limpiarAlEscribir: limpiarAlEscribir,
    conectarVerClaves: conectarVerClaves, bloqueCargando: bloqueCargando,
    mensajeDe: mensajeDe, get URL_BASE() { return URL_BASE; },
    CLAVE_CODIGO: CLAVE_CODIGO, avatarDe: avatarDe, limpiarTemporizadores: limpiarTemporizadores
  };
})();

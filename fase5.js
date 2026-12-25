/* CONEXIÓN · Fase 5 — el mediador, sin pagar nada.
   Un tercero neutral: cada uno escribe a ciegas, y cuando los dos
   escribieron, ordena las dos versiones y propone caminos.
   Las reglas y los textos viven en el backend; acá solo se muestra. */
(function () {
  'use strict';
  var C = window.CONEXION;
  if (!C) return;
  var V = window.CONEXION_VISTAS = window.CONEXION_VISTAS || {};
  var esc = C.esc;

  var IC = {
    plata: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#C4618A" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 8v8"/><path d="M14.5 9.5c-.6-.7-1.5-1-2.5-1-1.4 0-2.5.7-2.5 1.8s1 1.5 2.5 1.8 2.5.7 2.5 1.9-1.1 1.8-2.5 1.8c-1 0-1.9-.3-2.5-1"/></svg>',
    tiempo: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#C4618A" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/></svg>',
    familia: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#C4618A" stroke-width="1.8" stroke-linecap="round"><circle cx="8" cy="9" r="2.6"/><circle cx="16" cy="9" r="2.6"/><path d="M3.5 18c.9-2.6 2.6-3.8 4.5-3.8s3.6 1.2 4.5 3.8"/><path d="M12.5 18c.9-2.6 2.6-3.8 4.5-3.8"/></svg>',
    cansancio: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#C4618A" stroke-width="1.8" stroke-linecap="round"><rect x="3" y="8" width="16" height="8" rx="2.5"/><path d="M20.5 11v2"/><path d="M6 12h6"/></svg>',
    celos: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#C4618A" stroke-width="1.8" stroke-linecap="round"><path d="M12 4.5c3 2.4 6 4.6 6 8a6 6 0 0 1-12 0c0-3.4 3-5.6 6-8z"/><path d="M9.5 13.5c.6.8 1.5 1.2 2.5 1.2"/></svg>',
    otro: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#C4618A" stroke-width="1.8" stroke-linecap="round"><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7A2.5 2.5 0 0 1 17.5 16H10l-4.5 3.5V16H6.5A2.5 2.5 0 0 1 4 13.5z"/></svg>',
    manos: '<svg viewBox="0 0 64 64" width="46" height="46" fill="none" stroke="#E58AA8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M8 20a5 5 0 0 1 5-5h14a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5h-6l-6 5v-5h-2a5 5 0 0 1-5-5z"/><path d="M36 28a5 5 0 0 1 5-5h10a5 5 0 0 1 5 5v7a5 5 0 0 1-5 5h-1v5l-6-5h-3a5 5 0 0 1-5-5z"/></svg>'
  };

  var SITUACIONES = [
    ['plata', IC.plata, 'Plata'],
    ['tiempo', IC.tiempo, 'Tiempo'],
    ['familia', IC.familia, 'Familia'],
    ['cansancio', IC.cansancio, 'Cansancio'],
    ['celos', IC.celos, 'Celos'],
    ['otro', IC.otro, 'Otra cosa']
  ];

  var Estado = { situacion: 'otro', datos: null, cargando: true, error: '' };

  function pantalla(titulo, volver) {
    return '<div class="pantalla">' + C.barra(titulo, volver) +
      '<div id="contenido">' + C.bloqueCargando('Abriendo el mediador…') + '</div></div>';
  }

  function chipsSituacion(activa) {
    var h = '<div class="sit-chips">';
    for (var i = 0; i < SITUACIONES.length; i++) {
      h += '<button class="sit-chip' + (activa === SITUACIONES[i][0] ? ' on' : '') + '" type="button" data-sit="' +
        SITUACIONES[i][0] + '"><span>' + SITUACIONES[i][1] + '</span>' + esc(SITUACIONES[i][2]) + '</button>';
    }
    return h + '</div>';
  }

  // ---------------- escribir mi parte ----------------
  function pintarFormulario(caja, d) {
    var previa = d && d.escribi;
    caja.innerHTML =
      '<div class="card suave">' +
      '<div class="mediador-arte">' + IC.manos + '</div>' +
      '<h2>Un tercero neutral</h2>' +
      '<p class="sub mt-6">Cada uno escribe por su lado. Ninguno ve lo del otro hasta que los dos hayan escrito. Después se ordena todo y se proponen caminos. Acá no se decide quién tiene razón.</p>' +
      '</div>' +
      '<div class="card">' +
      '<h2>¿De qué es la conversación?</h2>' +
      chipsSituacion(Estado.situacion) +
      '<div class="campo mt-16"><label for="m-paso">Qué pasó, en tus palabras</label>' +
      '<textarea id="m-paso" rows="4" maxlength="600" placeholder="Ej: anoche llegué y no me saludaron, y me sentí fuera de lugar.">' + esc(previa ? d.mi_que_paso : '') + '</textarea>' +
      '<div class="pista">Sin acusar. Cuenta lo que viviste.</div></div>' +
      '<div class="campo mt-10"><label for="m-necesito">Qué necesitas tú</label>' +
      '<textarea id="m-necesito" rows="3" maxlength="600" placeholder="Ej: necesito que me escuchen cuando llego, aunque sea un minuto.">' + esc(previa ? d.mi_que_necesito : '') + '</textarea></div>' +
      '<div class="aviso error oculto" id="m-error" role="alert"></div>' +
      '<button class="btn full mt-14" type="button" id="m-enviar">' + (previa ? 'Guardar mis cambios' : 'Escribir mi parte') + '</button>' +
      '<p class="tiny mt-10">Lo que escribas queda guardado para esta conversación. ' + esc(d && d.su_nombre ? d.su_nombre : 'La otra persona') + ' no lo ve hasta escribir lo suyo.</p>' +
      '</div>';

    var chips = caja.querySelector('.sit-chips');
    chips.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-sit]');
      if (!b) return;
      Estado.situacion = b.getAttribute('data-sit');
      Array.prototype.forEach.call(chips.querySelectorAll('[data-sit]'), function (x) {
        x.classList.toggle('on', x.getAttribute('data-sit') === Estado.situacion);
      });
    });

    caja.querySelector('#m-enviar').addEventListener('click', function () {
      var b = caja.querySelector('#m-enviar');
      var err = caja.querySelector('#m-error');
      var paso = caja.querySelector('#m-paso').value.trim();
      var nec = caja.querySelector('#m-necesito').value.trim();
      err.classList.add('oculto');
      if (paso.length < 10) { err.textContent = 'Cuenta un poco más qué pasó, aunque sea una frase.'; err.classList.remove('oculto'); return; }
      if (nec.length < 5) { err.textContent = 'Escribe qué necesitas tú, aunque sea en pocas palabras.'; err.classList.remove('oculto'); return; }
      b.disabled = true;
      b.textContent = 'Guardando…';
      C.api('mediador.escribir', { situacion: Estado.situacion, que_paso: paso, que_necesito: nec })
        .then(function (r) {
          Estado.datos = r;
          C.brindis('Guardado. Se abre cuando escriba la otra persona.');
          pintar(caja);
        })
        .catch(function (e) {
          b.disabled = false;
          b.textContent = 'Escribir mi parte';
          err.textContent = C.mensajeDe(e);
          err.classList.remove('oculto');
        });
    });
  }

  // ---------------- esperando a la otra persona ----------------
  function pintarEspera(caja, d) {
    caja.innerHTML =
      '<div class="card centro espera-mediador">' +
      '<div class="candado">' + IC.manos + '</div>' +
      '<h2>Ya está tu parte</h2>' +
      '<p class="sub mt-6">Se abre sola cuando ' + esc(d.su_nombre) + ' escriba la suya. Así ninguno de los dos escribe mirando al otro.</p>' +
      '<div class="mi-partecita mt-14"><div class="tiny">Lo que escribiste</div>' +
      '<p class="sub">' + esc(d.mi_que_paso) + '</p>' +
      '<p class="tiny mt-6">Lo que necesitas: ' + esc(d.mi_que_necesito) + '</p></div>' +
      '</div>' +
      '<div class="card"><h2>Mientras esperan</h2>' +
      '<p class="sub mt-6">Nada de mandar mensajes para «explicar mejor». Lo que querías decir ya está escrito, y eso es lo que va a leer.</p>' +
      '<button class="btn ghost full mt-14" type="button" id="m-editar">Cambiar lo que escribí</button>' +
      '<button class="btn ghost full mt-10" type="button" id="m-revisar">Ver si ya escribió</button>' +
      '</div>';

    caja.querySelector('#m-editar').addEventListener('click', function () { pintarFormulario(caja, d); });
    caja.querySelector('#m-revisar').addEventListener('click', function (e) {
      var b = e.currentTarget;
      b.disabled = true;
      b.textContent = 'Revisando…';
      C.api('mediador.estado').then(function (r) { Estado.datos = r; pintar(caja); })
        .catch(function (err) { b.disabled = false; b.textContent = 'Ver si ya escribió'; C.brindis(C.mensajeDe(err), 'error'); });
    });
  }

  // ---------------- la lectura ----------------
  function pintarLectura(caja, d) {
    var L = d.lectura;
    if (!L) { pintarFormulario(caja, d); return; }
    var html = '<div class="card suave lectura-cabeza">' +
      '<div class="tiny">Conversación de los dos</div>' +
      '<h2>' + esc(L.situacion_nombre) + '</h2>' +
      '<p class="sub mt-6">' + esc(L.puente) + '</p></div>';

    html += '<div class="card"><h2>En qué coinciden</h2><ul class="lista-coincide mt-6">';
    for (var i = 0; i < L.coinciden.length; i++) html += '<li>' + esc(L.coinciden[i]) + '</li>';
    html += '</ul></div>';

    html += '<div class="card"><h2>Lo que dijo cada uno</h2>' +
      '<div class="version"><div class="tiny">Tú</div>' +
      '<p class="sub">' + esc(L.mio.dice) + '</p>' +
      '<p class="tiny mt-6">Necesitas: ' + esc(L.mio.necesita) + '</p>' +
      (L.mio.etiquetas.length ? '<div class="etiquetas">' + L.mio.etiquetas.map(function (e) { return '<span>' + esc(e) + '</span>'; }).join('') + '</div>' : '') +
      '</div>' +
      '<div class="version otra"><div class="tiny">' + esc(d.su_nombre) + '</div>' +
      '<p class="sub">' + esc(L.suyo.dice) + '</p>' +
      '<p class="tiny mt-6">Necesita: ' + esc(L.suyo.necesita) + '</p>' +
      (L.suyo.etiquetas.length ? '<div class="etiquetas">' + L.suyo.etiquetas.map(function (e) { return '<span>' + esc(e) + '</span>'; }).join('') + '</div>' : '') +
      '</div>' +
      '<p class="sub mt-14">' + esc(L.distinto) + '</p></div>';

    html += '<div class="card"><h2>Caminos posibles</h2>';
    for (var j = 0; j < L.caminos.length; j++) {
      html += '<div class="camino"><div class="tiny">' + esc(L.caminos[j].titulo) + '</div>' +
        '<p class="sub">' + esc(L.caminos[j].texto) + '</p></div>';
    }
    html += '</div>';

    html += '<div class="card cierre-mediador"><p>' + esc(L.cierre) + '</p></div>';
    html += '<div class="fila-botones mt-10">' +
      '<button class="btn ghost chico" type="button" id="m-otra">Otra conversación</button>' +
      '<button class="btn chico" type="button" id="m-acuerdo">Guardar un acuerdo</button></div>';

    caja.innerHTML = html;

    caja.querySelector('#m-otra').addEventListener('click', function () {
      C.confirmar('¿Empezar otra conversación?', 'Se cierra esta y se abre una nueva, en blanco, para los dos.', 'Sí, empezar', 'Mejor no')
        .then(function (si) {
          if (!si) return;
          C.api('mediador.cerrar').then(function (r) { Estado.datos = r; Estado.situacion = 'otro'; pintarFormulario(caja, null); })
            .catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
        });
    });
    caja.querySelector('#m-acuerdo').addEventListener('click', function () {
      C.ir('acuerdos');
    });
  }

  // ---------------- cuando hay miedo o violencia ----------------
  function pintarProteccion(caja, d) {
    if (d.para_mi) {
      caja.innerHTML =
        '<div class="card proteccion">' +
        '<h2>Acá paramos</h2>' +
        '<p class="sub mt-6">Lo que contaste no se media. Cuando hay miedo, gritos, amenazas o golpes, esto no es una pelea de pareja: es algo que necesita ayuda de afuera.</p>' +
        '<p class="sub mt-10">No le vamos a mostrar esto a ' + esc(d.su_nombre) + ' ni le vamos a decir nada. Lo que escribiste queda acá.</p>' +
        '<div class="ayuda-numeros mt-14">' +
        '<a class="ayuda-linea" href="tel:1455"><b>1455</b><span>Oriente en violencia contra las mujeres. Gratis, 24 horas.</span></a>' +
        '<a class="ayuda-linea" href="tel:133"><b>133</b><span>Carabineros, si estás en peligro ahora.</span></a>' +
        '</div>' +
        '<p class="tiny mt-14">Si puedes, cuéntale a alguien de confianza dónde estás y qué está pasando.</p>' +
        '</div>' +
        '<div class="fila-botones mt-10"><button class="btn ghost chico" type="button" id="p-volver">Volver</button></div>';
      caja.querySelector('#p-volver').addEventListener('click', function () { C.ir('hoy'); });
      return;
    }
    caja.innerHTML =
      '<div class="card">' +
      '<h2>Esta conversación no sigue por acá</h2>' +
      '<p class="sub mt-6">El mediador no ordena conversaciones donde aparece miedo o violencia. No te vamos a mostrar lo que escribió la otra persona.</p>' +
      '<p class="sub mt-10">Si también necesitas hablar con alguien, la línea <b>1455</b> es gratis y atiende a toda hora.</p>' +
      '</div>' +
      '<div class="fila-botones mt-10"><button class="btn ghost chico" type="button" id="p-volver2">Volver</button></div>';
    caja.querySelector('#p-volver2').addEventListener('click', function () { C.ir('hoy'); });
  }

  function pintar(caja) {
    var d = Estado.datos;
    if (!d) { pintarFormulario(caja, null); return; }
    if (d.proteccion) { pintarProteccion(caja, d); return; }
    if (d.listo) { pintarLectura(caja, d); return; }
    if (d.escribi) { pintarEspera(caja, d); return; }
    pintarFormulario(caja, d);
  }

  V.mediador = {
    html: function () { return pantalla('El mediador', 'convivencia'); },
    montar: function (nodo) {
      var caja = nodo.querySelector('#contenido');
      C.api('mediador.estado').then(function (r) {
        Estado.datos = r;
        Estado.situacion = r.mi_situacion || 'otro';
        pintar(caja);
      }).catch(function (e) {
        caja.innerHTML = '<div class="card"><h2>No se pudo abrir</h2><p class="sub mt-6">' + esc(C.mensajeDe(e)) + '</p>' +
          '<button class="btn full mt-14" type="button" id="m-reintentar">Probar otra vez</button></div>';
        caja.querySelector('#m-reintentar').addEventListener('click', function () { C.ir('mediador'); });
      });
    }
  };

  // ---------------- entradas ----------------
  // 1. Una tarjeta en el centro "Nosotros".
  (function () {
    var v = V.convivencia;
    if (!v) return;
    var montarOriginal = v.montar;
    v.montar = function (nodo, E, o) {
      if (montarOriginal) montarOriginal.call(v, nodo, E, o);
      var grid = nodo.querySelector('.hub-grid');
      if (!grid) return;
      var b = document.createElement('button');
      b.className = 'hub';
      b.type = 'button';
      b.setAttribute('data-ir', 'mediador');
      b.innerHTML = '<span class="hub-emoji">🤝</span>El mediador';
      grid.insertBefore(b, grid.firstChild);
    };
  })();

  // 2. Una salida desde la PAUSA.
  (function () {
    var v = V.pausa;
    if (!v) return;
    var montarOriginal = v.montar;
    v.montar = function (nodo, E, o) {
      if (montarOriginal) montarOriginal.call(v, nodo, E, o);
      var cont = nodo.querySelector('.pantalla');
      if (!cont || cont.querySelector('#salida-mediador')) return;
      var div = document.createElement('div');
      div.id = 'salida-mediador';
      div.className = 'card salida-mediador';
      div.innerHTML = '<h2>Cuando pase el enojo</h2>' +
        '<p class="sub mt-6">Si quieren ordenar lo que pasó sin gritarse, el mediador escucha a los dos por separado y después les muestra los caminos.</p>' +
        '<button class="btn full mt-14" type="button" data-ir="mediador">Abrir el mediador</button>';
      cont.appendChild(div);
    };
  })();

  window.CONEXION_MEDIADOR = { Estado: Estado, pintar: pintar };
})();

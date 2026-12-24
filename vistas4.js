/* CONEXIÓN · Fase 4 — conexión y convivencia.
   Gratitud, lenguajes del amor, acuerdos, reunión semanal, citas,
   radar emocional, metas, recuerdos y calendario. */
(function () {
  'use strict';
  var C = window.CONEXION;
  if (!C) return;
  var V = window.CONEXION_VISTAS = window.CONEXION_VISTAS || {};
  var esc = C.esc;

  var NECESIDADES = [
    ['carino', 'Cariño'], ['escuchar', 'Que me escuches'], ['espacio', 'Espacio'],
    ['ayuda', 'Ayuda'], ['conversar', 'Conversar'], ['tranquilidad', 'Tranquilidad'],
    ['compartir', 'Compartir algo bonito']
  ];
  var LENG = [
    ['palabras', 'Palabras de afirmación'], ['tiempo', 'Tiempo de calidad'],
    ['actos', 'Actos de servicio'], ['regalos', 'Regalos y detalles'], ['contacto', 'Contacto físico']
  ];
  var CATS_ACUERDO = [
    ['orden', 'Orden y limpieza'], ['tareas', 'Tareas domésticas'], ['economia', 'Economía'],
    ['crianza', 'Crianza'], ['tiempo_personal', 'Tiempo personal'], ['tiempo_juntos', 'Tiempo juntos'],
    ['familia', 'Familia y visitas'], ['responsabilidades', 'Responsabilidades'], ['comunicacion', 'Comunicación']
  ];
  var ESTADOS = [['pendiente', 'Pendiente'], ['en_progreso', 'En progreso'], ['cumplido', 'Cumplido'], ['revisar', 'Necesita revisión']];
  var CATS_CITA = [
    ['casa', 'En casa'], ['aire', 'Al aire libre'], ['economicas', 'Económicas'], ['romanticas', 'Románticas'],
    ['divertidas', 'Divertidas'], ['gratis', 'Sin gastar'], ['complicidad', 'Complicidad'], ['rutina', 'Salir de la rutina']
  ];
  var CATS_META = [['viajes', 'Viajes'], ['hogar', 'Hogar'], ['finanzas', 'Finanzas'], ['experiencias', 'Experiencias'], ['proyectos', 'Proyectos']];
  var TIPOS_FECHA = [['aniversario', 'Aniversario'], ['cumpleanos', 'Cumpleaños'], ['cita', 'Cita'], ['familia', 'Familia'], ['recordatorio', 'Recordatorio']];

  var nombre = function (lista, clave) {
    for (var i = 0; i < lista.length; i++) if (lista[i][0] === clave) return lista[i][1];
    return clave || '';
  };
  function pantalla(titulo, volver) {
    return '<div class="pantalla">' + C.barra(titulo, volver) + '<div id="contenido">' + C.bloqueCargando() + '</div></div>';
  }
  function campo(id, etiqueta, marcador, area) {
    return '<label class="campo"><span>' + esc(etiqueta) + '</span>' +
      (area ? '<textarea id="' + id + '" rows="3" placeholder="' + esc(marcador || '') + '"></textarea>'
            : '<input id="' + id + '" type="text" placeholder="' + esc(marcador || '') + '">') + '</label>';
  }
  function select(id, opciones, etiqueta) {
    var o = '';
    for (var i = 0; i < opciones.length; i++) o += '<option value="' + opciones[i][0] + '">' + esc(opciones[i][1]) + '</option>';
    return '<label class="campo"><span>' + esc(etiqueta) + '</span><select id="' + id + '">' + o + '</select></label>';
  }
  function aviso(caja, id, texto) {
    var e = caja.querySelector('#' + id);
    if (!e) return;
    e.textContent = texto; e.classList.remove('oculto');
  }

  // =========================================================
  //  CENTRO: CONVIVENCIA
  // =========================================================
  V.convivencia = {
    html: function () { return pantalla('Nosotros', 'espacio'); },
    montar: function (nodo) {
      var caja = nodo.querySelector('#contenido');
      caja.innerHTML =
        '<div class="card suave centro">' +
        '<div class="pareja-hero chica"><img src="assets/pareja.jpg?v=1" alt="Nosotros dos" loading="lazy"></div>' +
        '<h2 class="mt-14">Nosotros dos</h2>' +
        '<p class="sub mt-6">Este es su pequeño mundo: lo que sienten, lo que acuerdan y lo que sueñan.</p>' +
        '</div>' +
        '<div class="card" id="c-radar"><h2>Radar de hoy</h2><p class="sub mt-6">Qué necesita cada uno ahora mismo. Se comparte solo lo que marcas.</p>' +
        '<div class="radar-chips mt-12" id="radar-chips"></div></div>' +
        '<div class="card"><h2>Mi pequeño gesto de hoy</h2><p class="sub mt-6" id="gesto-txt">…</p>' +
        '<button class="btn ghost chico mt-12" type="button" id="gesto-otro">Ver otra idea</button></div>' +
        '<div class="card"><h2>Lo de ustedes</h2><div class="hub-grid mt-12">' +
        '<button class="hub" type="button" data-ir="gratitud"><span class="hub-emoji">🫙</span>Frasco de gratitud</button>' +
        '<button class="hub" type="button" data-ir="lenguajes"><span class="hub-emoji">💞</span>Lenguajes del amor</button>' +
        '<button class="hub" type="button" data-ir="acuerdos"><span class="hub-emoji">🤝</span>Acuerdos</button>' +
        '<button class="hub" type="button" data-ir="reunion"><span class="hub-emoji">🗓️</span>Reunión semanal</button>' +
        '<button class="hub" type="button" data-ir="citas"><span class="hub-emoji">🌙</span>Citas y conexión</button>' +
        '<button class="hub" type="button" data-ir="metas"><span class="hub-emoji">✨</span>Metas y sueños</button>' +
        '<button class="hub" type="button" data-ir="recuerdos"><span class="hub-emoji">📸</span>Álbum de recuerdos</button>' +
        '<button class="hub" type="button" data-ir="calendario"><span class="hub-emoji">🎂</span>Calendario</button>' +
        '<button class="hub" type="button" data-ir="herramientas"><span class="hub-emoji">🧰</span>Herramientas</button>' +
        '</div></div>';

      var chips = caja.querySelector('#radar-chips');
      function pintarRadar(r) {
        var html = '';
        for (var i = 0; i < NECESIDADES.length; i++) {
          html += '<button class="chip-btn' + (r.mio === NECESIDADES[i][0] ? ' on' : '') + '" type="button" data-nec="' + NECESIDADES[i][0] + '">' + esc(NECESIDADES[i][1]) + '</button>';
        }
        chips.innerHTML = html + '<p class="tiny mt-10" id="radar-otro"></p>';
        var otro = caja.querySelector('#radar-otro');
        otro.textContent = r.suyo ? r.otro_nombre + ' necesita: ' + nombre(NECESIDADES, r.suyo) + '.' : r.otro_nombre + ' no ha marcado nada.';
      }
      C.api('radar.estado').then(pintarRadar).catch(function (e) {
        chips.innerHTML = '<p class="tiny">' + esc(C.mensajeDe(e)) + '</p>';
      });
      chips.addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-nec]');
        if (!b) return;
        var nec = b.getAttribute('data-nec');
        if (b.classList.contains('on')) nec = '';
        C.api('radar.marcar', { necesidad: nec }).then(pintarRadar).catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
      });

      function gesto() {
        C.api('gesto.hoy').then(function (r) {
          caja.querySelector('#gesto-txt').textContent = r.gesto || '';
        }).catch(function () { });
      }
      gesto();
      caja.querySelector('#gesto-otro').addEventListener('click', gesto);
    }
  };

  // =========================================================
  //  FRASCO DE GRATITUD
  // =========================================================
  var TIPOS_GRATIS = [['gracias', 'Gracias por lo que hiciste hoy'], ['tiempo', 'Me gustó pasar tiempo contigo'],
    ['esfuerzo', 'Admiro tu esfuerzo'], ['querido', 'Me hiciste sentir querido/a'], ['risas', 'Me encanta cuando nos reímos juntos']];

  V.gratitud = {
    html: function () { return pantalla('Frasco de gratitud', 'convivencia'); },
    montar: function (nodo) {
      var caja = nodo.querySelector('#contenido');
      caja.innerHTML =
        '<div class="card"><div class="frasco"><div class="frasco-tapa"></div><div class="frasco-cuerpo"><span id="frasco-n">0</span><small>mensajitos</small></div></div>' +
        '<h2 class="mt-14">Un mensajito para el frasco</h2>' +
        select('g-tipo', TIPOS_GRATIS, '¿Qué quieres decir?') +
        campo('g-texto', 'Tu mensaje', 'Gracias por…', true) +
        '<p class="tiny error oculto" id="g-error"></p>' +
        '<button class="btn mt-12" type="button" id="g-enviar">Guardarlo en el frasco</button></div>' +
        '<div class="card"><h2>Abrir un mensajito</h2><p class="sub mt-6">Al azar, como sacar un papelito del frasco.</p>' +
        '<button class="btn ghost chico mt-12" type="button" id="g-abrir">Sacar uno</button>' +
        '<div id="g-sorteo" class="mt-12"></div></div>' +
        '<div class="card"><h2>Lo que hay adentro</h2><div id="g-lista" class="mt-10"></div></div>';

      function pintar(r) {
        caja.querySelector('#frasco-n').textContent = r.total;
        var lista = caja.querySelector('#g-lista');
        if (!r.items.length) { lista.innerHTML = '<p class="sub">Todavía está vacío. Empieza tú.</p>'; return; }
        var html = '';
        for (var i = 0; i < r.items.length; i++) {
          var x = r.items[i];
          html += '<div class="papelito' + (x.soy_yo ? ' mio' : '') + '"><p>' + esc(x.texto) + '</p>' +
            '<span class="tiny">' + esc(x.autor) + ' · ' + esc(nombre(TIPOS_GRATIS, x.tipo)) + '</span></div>';
        }
        lista.innerHTML = html;
      }
      C.api('gratis.listar').then(pintar).catch(function (e) { caja.querySelector('#g-lista').textContent = C.mensajeDe(e); });

      caja.querySelector('#g-enviar').addEventListener('click', function () {
        var btn = this;
        var texto = caja.querySelector('#g-texto').value.trim();
        if (!texto) { aviso(caja, 'g-error', 'Escribe primero tu mensajito.'); return; }
        btn.disabled = true; btn.textContent = 'Guardando…';
        C.api('gratis.enviar', { texto: texto, tipo: caja.querySelector('#g-tipo').value }).then(function (r) {
          btn.disabled = false; btn.textContent = 'Guardarlo en el frasco';
          caja.querySelector('#g-texto').value = '';
          C.brindis('Guardado en el frasco.');
          pintar(r);
        }).catch(function (e) {
          btn.disabled = false; btn.textContent = 'Guardarlo en el frasco';
          aviso(caja, 'g-error', C.mensajeDe(e));
        });
      });

      caja.querySelector('#g-abrir').addEventListener('click', function () {
        C.api('gratis.abrir').then(function (r) {
          var z = caja.querySelector('#g-sorteo');
          if (!r.mensaje) { z.innerHTML = '<p class="sub">El frasco está vacío todavía.</p>'; return; }
          z.innerHTML = '<div class="papelito abierto"><p>' + esc(r.mensaje.texto) + '</p><span class="tiny">' + esc(r.mensaje.autor) + '</span></div>';
        }).catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
      });
    }
  };

  // =========================================================
  //  LENGUAJES DEL AMOR
  // =========================================================
  V.lenguajes = {
    html: function () { return pantalla('Lenguajes del amor', 'convivencia'); },
    montar: function (nodo) {
      var caja = nodo.querySelector('#contenido');
      var orden = [];
      caja.innerHTML =
        '<div class="card"><h2>Cómo te gusta recibir cariño</h2>' +
        '<p class="sub mt-6">Toca las cinco opciones en orden: la primera es la que más te llega. No es un examen ni un diagnóstico.</p>' +
        '<div id="l-opciones" class="mt-12"></div>' +
        '<p class="tiny mt-10" id="l-estado"></p>' +
        '<button class="btn mt-12" type="button" id="l-guardar" disabled>Guardar mi orden</button></div>' +
        '<div class="card"><h2>Los dos</h2><div id="l-comparacion" class="mt-10"></div></div>';

      var opciones = caja.querySelector('#l-opciones');
      function pintarOpciones() {
        var html = '';
        for (var i = 0; i < LENG.length; i++) {
          var idx = orden.indexOf(LENG[i][0]);
          html += '<button class="chip-btn' + (idx >= 0 ? ' on' : '') + '" type="button" data-leng="' + LENG[i][0] + '">' +
            (idx >= 0 ? (idx + 1) + '. ' : '') + esc(LENG[i][1]) + '</button>';
        }
        opciones.innerHTML = html;
        caja.querySelector('#l-estado').textContent = orden.length ? orden.length + ' de 5 elegidas' : 'Elige la primera.';
        caja.querySelector('#l-guardar').disabled = orden.length !== 5;
      }
      function pintarComparacion(r) {
        var c = caja.querySelector('#l-comparacion');
        var html = '<p class="sub">Tú: ' + (r.mio.length ? r.mio.map(function (k) { return esc(nombre(LENG, k)); }).join(' · ') : 'todavía no') + '</p>';
        html += '<p class="sub mt-6">' + esc(r.otro_nombre) + ': ' + (r.suyo.length ? r.suyo.map(function (k) { return esc(nombre(LENG, k)); }).join(' · ') : 'todavía no') + '</p>';
        if (r.coincidencias.length) {
          html += '<p class="mt-10"><b>En lo que coinciden:</b> ' + r.coincidencias.map(function (k) { return esc(nombre(LENG, k)); }).join(', ') + '</p>';
        }
        c.innerHTML = html;
      }
      C.api('lenguajes.estado').then(function (r) {
        if (r.mio.length === 5) orden = r.mio.slice();
        pintarOpciones(); pintarComparacion(r);
      }).catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); pintarOpciones(); });

      opciones.addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-leng]');
        if (!b) return;
        var k = b.getAttribute('data-leng');
        var i = orden.indexOf(k);
        if (i >= 0) orden.splice(i, 1); else if (orden.length < 5) orden.push(k);
        pintarOpciones();
      });

      caja.querySelector('#l-guardar').addEventListener('click', function () {
        var btn = this;
        btn.disabled = true; btn.textContent = 'Guardando…';
        C.api('lenguajes.guardar', { orden: orden }).then(function (r) {
          btn.textContent = 'Guardar mi orden';
          C.brindis('Guardado.');
          pintarComparacion(r);
        }).catch(function (e) {
          btn.disabled = false; btn.textContent = 'Guardar mi orden';
          C.brindis(C.mensajeDe(e), 'error');
        });
      });
    }
  };

  // =========================================================
  //  ACUERDOS
  // =========================================================
  V.acuerdos = {
    html: function () { return pantalla('Acuerdos', 'convivencia'); },
    montar: function (nodo) {
      var caja = nodo.querySelector('#contenido');
      caja.innerHTML =
        '<div class="card"><h2>Un acuerdo nuevo</h2><p class="sub mt-6">Para ordenar la casa, no para vigilarse.</p>' +
        campo('a-titulo', 'Título', 'Ej: los platos los lava quien no cocina') +
        campo('a-desc', 'Detalle', 'Cómo lo vamos a hacer', true) +
        select('a-cat', CATS_ACUERDO, 'Categoría') +
        campo('a-resp', 'Quién se encarga', 'Los dos / uno / según el día') +
        campo('a-rev', 'Cuándo lo revisamos', 'Ej: domingo') +
        '<p class="tiny error oculto" id="a-error"></p>' +
        '<button class="btn mt-12" type="button" id="a-crear">Crear acuerdo</button></div>' +
        '<div class="card"><h2>Los que tienen</h2><div id="a-lista" class="mt-10"></div></div>';

      function pintar(r) {
        var lista = caja.querySelector('#a-lista');
        if (!r.items.length) { lista.innerHTML = '<p class="sub">Todavía no hay acuerdos.</p>'; return; }
        var html = '';
        for (var i = 0; i < r.items.length; i++) {
          var x = r.items[i];
          html += '<div class="mini-card"><div class="fila"><b>' + esc(x.titulo) + '</b>' +
            '<span class="pill ' + (x.estado === 'cumplido' ? 'ok' : x.estado === 'revisar' ? 'alerta' : '') + '">' + esc(nombre(ESTADOS, x.estado)) + '</span></div>' +
            (x.descripcion ? '<p class="sub mt-6">' + esc(x.descripcion) + '</p>' : '') +
            '<p class="tiny mt-6">' + esc(nombre(CATS_ACUERDO, x.categoria)) + (x.responsables ? ' · ' + esc(x.responsables) : '') + (x.revision ? ' · revisión: ' + esc(x.revision) : '') + '</p>' +
            '<div class="fila-botones mt-10">' +
            (x.confirmado_yo ? '' : '<button class="btn chico" type="button" data-conf="' + x.id + '">Confirmar</button>') +
            '<button class="btn ghost chico" type="button" data-est="' + x.id + '" data-val="en_progreso">En progreso</button>' +
            '<button class="btn ghost chico" type="button" data-est="' + x.id + '" data-val="cumplido">Cumplido</button>' +
            '<button class="btn ghost chico" type="button" data-est="' + x.id + '" data-val="revisar">Revisar</button>' +
            '</div>' +
            '<p class="tiny mt-6">' + (x.ambos ? 'Confirmado por los dos.' : 'Falta la confirmación de ' + esc(r.otro_nombre) + '.') + '</p>' +
            '</div>';
        }
        lista.innerHTML = html;
      }
      C.api('acuerdos.listar').then(pintar).catch(function (e) { caja.querySelector('#a-lista').textContent = C.mensajeDe(e); });

      caja.querySelector('#a-crear').addEventListener('click', function () {
        var btn = this;
        var titulo = caja.querySelector('#a-titulo').value.trim();
        if (!titulo) { aviso(caja, 'a-error', 'Ponle un título al acuerdo.'); return; }
        btn.disabled = true; btn.textContent = 'Creando…';
        C.api('acuerdos.crear', {
          titulo: titulo, descripcion: caja.querySelector('#a-desc').value,
          categoria: caja.querySelector('#a-cat').value, responsables: caja.querySelector('#a-resp').value,
          revision: caja.querySelector('#a-rev').value
        }).then(function (r) {
          btn.disabled = false; btn.textContent = 'Crear acuerdo';
          caja.querySelector('#a-titulo').value = ''; caja.querySelector('#a-desc').value = '';
          C.brindis('Acuerdo creado.');
          pintar(r);
        }).catch(function (e) {
          btn.disabled = false; btn.textContent = 'Crear acuerdo';
          aviso(caja, 'a-error', C.mensajeDe(e));
        });
      });

      caja.querySelector('#a-lista').addEventListener('click', function (ev) {
        var c = ev.target.closest('[data-conf]');
        var st = ev.target.closest('[data-est]');
        if (c) {
          C.api('acuerdos.actualizar', { id: c.getAttribute('data-conf'), confirmar: true }).then(pintar).catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
        } else if (st) {
          C.api('acuerdos.actualizar', { id: st.getAttribute('data-est'), estado: st.getAttribute('data-val') }).then(pintar).catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
        }
      });
    }
  };

  // =========================================================
  //  REUNIÓN SEMANAL
  // =========================================================
  var CAMPOS_REUNION = [
    ['positivo', 'Algo positivo de la semana'],
    ['agradezco', 'Algo que agradezco de ti'],
    ['costo', 'Algo que me costó'],
    ['necesito', 'Algo que necesito'],
    ['mejorar', 'Algo que podemos mejorar'],
    ['meta', 'Una meta pequeña'],
    ['momento', 'Un momento que queremos compartir']
  ];

  V.reunion = {
    html: function () { return pantalla('Reunión semanal', 'convivencia'); },
    montar: function (nodo) {
      var caja = nodo.querySelector('#contenido');
      var html = '<div class="card"><h2>15 minutos, una vez por semana</h2>' +
        '<p class="sub mt-6">Cada uno responde por su lado y después leen lo del otro. Sin apuro.</p></div>' +
        '<div class="card"><h2>Lo mío</h2>';
      for (var i = 0; i < CAMPOS_REUNION.length; i++) {
        html += campo('r-' + CAMPOS_REUNION[i][0], (i + 1) + '. ' + CAMPOS_REUNION[i][1], '', true);
      }
      html += '<p class="tiny error oculto" id="r-error"></p><button class="btn mt-12" type="button" id="r-guardar">Guardar mi parte</button></div>' +
        '<div class="card"><h2>Lo de la otra persona</h2><div id="r-otro" class="mt-10"><p class="sub">Todavía no.</p></div></div>';
      caja.innerHTML = html;

      function pintar(r) {
        if (r.mio) {
          for (var i = 0; i < CAMPOS_REUNION.length; i++) {
            var el = caja.querySelector('#r-' + CAMPOS_REUNION[i][0]);
            if (el && !el.value) el.value = r.mio[CAMPOS_REUNION[i][0]] || '';
          }
        }
        var z = caja.querySelector('#r-otro');
        if (!r.suyo) { z.innerHTML = '<p class="sub">' + esc(r.otro_nombre) + ' todavía no escribió su parte de esta semana.</p>'; return; }
        var h = '';
        for (var j = 0; j < CAMPOS_REUNION.length; j++) {
          var v = r.suyo[CAMPOS_REUNION[j][0]];
          if (v) h += '<p class="mt-10"><b>' + esc(CAMPOS_REUNION[j][1]) + '</b><br>' + esc(v) + '</p>';
        }
        z.innerHTML = h || '<p class="sub">Escribió poco esta semana.</p>';
      }
      C.api('reunion.estado').then(pintar).catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });

      caja.querySelector('#r-guardar').addEventListener('click', function () {
        var btn = this;
        var datos = {};
        for (var i = 0; i < CAMPOS_REUNION.length; i++) datos[CAMPOS_REUNION[i][0]] = caja.querySelector('#r-' + CAMPOS_REUNION[i][0]).value;
        btn.disabled = true; btn.textContent = 'Guardando…';
        C.api('reunion.guardar', datos).then(function (r) {
          btn.disabled = false; btn.textContent = 'Guardar mi parte';
          C.brindis('Guardado.');
          pintar(r);
        }).catch(function (e) {
          btn.disabled = false; btn.textContent = 'Guardar mi parte';
          aviso(caja, 'r-error', C.mensajeDe(e));
        });
      });
    }
  };

  // =========================================================
  //  CITAS Y CONEXIÓN
  // =========================================================
  V.citas = {
    html: function () { return pantalla('Citas y conexión', 'convivencia'); },
    montar: function (nodo) {
      var caja = nodo.querySelector('#contenido');
      var html = '<div class="card"><h2>Una idea para estos días</h2>' +
        '<div class="fila-botones mt-10" id="c-chips">';
      for (var i = 0; i < CATS_CITA.length; i++) {
        html += '<button class="chip-btn' + (i === 0 ? ' on' : '') + '" type="button" data-cat="' + CATS_CITA[i][0] + '">' + esc(CATS_CITA[i][1]) + '</button>';
      }
      html += '</div><p class="idea mt-14" id="c-idea">…</p>' +
        '<div class="fila-botones mt-12"><button class="btn ghost chico" type="button" id="c-otra">Otra idea</button>' +
        '<button class="btn chico" type="button" id="c-guardar">Guardarla</button></div></div>' +
        '<div class="card"><h2>Las que guardaron</h2><div id="c-lista" class="mt-10"></div></div>';
      caja.innerHTML = html;
      var cat = CATS_CITA[0][0];

      function sugerir() {
        C.api('citas.sugerir', { categoria: cat }).then(function (r) {
          caja.querySelector('#c-idea').textContent = r.idea;
        }).catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
      }
      sugerir();

      function pintar(r) {
        var lista = caja.querySelector('#c-lista');
        if (!r.items.length) { lista.innerHTML = '<p class="sub">Todavía no hay ninguna guardada.</p>'; return; }
        var h = '';
        for (var i = 0; i < r.items.length; i++) {
          var x = r.items[i];
          h += '<div class="mini-card"><div class="fila"><b>' + esc(x.titulo) + '</b>' +
            (x.hecha ? '<span class="pill ok">Hecha</span>' : '') + '</div>' +
            '<div class="fila-botones mt-10">' +
            '<button class="btn ghost chico" type="button" data-hecha="' + x.id + '">' + (x.hecha ? 'Desmarcar' : 'Ya la hicimos') + '</button>' +
            '<button class="btn ghost chico" type="button" data-borrar="' + x.id + '">Quitar</button></div></div>';
        }
        lista.innerHTML = h;
      }
      C.api('citas.listar').then(pintar).catch(function () { });

      caja.querySelector('#c-chips').addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-cat]');
        if (!b) return;
        var todos = caja.querySelectorAll('#c-chips .chip-btn');
        for (var i = 0; i < todos.length; i++) todos[i].classList.remove('on');
        b.classList.add('on');
        cat = b.getAttribute('data-cat');
        sugerir();
      });
      caja.querySelector('#c-otra').addEventListener('click', sugerir);
      caja.querySelector('#c-guardar').addEventListener('click', function () {
        var idea = caja.querySelector('#c-idea').textContent;
        C.api('citas.guardar', { titulo: idea, categoria: cat }).then(function (r) {
          C.brindis('Guardada.'); pintar(r);
        }).catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
      });
      caja.querySelector('#c-lista').addEventListener('click', function (ev) {
        var h = ev.target.closest('[data-hecha]');
        var b = ev.target.closest('[data-borrar]');
        if (h) C.api('citas.marcar', { id: h.getAttribute('data-hecha') }).then(pintar).catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
        if (b) C.api('citas.borrar', { id: b.getAttribute('data-borrar') }).then(pintar).catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
      });
    }
  };

  // =========================================================
  //  METAS Y SUEÑOS
  // =========================================================
  V.metas = {
    html: function () { return pantalla('Metas y sueños', 'convivencia'); },
    montar: function (nodo) {
      var caja = nodo.querySelector('#contenido');
      caja.innerHTML =
        '<div class="card"><h2>Un sueño para el tablero</h2>' +
        campo('m-titulo', '¿Qué quieren hacer?', 'Ej: un viaje a la playa en verano') +
        select('m-cat', CATS_META, 'Categoría') +
        campo('m-nota', '¿Cómo se imaginan eso?', '', true) +
        '<p class="tiny error oculto" id="m-error"></p>' +
        '<button class="btn mt-12" type="button" id="m-crear">Ponerlo en el tablero</button></div>' +
        '<div class="card"><h2>El tablero</h2><div id="m-lista" class="mt-10"></div></div>';

      function pintar(r) {
        var lista = caja.querySelector('#m-lista');
        if (!r.items.length) { lista.innerHTML = '<p class="sub">El tablero está en blanco. Sueñen algo.</p>'; return; }
        var h = '';
        for (var i = 0; i < r.items.length; i++) {
          var x = r.items[i];
          h += '<div class="mini-card"><div class="fila"><b>' + esc(x.titulo) + '</b>' +
            '<span class="pill' + (x.estado === 'logrado' ? ' ok' : '') + '">' + (x.estado === 'logrado' ? 'Logrado' : x.progreso + '%') + '</span></div>' +
            '<p class="tiny mt-6">' + esc(nombre(CATS_META, x.categoria)) + '</p>' +
            (x.nota ? '<p class="sub mt-6">' + esc(x.nota) + '</p>' : '') +
            '<div class="barra-progreso mt-10"><span style="width:' + Math.max(2, x.progreso) + '%"></span></div>' +
            (x.estado === 'logrado' ? '' : '<button class="btn ghost chico mt-10" type="button" data-av="' + x.id + '">DimOS un paso</button>') +
            '</div>';
        }
        lista.innerHTML = h;
      }
      C.api('metas.listar').then(pintar).catch(function () { });

      caja.querySelector('#m-crear').addEventListener('click', function () {
        var btn = this;
        var titulo = caja.querySelector('#m-titulo').value.trim();
        if (!titulo) { aviso(caja, 'm-error', 'Escribe tu sueño o meta.'); return; }
        btn.disabled = true; btn.textContent = 'Guardando…';
        C.api('metas.crear', { titulo: titulo, categoria: caja.querySelector('#m-cat').value, nota: caja.querySelector('#m-nota').value })
          .then(function (r) {
            btn.disabled = false; btn.textContent = 'Ponerlo en el tablero';
            caja.querySelector('#m-titulo').value = ''; caja.querySelector('#m-nota').value = '';
            pintar(r);
          }).catch(function (e) {
            btn.disabled = false; btn.textContent = 'Ponerlo en el tablero';
            aviso(caja, 'm-error', C.mensajeDe(e));
          });
      });
      caja.querySelector('#m-lista').addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-av]');
        if (b) C.api('metas.avanzar', { id: b.getAttribute('data-av') }).then(pintar).catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
      });
    }
  };

  // =========================================================
  //  ÁLBUM DE RECUERDOS
  // =========================================================
  V.recuerdos = {
    html: function () { return pantalla('Álbum de recuerdos', 'convivencia'); },
    montar: function (nodo) {
      var caja = nodo.querySelector('#contenido');
      caja.innerHTML =
        '<div class="card"><h2>Guardar un recuerdo</h2>' +
        campo('re-titulo', 'Título', 'Ej: la tarde en la playa') +
        campo('re-fecha', 'Fecha (AAAA-MM-DD)', '2026-12-24') +
        campo('re-texto', 'Lo que quieres recordar', '', true) +
        campo('re-foto', 'Enlace de una foto (opcional)', 'https://…') +
        '<p class="tiny error oculto" id="re-error"></p>' +
        '<button class="btn mt-12" type="button" id="re-guardar">Guardarlo</button></div>' +
        '<div class="card"><h2>El álbum</h2><div id="re-lista" class="mt-10"></div></div>';

      function pintar(r) {
        var lista = caja.querySelector('#re-lista');
        if (!r.items.length) { lista.innerHTML = '<p class="sub">Todavía no hay recuerdos guardados.</p>'; return; }
        var h = '';
        for (var i = 0; i < r.items.length; i++) {
          var x = r.items[i];
          h += '<div class="mini-card"><div class="fila"><b>' + esc(x.titulo) + '</b><span class="tiny">' + esc(x.fecha || '') + '</span></div>' +
            (x.foto ? '<img class="foto-recuerdo mt-10" src="' + esc(x.foto) + '" alt="' + esc(x.titulo) + '">' : '') +
            (x.texto ? '<p class="sub mt-6">' + esc(x.texto) + '</p>' : '') +
            '<p class="tiny mt-6">' + esc(x.autor) + '</p>' +
            '<button class="btn ghost chico mt-10" type="button" data-borrar="' + x.id + '">Quitar</button></div>';
        }
        lista.innerHTML = h;
      }
      C.api('recuerdos.listar').then(pintar).catch(function () { });

      caja.querySelector('#re-guardar').addEventListener('click', function () {
        var btn = this;
        var titulo = caja.querySelector('#re-titulo').value.trim();
        if (!titulo) { aviso(caja, 're-error', 'Ponle un título al recuerdo.'); return; }
        btn.disabled = true; btn.textContent = 'Guardando…';
        C.api('recuerdos.agregar', {
          titulo: titulo, fecha: caja.querySelector('#re-fecha').value,
          texto: caja.querySelector('#re-texto').value, foto: caja.querySelector('#re-foto').value
        }).then(function (r) {
          btn.disabled = false; btn.textContent = 'Guardarlo';
          caja.querySelector('#re-titulo').value = ''; caja.querySelector('#re-texto').value = ''; caja.querySelector('#re-foto').value = '';
          pintar(r);
        }).catch(function (e) {
          btn.disabled = false; btn.textContent = 'Guardarlo';
          aviso(caja, 're-error', C.mensajeDe(e));
        });
      });
      caja.querySelector('#re-lista').addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-borrar]');
        if (b) C.api('recuerdos.borrar', { id: b.getAttribute('data-borrar') }).then(pintar).catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
      });
    }
  };

  // =========================================================
  //  CALENDARIO
  // =========================================================
  V.calendario = {
    html: function () { return pantalla('Calendario', 'convivencia'); },
    montar: function (nodo) {
      var caja = nodo.querySelector('#contenido');
      caja.innerHTML =
        '<div class="card"><h2>Una fecha para no olvidar</h2>' +
        campo('ca-titulo', '¿Qué es?', 'Ej: nuestro aniversario') +
        '<label class="campo"><span>Fecha</span><input id="ca-fecha" type="date"></label>' +
        select('ca-tipo', TIPOS_FECHA, 'Tipo') +
        campo('ca-nota', 'Nota (opcional)', '', false) +
        '<p class="tiny error oculto" id="ca-error"></p>' +
        '<button class="btn mt-12" type="button" id="ca-guardar">Agregarla</button></div>' +
        '<div class="card"><h2>Lo que viene</h2><div id="ca-lista" class="mt-10"></div></div>';

      function pintar(r) {
        var lista = caja.querySelector('#ca-lista');
        if (!r.items.length) { lista.innerHTML = '<p class="sub">Todavía no hay fechas guardadas.</p>'; return; }
        var h = '';
        for (var i = 0; i < r.items.length; i++) {
          var x = r.items[i];
          var cuando = x.dias === 0 ? 'Hoy' : (x.dias > 0 ? 'En ' + x.dias + ' día' + (x.dias === 1 ? '' : 's') : '');
          h += '<div class="mini-card"><div class="fila"><b>' + esc(x.titulo) + '</b><span class="pill' + (x.dias === 0 ? ' ok' : '') + '">' + esc(cuando) + '</span></div>' +
            '<p class="tiny mt-6">' + esc(x.fecha) + ' · ' + esc(nombre(TIPOS_FECHA, x.tipo)) + '</p>' +
            (x.nota ? '<p class="sub mt-6">' + esc(x.nota) + '</p>' : '') +
            '<button class="btn ghost chico mt-10" type="button" data-borrar="' + x.id + '">Quitar</button></div>';
        }
        lista.innerHTML = h;
      }
      C.api('calendario.listar').then(pintar).catch(function () { });

      caja.querySelector('#ca-guardar').addEventListener('click', function () {
        var btn = this;
        var titulo = caja.querySelector('#ca-titulo').value.trim();
        var fecha = caja.querySelector('#ca-fecha').value;
        if (!titulo || !fecha) { aviso(caja, 'ca-error', 'Ponle título y fecha.'); return; }
        btn.disabled = true; btn.textContent = 'Guardando…';
        C.api('calendario.agregar', { titulo: titulo, fecha: fecha, tipo: caja.querySelector('#ca-tipo').value, nota: caja.querySelector('#ca-nota').value })
          .then(function (r) {
            btn.disabled = false; btn.textContent = 'Agregarla';
            caja.querySelector('#ca-titulo').value = ''; caja.querySelector('#ca-nota').value = '';
            pintar(r);
          }).catch(function (e) {
            btn.disabled = false; btn.textContent = 'Agregarla';
            aviso(caja, 'ca-error', C.mensajeDe(e));
          });
      });
      caja.querySelector('#ca-lista').addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-borrar]');
        if (b) C.api('calendario.borrar', { id: b.getAttribute('data-borrar') }).then(pintar).catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
      });
    }
  };

  // =========================================================
  //  BIBLIOTECA DE HERRAMIENTAS
  // =========================================================
  var HERRAMIENTAS = [
    ['Escucha activa', 'Cuando el otro habla: no interrumpas, no aconsejes, no cuentes tu propia historia. Al final repite lo que entendiste con tus palabras y pregunta "¿era eso?".'],
    ['Comunicación no violenta', 'Cuatro pasos: observación sin juicio, sentimiento, necesidad y pedido concreto. "Cuando llego y no hay saludo, me siento solo, necesito sentir que me esperan, ¿me saludas cuando llegues?"'],
    ['Regulación emocional', 'Antes de responder: respira 4-4-6 seis veces, nombra cinco cosas que ves, cuatro que tocas y tres que oyes. La emoción baja y después se puede conversar.'],
    ['Resolución de conflictos', 'Un tema por conversación, sin traer cosas viejas. Cada uno habla dos minutos sin ser interrumpido. Busquen una solución que los dos puedan sostener esta semana.'],
    ['Reconocimiento afectivo', 'Una cosa concreta al día. No "eres linda", sino "me gustó cómo te reíste cuando se cayó el vaso". Lo concreto se siente verdadero.'],
    ['Límites saludables', 'Decir que no también es cuidar la relación. Un límite se dice en primera persona y sin culpar: "necesito la tarde del sábado para mí y después estoy disponible".']
  ];

  V.herramientas = {
    html: function () { return pantalla('Herramientas', 'convivencia'); },
    montar: function (nodo) {
      var caja = nodo.querySelector('#contenido');
      var html = '<div class="card"><h2>Para cuando cuesta</h2><p class="sub mt-6">Seis herramientas simples. Léanlas cuando estén tranquilos, no en medio de la pelea.</p></div>';
      for (var i = 0; i < HERRAMIENTAS.length; i++) {
        html += '<div class="card"><h2>' + esc(HERRAMIENTAS[i][0]) + '</h2><p class="sub mt-6">' + esc(HERRAMIENTAS[i][1]) + '</p></div>';
      }
      caja.innerHTML = html;
    }
  };
})();

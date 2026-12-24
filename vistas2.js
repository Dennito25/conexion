/* CONEXIÓN · Fase 2: inicio del día, estados emocionales y preguntas */
(function () {
  'use strict';

  var VISTAS = window.CONEXION_VISTAS = window.CONEXION_VISTAS || {};
  var C = window.CONEXION;

  var DIA = null;          // último paquete que mandó el servidor
  var pidiendo = null;     // petición en curso (para no pedir dos veces)

  var ANIMOS = [
    ['feliz', '😀', 'Feliz'], ['enamorado', '🥰', 'Enamorado'], ['tranquilo', '😌', 'Tranquilo'],
    ['bien', '🙂', 'Bien'], ['normal', '😐', 'Normal'], ['triste', '😔', 'Triste'],
    ['preocupado', '😟', 'Preocupado'], ['frustrado', '😤', 'Frustrado'], ['enojado', '😡', 'Enojado'],
    ['cansado', '😴', 'Cansado']
  ];

  var MENSAJES = [
    'No se trata de tener siempre la razón. Se trata de aprender a entendernos.',
    'Hoy basta con una pregunta honesta.',
    'Lo pequeño también cuenta: un mensaje, un té, una mirada.',
    'Escuchar también es querer.',
    'No hace falta tener las palabras perfectas.',
    'Un día a la vez, juntos.',
    'A veces el cariño se dice con preguntas.',
    'Estar es más que estar cerca.',
    'Nadie adivina lo que no se dice.',
    'Lo que se cuida, crece.'
  ];

  function emojiDe(id) {
    for (var i = 0; i < ANIMOS.length; i++) if (ANIMOS[i][0] === id) return ANIMOS[i][1];
    return '🙂';
  }
  function nombreDe(id) {
    for (var i = 0; i < ANIMOS.length; i++) if (ANIMOS[i][0] === id) return ANIMOS[i][2];
    return '';
  }
  function puntos(n) {
    var s = '<span class="puntos-int">';
    for (var i = 1; i <= 5; i++) s += '<i class="' + (i <= n ? 'on' : '') + '"></i>';
    return s + '</span>';
  }
  function saludo() {
    var h = new Date().getHours();
    if (h < 6) return 'Buenas noches';
    if (h < 12) return 'Buenos días';
    if (h < 20) return 'Buenas tardes';
    return 'Buenas noches';
  }
  function mensajeDelDia(fecha) {
    var s = String(fecha || ''), h = 3;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973;
    return MENSAJES[h % MENSAJES.length];
  }
  function otroNombre(d, E) {
    if (d && d.animo && d.animo.otro_nombre) return d.animo.otro_nombre;
    var ms = (d && d.pareja && d.pareja.miembros) || [];
    for (var i = 0; i < ms.length; i++) if (!ms[i].soy_yo) return ms[i].nombre;
    return 'tu pareja';
  }
  function avatarOtro(d) {
    var ms = (d && d.pareja && d.pareja.miembros) || [];
    for (var i = 0; i < ms.length; i++) if (!ms[i].soy_yo) return ms[i].avatar || 'mabel';
    return 'mabel';
  }

  function cargar(forzar) {
    if (DIA && !forzar) return Promise.resolve(DIA);
    if (pidiendo) return pidiendo;
    pidiendo = C.api('hoy').then(function (r) {
      DIA = r;
      pidiendo = null;
      return r;
    }).catch(function (e) {
      pidiendo = null;
      throw e;
    });
    return pidiendo;
  }

  function pantallaError(nodo, e) {
    var caja = nodo.querySelector('#contenido');
    if (!caja) return;
    var sinPareja = e && e.error === 'SIN_PAREJA';
    caja.innerHTML = '<div class="card centro"><h2>' + (sinPareja ? 'Falta un paso' : 'No pudimos abrir el día') + '</h2>' +
      '<p class="sub mt-6">' + C.esc(C.mensajeDe(e)) + '</p>' +
      '<button class="btn full mt-18" type="button" data-ir="' + (sinPareja ? 'vincular' : 'hoy') + '">' +
      (sinPareja ? 'Unir las cuentas' : 'Reintentar') + '</button></div>';
  }

  function aplicar(nodo, nombre, r) {
    DIA = r;
    C.pintar(nombre);
  }

  // =========================================================
  //  HOY · nuestro día
  // =========================================================
  VISTAS.hoy = {
    html: function (E) {
      var yo = E.perfil ? E.perfil.nombre : '';
      return '<div class="pantalla" style="padding-top:6px">' +
        '<div class="saludo saludo-kawaii">' +
        '<div class="saludo-foto"><img src="assets/pareja-cuadrada.jpg?v=1" alt="Nosotros dos"></div>' +
        '<div class="saludo-texto">' +
        '<div class="tiny">CONEXIÓN</div>' +
        '<h1>' + C.esc(saludo()) + (yo ? ', ' + C.esc(yo.split(' ')[0]) : '') + '</h1>' +
        '<div class="saludo-frase">Aquí están los dos, en su pequeño mundo ♥</div>' +
        '</div>' +
        '</div>' +
        '<div id="contenido">' + C.bloqueCargando('Abriendo el día de ustedes…') + '</div>' +
        '</div>' + C.nav('hoy');
    },
    montar: function (nodo, E) {
      cargar().then(function (d) {
        var caja = nodo.querySelector('#contenido');
        if (!caja) return;
        var otro = otroNombre(d, E);
        var mio = d.animo && d.animo.mio;
        var suyo = d.animo && d.animo.otro;
        var q = d.pregunta || {};
        var fecha = C.fechaCorta(d.fecha + 'T12:00:00');

        var html = '<div class="mensaje-dia">' + C.esc(mensajeDelDia(d.fecha)) + '</div>';

        // --- cómo estoy ---
        if (mio) {
          html += '<div class="card">' +
            '<div class="tiny">Hoy te sientes</div>' +
            '<div class="animo-resumen mt-10"><span class="emoji">' + emojiDe(mio.animo) + '</span>' +
            '<div><div class="cual">' + C.esc(nombreDe(mio.animo)) + '</div>' + puntos(mio.intensidad) + '</div></div>' +
            (mio.nota ? '<p class="sub mt-10">' + C.esc(mio.nota) + '</p>' : '') +
            '<p class="tiny mt-10">' + (mio.compartido ? 'Lo compartiste con ' + C.esc(otro) + '.' : 'Quedó solo para ti.') + '</p>' +
            '<button class="btn ghost full mt-14" type="button" data-ir="animo">Cambiar cómo me siento</button>' +
            '</div>';
        } else {
          html += '<div class="card">' +
            '<div class="chip">¿Cómo te sientes hoy?</div>' +
            '<h2 class="mt-10">Un minuto para ti</h2>' +
            '<p class="sub mt-6">Elige cómo estás y, si quieres, cuéntale a ' + C.esc(otro) + ' o guárdalo para ti.</p>' +
            '<button class="btn full mt-18" type="button" data-ir="animo">Contar cómo me siento</button>' +
            '</div>';
        }

        // --- cómo está la otra persona ---
        if (suyo) {
          html += '<div class="card suave">' +
            '<div class="tiny">' + C.esc(otro) + ' hoy</div>' +
            '<div class="animo-resumen mt-10"><span class="emoji">' + emojiDe(suyo.animo) + '</span>' +
            '<div><div class="cual">' + C.esc(nombreDe(suyo.animo)) + '</div>' + puntos(suyo.intensidad) + '</div></div>' +
            (suyo.nota ? '<p class="sub mt-10">' + C.esc(suyo.nota) + '</p>' : '') +
            '</div>';
        }

        // --- pregunta del día ---
        var pill = q.revelada ? '<span class="estado-pill listo">Ya la respondieron los dos</span>'
          : (q.respondi ? '<span class="estado-pill espera">Esperando a ' + C.esc(otro) + '</span>'
            : (q.respondio ? '<span class="estado-pill espera">' + C.esc(otro) + ' ya respondió. Falta tú</span>'
              : '<span class="estado-pill">Los dos responden por separado</span>'));
        html += '<div class="card">' +
          '<div class="etiqueta-nivel">Pregunta de hoy · ' + C.esc(q.categoria_nombre || '') + '</div>' +
          '<div class="pregunta-texto">' + C.esc(q.texto || '') + '</div>' +
          pill +
          '<button class="btn full mt-18" type="button" data-ir="pregunta">' +
          (q.revelada ? 'Ver las dos respuestas' : (q.respondi ? 'Ver mi respuesta' : 'Responder')) + '</button>' +
          '</div>';

        // --- hablar ---
        var com = d.comunicacion;
        if (com) {
          html += '<div class="card">' +
            '<h2>Hablar con ' + C.esc(otro) + '</h2>' +
            '<p class="sub mt-6">' +
            (com.sin_leer ? com.sin_leer + ' mensaje' + (com.sin_leer === 1 ? '' : 's') + ' sin leer.' : 'El chat está al día.') +
            (com.siento_pendiente ? ' Hay ' + com.siento_pendiente + ' cosa' + (com.siento_pendiente === 1 ? '' : 's') + ' que ' + C.esc(otro) + ' te quiere decir.' : '') +
            '</p>' +
            '<div class="fila-botones mt-14">' +
            '<button class="btn chico" type="button" data-ir="chat">Ir al chat</button>' +
            '<button class="btn ghost chico" type="button" data-ir="siento">Lo que siento</button>' +
            '</div>' +
            (com.pausa ? '<p class="tiny mt-10">Hay una pausa andando. <button class="chat-atajo" type="button" data-ir="pausa">Verla</button></p>' : '') +
            '</div>';
        }

        // --- banco ---
        html += '<div class="card">' +
          '<h2>Banco de preguntas</h2>' +
          '<p class="sub mt-6">150 preguntas para conversar cuando quieran, por tema y por profundidad.</p>' +
          '<button class="btn ghost full mt-14" type="button" data-ir="banco">Ver las preguntas</button>' +
          '</div>';

        html += '<div class="card">' +
          '<div class="chip azul">Lo que viene</div>' +
          '<p class="sub mt-10">Ya pueden hablar en el chat, decir lo que sienten y pedir una pausa cuando haga falta. ' +
          'El frasco de gratitud y los acuerdos llegan en las próximas fases.</p>' +
          '</div>';

        caja.innerHTML = html;
      }).catch(function (e) { pantallaError(nodo, e); });
    }
  };

  // =========================================================
  //  ANIMO
  // =========================================================
  VISTAS.animo = {
    html: function (E) {
      return '<div class="pantalla">' + C.barra('¿Cómo te sientes hoy?', 'hoy') +
        '<div id="contenido">' + C.bloqueCargando() + '</div></div>';
    },
    montar: function (nodo, E) {
      cargar().then(function (d) {
        var caja = nodo.querySelector('#contenido');
        if (!caja) return;
        var mio = (d.animo && d.animo.mio) || {};
        var elegido = mio.animo || '';
        var intensidad = mio.intensidad || 3;
        var compartido = mio.compartido === true;
        var otro = otroNombre(d, E);

        var grid = '<div class="mood-grid">';
        for (var i = 0; i < ANIMOS.length; i++) {
          var a = ANIMOS[i];
          grid += '<button class="mood' + (elegido === a[0] ? ' on' : '') + '" type="button" data-animo="' + a[0] + '">' +
            '<span class="emoji">' + a[1] + '</span><span class="nombre">' + a[2] + '</span></button>';
        }
        grid += '</div>';

        var ints = '<div class="int-botones">';
        for (var k = 1; k <= 5; k++) {
          ints += '<button type="button" class="' + (k === intensidad ? 'on' : '') + '" data-int="' + k + '">' + k + '</button>';
        }
        ints += '</div>';

        caja.innerHTML =
          '<div class="card">' +
          '<h2>Elige cómo estás</h2>' +
          '<p class="sub mt-6">No hay respuestas buenas ni malas.</p>' +
          grid +
          '</div>' +
          '<div class="card">' +
          '<h2>¿Con cuánta fuerza?</h2>' +
          '<p class="sub mt-6">1 es suave, 5 es mucho.</p>' +
          ints +
          '</div>' +
          '<div class="card">' +
          '<h2>¿Quieres contar por qué?</h2>' +
          '<p class="sub mt-6">Es opcional.</p>' +
          '<textarea id="nota-animo" maxlength="400" placeholder="Hoy me siento así porque…">' + C.esc(mio.nota || '') + '</textarea>' +
          '<div class="compartir">' +
          '<div><div class="t">Compartirlo con ' + C.esc(otro) + '</div>' +
          '<div class="d">Si lo dejas apagado, queda solo para ti.</div></div>' +
          '<button class="interruptor" id="interruptor-compartir" type="button" role="switch" aria-checked="' + (compartido ? 'true' : 'false') + '" aria-label="Compartir mi ánimo"></button>' +
          '</div>' +
          '<div class="aviso error oculto" id="err-animo" role="alert"></div>' +
          '<button class="btn full mt-18" id="btn-guardar-animo" type="button">Guardar cómo me siento</button>' +
          '</div>';

        caja.addEventListener('click', function (ev) {
          var m = ev.target.closest('[data-animo]');
          if (m) {
            elegido = m.getAttribute('data-animo');
            Array.prototype.forEach.call(caja.querySelectorAll('[data-animo]'), function (b) {
              b.classList.toggle('on', b.getAttribute('data-animo') === elegido);
            });
            return;
          }
          var t = ev.target.closest('[data-int]');
          if (t) {
            intensidad = Number(t.getAttribute('data-int'));
            Array.prototype.forEach.call(caja.querySelectorAll('[data-int]'), function (b) {
              b.classList.toggle('on', Number(b.getAttribute('data-int')) === intensidad);
            });
            return;
          }
          var sw = ev.target.closest('#interruptor-compartir');
          if (sw) {
            compartido = !compartido;
            sw.setAttribute('aria-checked', compartido ? 'true' : 'false');
            return;
          }
        });

        var btn = caja.querySelector('#btn-guardar-animo');
        btn.addEventListener('click', function () {
          var err = caja.querySelector('#err-animo');
          if (!elegido) {
            err.textContent = 'Elige primero cómo te sientes.';
            err.classList.remove('oculto');
            return;
          }
          err.classList.add('oculto');
          btn.disabled = true;
          btn.textContent = 'Guardando…';
          var nota = caja.querySelector('#nota-animo').value || '';
          C.api('animo.guardar', {
            animo: elegido, intensidad: intensidad, nota: nota, compartido: compartido
          }).then(function (r) {
            C.brindis('Guardado. Que tengas un lindo día.');
            aplicar(nodo, 'hoy', r);
          }).catch(function (e) {
            btn.disabled = false;
            btn.textContent = 'Guardar cómo me siento';
            err.textContent = C.mensajeDe(e);
            err.classList.remove('oculto');
          });
        });
      }).catch(function (e) { pantallaError(nodo, e); });
    }
  };

  // =========================================================
  //  PREGUNTA DEL DÍA
  // =========================================================
  VISTAS.pregunta = {
    html: function (E) {
      return '<div class="pantalla">' + C.barra('La pregunta de hoy', 'hoy') +
        '<div id="contenido">' + C.bloqueCargando() + '</div></div>';
    },
    montar: function (nodo, E) {
      cargar().then(function (d) {
        var caja = nodo.querySelector('#contenido');
        if (!caja) return;
        var q = d.pregunta || {};
        var otro = otroNombre(d, E);
        var html = '<div class="card">' +
          '<div class="etiqueta-nivel">' + C.esc(q.categoria_nombre || '') + ' · ' + C.esc(q.nivel || '') + '</div>' +
          '<div class="pregunta-texto">' + C.esc(q.texto || '') + '</div>' +
          '<p class="sub mt-10">Responden los dos por separado. La respuesta del otro se abre recién cuando los dos contestaron.</p>' +
          '</div>';

        if (!q.respondi) {
          html += '<div class="card">' +
            '<h2>Tu respuesta</h2>' +
            '<textarea id="mi-respuesta" maxlength="1500" placeholder="Escribe con tus palabras…">' + C.esc(q.mi_texto || '') + '</textarea>' +
            '<div class="aviso error oculto" id="err-pregunta" role="alert"></div>' +
            '<button class="btn full mt-14" id="btn-responder" type="button">Guardar mi respuesta</button>' +
            '<button class="btn ghost full mt-10" id="btn-saltar" type="button">Hoy no, prefiero otra pregunta</button>' +
            '<p class="tiny mt-10">Saltarla no tiene ninguna consecuencia: mañana llega otra.</p>' +
            '</div>';
        } else if (!q.revelada) {
          html += '<div class="card suave">' +
            '<div class="chip azul">Guardada</div>' +
            '<h2 class="mt-10">Ya respondiste</h2>' +
            '<p class="sub mt-6">Falta ' + C.esc(otro) + '. Cuando conteste, acá aparecen las dos respuestas.</p>' +
            '<div class="respuesta mia mt-14"><div class="quien">Tú</div><div class="dicho">' + C.esc(q.mi_texto) + '</div></div>' +
            '</div>';
        } else {
          html += '<div class="card">' +
            '<div class="chip menta">Se abrió para los dos</div>' +
            '<h2 class="mt-10">Lo que dijeron</h2>' +
            '<div class="revelacion">' +
            '<div class="respuesta mia"><div class="quien">Tú</div><div class="dicho">' + C.esc(q.mi_texto) + '</div></div>' +
            '<div class="respuesta suya"><div class="quien">' + C.esc(otro) + '</div><div class="dicho">' + C.esc(q.su_texto) + '</div></div>' +
            '</div></div>';

          // comentarios
          html += '<div class="card">' +
            '<h2>Comentarios</h2>' +
            '<p class="sub mt-6">Lo que quieran decirse de lo que leyeron.</p>';
          if (q.comentarios && q.comentarios.length) {
            html += '<div class="comentarios">';
            for (var i = 0; i < q.comentarios.length; i++) {
              var c = q.comentarios[i];
              html += '<div class="comentario' + (c.autor === 'yo' ? ' mio' : '') + '">' +
                '<div class="quien">' + C.esc(c.nombre) + '</div>' + C.esc(c.texto) + '</div>';
            }
            html += '</div>';
          }
          html += '<textarea id="nuevo-comentario" class="mt-14" maxlength="600" placeholder="Escríbele algo…"></textarea>' +
            '<button class="btn full mt-10" id="btn-comentar" type="button">Enviar comentario</button>' +
            '</div>';

          // reflexión compartida
          html += '<div class="card">' +
            '<h2>Reflexión de ustedes</h2>' +
            '<p class="sub mt-6">Una nota que queda guardada para los dos.</p>' +
            '<textarea id="reflexion" class="mt-14" maxlength="1500" placeholder="Lo que nos dejó esta conversación…">' + C.esc(q.reflexion || '') + '</textarea>' +
            '<button class="btn ghost full mt-10" id="btn-reflexion" type="button">Guardar reflexión</button>' +
            '</div>';

          // preguntas complementarias
          if (q.sugeridas && q.sugeridas.length) {
            html += '<div class="card">' +
              '<h2>Para seguir hablando</h2>' +
              '<p class="sub mt-6">Otras preguntas del mismo tema.</p>' +
              '<div class="sugeridas">';
            for (var j = 0; j < q.sugeridas.length; j++) {
              html += '<div class="sugerida">' + C.esc(q.sugeridas[j].texto) + '</div>';
            }
            html += '</div></div>';
          }
        }

        caja.innerHTML = html;

        var btnResponder = caja.querySelector('#btn-responder');
        if (btnResponder) btnResponder.addEventListener('click', function () {
          var err = caja.querySelector('#err-pregunta');
          var texto = caja.querySelector('#mi-respuesta').value || '';
          if (!texto.trim()) {
            err.textContent = 'Escribe tu respuesta antes de guardar.';
            err.classList.remove('oculto');
            return;
          }
          err.classList.add('oculto');
          btnResponder.disabled = true;
          btnResponder.textContent = 'Guardando…';
          C.api('pregunta.responder', { texto: texto }).then(function (r) {
            C.brindis(r.pregunta && r.pregunta.revelada ? 'Ya está: se abrieron las dos respuestas.' : 'Guardado. Falta la otra persona.');
            aplicar(nodo, 'pregunta', r);
          }).catch(function (e) {
            btnResponder.disabled = false;
            btnResponder.textContent = 'Guardar mi respuesta';
            err.textContent = C.mensajeDe(e);
            err.classList.remove('oculto');
          });
        });

        var btnSaltar = caja.querySelector('#btn-saltar');
        if (btnSaltar) btnSaltar.addEventListener('click', function () {
          btnSaltar.disabled = true;
          btnSaltar.textContent = 'Cambiando…';
          C.api('pregunta.saltar').then(function (r) {
            C.brindis('Listo, otra pregunta.');
            aplicar(nodo, 'pregunta', r);
          }).catch(function (e) {
            btnSaltar.disabled = false;
            btnSaltar.textContent = 'Hoy no, prefiero otra pregunta';
            C.brindis(C.mensajeDe(e), 'error');
          });
        });

        var btnComentar = caja.querySelector('#btn-comentar');
        if (btnComentar) btnComentar.addEventListener('click', function () {
          var texto = caja.querySelector('#nuevo-comentario').value || '';
          if (!texto.trim()) return;
          btnComentar.disabled = true;
          btnComentar.textContent = 'Enviando…';
          C.api('pregunta.comentar', { texto: texto }).then(function (r) {
            aplicar(nodo, 'pregunta', r);
          }).catch(function (e) {
            btnComentar.disabled = false;
            btnComentar.textContent = 'Enviar comentario';
            C.brindis(C.mensajeDe(e), 'error');
          });
        });

        var btnReflexion = caja.querySelector('#btn-reflexion');
        if (btnReflexion) btnReflexion.addEventListener('click', function () {
          var texto = caja.querySelector('#reflexion').value || '';
          btnReflexion.disabled = true;
          btnReflexion.textContent = 'Guardando…';
          C.api('pregunta.reflexion', { texto: texto }).then(function (r) {
            C.brindis('Reflexión guardada.');
            aplicar(nodo, 'pregunta', r);
          }).catch(function (e) {
            btnReflexion.disabled = false;
            btnReflexion.textContent = 'Guardar reflexión';
            C.brindis(C.mensajeDe(e), 'error');
          });
        });
      }).catch(function (e) { pantallaError(nodo, e); });
    }
  };

  // =========================================================
  //  BANCO DE PREGUNTAS
  // =========================================================
  VISTAS.banco = {
    html: function (E) {
      return '<div class="pantalla">' + C.barra('Banco de preguntas', 'hoy') +
        '<div id="contenido">' + C.bloqueCargando('Abriendo las preguntas…') + '</div></div>';
    },
    montar: function (nodo, E) {
      var caja = nodo.querySelector('#contenido');
      var todo = null, cat = '', nivel = '';

      function pinta() {
        var items = (todo.items || []).filter(function (q) {
          if (cat && q.categoria !== cat) return false;
          if (nivel && q.nivel !== nivel) return false;
          return true;
        });
        var filtros = '<div class="filtros">' +
          '<button class="chip-filtro' + (cat === '' ? ' on' : '') + '" type="button" data-cat="">Todas</button>';
        for (var i = 0; i < todo.categorias.length; i++) {
          var c = todo.categorias[i];
          filtros += '<button class="chip-filtro' + (cat === c.id ? ' on' : '') + '" type="button" data-cat="' + c.id + '">' +
            C.esc(c.nombre) + '</button>';
        }
        filtros += '</div>';
        var niveles = '<div class="filtros">' +
          '<button class="chip-filtro' + (nivel === '' ? ' on' : '') + '" type="button" data-nivel="">Todas las profundidades</button>' +
          '<button class="chip-filtro' + (nivel === 'suave' ? ' on' : '') + '" type="button" data-nivel="suave">Suave</button>' +
          '<button class="chip-filtro' + (nivel === 'intermedio' ? ' on' : '') + '" type="button" data-nivel="intermedio">Intermedio</button>' +
          '<button class="chip-filtro' + (nivel === 'profundo' ? ' on' : '') + '" type="button" data-nivel="profundo">Profundo</button>' +
          '</div>';

        var lista = '';
        for (var j = 0; j < items.length; j++) {
          lista += '<div class="banco-item">' + C.esc(items[j].texto) +
            '<div class="meta">' + C.esc(items[j].categoria_nombre) + ' · ' + C.esc(items[j].nivel) + '</div></div>';
        }
        if (!items.length) lista = '<p class="sub mt-14">No hay preguntas con ese filtro.</p>';

        caja.innerHTML = '<div class="card">' +
          '<p class="sub">' + items.length + ' pregunta' + (items.length === 1 ? '' : 's') +
          (cat || nivel ? ' con este filtro' : ' en total') + '. Sirven para conversar cuando quieran, no solo en la pregunta del día.</p>' +
          '</div>' + filtros + niveles + lista;
      }

      C.api('banco.listar').then(function (r) {
        todo = r;
        pinta();
        caja.addEventListener('click', function (ev) {
          var c1 = ev.target.closest('[data-cat]');
          if (c1) { cat = c1.getAttribute('data-cat'); pinta(); return; }
          var n1 = ev.target.closest('[data-nivel]');
          if (n1) { nivel = n1.getAttribute('data-nivel'); pinta(); }
        });
      }).catch(function (e) { pantallaError(nodo, e); });
    }
  };
})();

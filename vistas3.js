/* CONEXIÓN · Fase 3: chat, «Lo que siento» y pausa */
(function () {
  'use strict';

  var VISTAS = window.CONEXION_VISTAS = window.CONEXION_VISTAS || {};
  var C = window.CONEXION;
  var ST = window.CONEXION_STICKERS || {};

  var FRASES = [
    'Hay algo que me está dando vueltas y quiero contártelo con calma.',
    'No estoy enojado contigo, estoy cansado. Necesito que lo sepas.',
    'Me gustaría que habláramos de lo de ayer, cuando puedas.',
    'Siento que nos hemos hablado poco estos días y te extraño.',
    'Hay algo que me dolió y no supe decirlo en el momento.',
    'Quiero pedirte algo sin que suene a reclamo.',
    'Necesito un abrazo y no sé cómo pedirlo.',
    '¿Podemos hablar cinco minutos, sin pantallas?',
    'Me equivoqué en algo y quiero decírtelo.',
    'Te echo de menos, aunque estemos en la misma casa.'
  ];

  var EMOJIS = ['❤️', '😂', '😢', '😮', '👍', '🤗'];

  function stickerHtml(nombre) {
    var s = ST[nombre];
    if (!s) return '';
    return '<span class="sticker">' + s + '</span>';
  }

  function hora(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    var h = d.getHours(), m = d.getMinutes();
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }

  function ms(iso) { var t = new Date(iso).getTime(); return isNaN(t) ? 0 : t; }

  // =========================================================
  //  CHAT
  // =========================================================
  VISTAS.chat = {
    html: function (E) {
      return '<div class="pantalla chat-pantalla">' +
        '<div class="barra chat-barra"><div><div class="tiny">CONEXIÓN</div><h1>Chat</h1></div>' +
        '<button class="btn-pausa" type="button" data-ir="pausa" aria-label="Pedir una pausa">PAUSA</button></div>' +
        '<div id="chat-hilo" class="chat-hilo">' + C.bloqueCargando('Abriendo la conversación…') + '</div>' +
        '<div class="chat-escribiendo" id="chat-escribiendo"></div>' +
        '<div class="chat-paneles oculto" id="panel-stickers"></div>' +
        '<div class="chat-paneles oculto" id="panel-frases"></div>' +
        '<div class="chat-composer">' +
        '<div class="chat-cita oculto" id="chat-cita"><span id="chat-cita-texto"></span><button type="button" id="chat-cita-x" aria-label="Quitar">×</button></div>' +
        '<div class="chat-linea">' +
        '<button class="chat-boton" type="button" id="btn-stickers" aria-label="Stickers">☺</button>' +
        '<textarea id="chat-texto" rows="1" maxlength="1200" placeholder="Escríbele algo…"></textarea>' +
        '<button class="chat-enviar" type="button" id="btn-enviar" aria-label="Enviar">➤</button>' +
        '</div>' +
        '<div class="chat-atajos">' +
        '<button class="chat-atajo" type="button" id="btn-frases">No sé cómo decirlo</button>' +
        '</div>' +
        '</div>' +
        '</div>' + C.nav('chat');
    },
    montar: function (nodo, E) {
      var hilo = nodo.querySelector('#chat-hilo');
      // con el teclado abierto, el hilo se mantiene abajo y el campo siempre a la vista
      function alFondo() { try { hilo.scrollTop = hilo.scrollHeight; } catch (e) { } }
      var campoTexto = nodo.querySelector('#chat-texto');
      if (campoTexto) campoTexto.addEventListener('focus', function () { setTimeout(alFondo, 260); });
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', function () { setTimeout(alFondo, 120); });
      }
      var cajaTexto = nodo.querySelector('#chat-texto');
      var panelSt = nodo.querySelector('#panel-stickers');
      var panelFr = nodo.querySelector('#panel-frases');
      var cita = nodo.querySelector('#chat-cita');
      var citaTexto = nodo.querySelector('#chat-cita-texto');
      var avisoEscribiendo = nodo.querySelector('#chat-escribiendo');
      var ultimoMs = 0, responderA = '', ultimoEscribiendo = 0, ultimoLeido = '';
      var MI_AVATAR = (E && E.perfil && E.perfil.avatar === 'mabel') ? 'mabel' : 'denni';
      var OTRO_AVATAR = 'mabel';
      (function () {
        var ms = (E && E.pareja && E.pareja.miembros) || [];
        for (var i = 0; i < ms.length; i++) if (!ms[i].soy_yo) OTRO_AVATAR = (ms[i].avatar === 'mabel' ? 'mabel' : 'denni');
      })();

      function pintarStickers() {
        var html = '<div class="stickers-grid">';
        Object.keys(ST).forEach(function (k) {
          html += '<button class="sticker-op" type="button" data-sticker="' + k + '">' + ST[k] + '</button>';
        });
        panelSt.innerHTML = html + '</div>';
      }

      function pintarFrases() {
        var html = '<div class="frases-lista">';
        for (var i = 0; i < FRASES.length; i++) {
          html += '<button class="frase" type="button" data-frase="' + i + '">' + C.esc(FRASES[i]) + '</button>';
        }
        panelFr.innerHTML = html + '</div>';
      }

      function burbuja(m) {
        var mio = m.soy_yo;
        var quien = mio ? 'yo' : 'otro';
        var reac = '';
        if (m.reacciones && m.reacciones.length) {
          reac = '<div class="reacciones">';
          for (var i = 0; i < m.reacciones.length; i++) {
            reac += '<span class="reaccion' + (m.reacciones[i].soy_yo ? ' mia' : '') + '">' + C.esc(m.reacciones[i].emoji) + '</span>';
          }
          reac += '</div>';
        }
        var citaHtml = '';
        if (m.respuesta_a) {
          var orig = nodo.querySelector('[data-id="' + m.respuesta_a + '"] .cuerpo');
          citaHtml = '<div class="cita-mini">' + C.esc(orig ? orig.textContent.slice(0, 90) : 'mensaje anterior') + '</div>';
        }
        var cuerpo = m.tipo === 'sticker'
          ? '<div class="cuerpo sticker-solo">' + stickerHtml(m.sticker) + '</div>'
          : '<div class="cuerpo">' + C.esc(m.texto) + '</div>';
        var av = mio ? MI_AVATAR : OTRO_AVATAR;
        return '<div class="fila-chat ' + quien + '">' +
          '<span class="avatar-chat"><img src="assets/avatar-' + av + '.jpg?v=1" alt=""></span>' +
          '<div class="burbuja ' + quien + (m.urgente ? ' urgente' : '') + '" data-id="' + m.id + '">' +
          (m.urgente ? '<div class="urgente-tag">Urgente</div>' : '') +
          citaHtml + cuerpo +
          '<div class="pie">' + hora(m.creado) +
          (mio ? '<span class="visto">' + (ultimoLeido && ms(ultimoLeido) >= ms(m.creado) ? 'visto' : 'enviado') + '</span>' : '') +
          '</div>' + reac +
          '<div class="acciones-burbuja">' +
          '<button type="button" class="mini" data-reac="' + m.id + '" aria-label="Reaccionar">☺</button>' +
          '<button type="button" class="mini" data-responder="' + m.id + '" aria-label="Responder">↩</button>' +
          '</div>' +
          '<div class="emoji-fila oculto" data-emoji-para="' + m.id + '">' +
          EMOJIS.map(function (e) { return '<button type="button" class="emoji-op" data-emoji="' + e + '" data-msg="' + m.id + '">' + e + '</button>'; }).join('') +
          '</div>' +
          '</div></div>';
      }

      function agregar(mensajes, reemplazar) {
        if (!mensajes.length) return;
        var html = mensajes.map(burbuja).join('');
        if (reemplazar) hilo.innerHTML = html;
        else hilo.insertAdjacentHTML('beforeend', html);
        mensajes.forEach(function (m) { if (ms(m.creado) > ultimoMs) ultimoMs = ms(m.creado); });
        hilo.scrollTop = hilo.scrollHeight;
        marcarLeido();
      }

      function marcarLeido() {
        if (!ultimoMs) return;
        var iso = new Date(ultimoMs).toISOString();
        if (iso <= ultimoLeido) return;
        C.api('chat.leido', { ultimo: iso }).catch(function () { });
      }

      function cargar() {
        C.api('chat.historial').then(function (r) {
          ultimoLeido = r.ultimo_lectura_otro || '';
          if (r.pausa) {
            nodo.querySelector('.btn-pausa').textContent = 'EN PAUSA';
          }
          if (!r.mensajes.length) {
            hilo.innerHTML = '<div class="chat-vacio"><div class="card centro">' +
              '<div class="carita-chat">' + (ST.corazon || '') + '</div>' +
              '<h2>Todavía no se han escrito</h2>' +
              '<p class="sub mt-6">Un mensaje corto basta para empezar. Si no sabes cómo, toca «No sé cómo decirlo».</p>' +
              '</div></div>';
          } else {
            agregar(r.mensajes, true);
          }
          sondeo(r);
        }).catch(function (e) {
          hilo.innerHTML = '<div class="card centro"><h2>No pudimos abrir el chat</h2>' +
            '<p class="sub mt-6">' + C.esc(C.mensajeDe(e)) + '</p></div>';
        });
      }

      function sondeo(inicial) {
        if (E.sondeo) clearInterval(E.sondeo);
        E.sondeo = setInterval(function () {
          C.api('chat.nuevos', { desde: ultimoMs }).then(function (r) {
            if (r.mensajes && r.mensajes.length) {
              if (hilo.querySelector('.chat-vacio')) hilo.innerHTML = '';
              agregar(r.mensajes, false);
            }
            ultimoLeido = r.ultimo_lectura_otro || ultimoLeido;
            avisoEscribiendo.textContent = r.escribiendo_otro ? 'está escribiendo…' : '';
            if (r.pausa) nodo.querySelector('.btn-pausa').textContent = 'EN PAUSA';
          }).catch(function () { });
        }, 6000);
      }

      function enviar(tipo, extra) {
        var datos = { tipo: tipo };
        if (extra) { for (var k in extra) datos[k] = extra[k]; }
        if (tipo === 'texto') datos.texto = cajaTexto.value.trim();
        if (responderA) { datos.respuesta_a = responderA; }
        return C.api('chat.enviar', datos).then(function () {
          cajaTexto.value = '';
          cajaTexto.style.height = 'auto';
          quitarCita();
          return C.api('chat.nuevos', { desde: ultimoMs }).then(function (r) {
            if (hilo.querySelector('.chat-vacio')) hilo.innerHTML = '';
            agregar(r.mensajes || [], false);
          });
        });
      }

      function quitarCita() {
        responderA = '';
        cita.classList.add('oculto');
      }

      nodo.addEventListener('click', function (ev) {
        var st = ev.target.closest('[data-sticker]');
        if (st) { enviar('sticker', { sticker: st.getAttribute('data-sticker') }); panelSt.classList.add('oculto'); return; }
        var fr = ev.target.closest('[data-frase]');
        if (fr) {
          cajaTexto.value = FRASES[Number(fr.getAttribute('data-frase'))];
          panelFr.classList.add('oculto');
          cajaTexto.focus();
          return;
        }
        var reac = ev.target.closest('[data-reac]');
        if (reac) {
          var id = reac.getAttribute('data-reac');
          var fila = nodo.querySelector('[data-emoji-para="' + id + '"]');
          if (fila) fila.classList.toggle('oculto');
          return;
        }
        var em = ev.target.closest('[data-emoji]');
        if (em) {
          C.api('chat.reaccionar', { mensaje_id: em.getAttribute('data-msg'), emoji: em.getAttribute('data-emoji') })
            .then(function () { recargar(); }).catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
          return;
        }
        var resp = ev.target.closest('[data-responder]');
        if (resp) {
          var mid = resp.getAttribute('data-responder');
          var b = nodo.querySelector('[data-id="' + mid + '"] .cuerpo');
          responderA = mid;
          citaTexto.textContent = b ? b.textContent.slice(0, 80) : '';
          cita.classList.remove('oculto');
          cajaTexto.focus();
          return;
        }
        if (ev.target.closest('#btn-stickers')) { panelSt.classList.toggle('oculto'); panelFr.classList.add('oculto'); return; }
        if (ev.target.closest('#btn-frases')) { panelFr.classList.toggle('oculto'); panelSt.classList.add('oculto'); return; }
        if (ev.target.closest('#chat-cita-x')) { quitarCita(); return; }
        if (ev.target.closest('#btn-enviar')) {
          if (!cajaTexto.value.trim()) return;
          enviar('texto').catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
        }
      });

      function recargar() {
        C.api('chat.historial').then(function (r) {
          ultimoLeido = r.ultimo_lectura_otro || '';
          agregar(r.mensajes || [], true);
        }).catch(function () { });
      }

      cajaTexto.addEventListener('input', function () {
        cajaTexto.style.height = 'auto';
        cajaTexto.style.height = Math.min(120, cajaTexto.scrollHeight) + 'px';
        var ahora = Date.now();
        if (ahora - ultimoEscribiendo > 6000) {
          ultimoEscribiendo = ahora;
          C.api('chat.escribiendo').catch(function () { });
        }
      });
      cajaTexto.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' && !ev.shiftKey) {
          ev.preventDefault();
          if (cajaTexto.value.trim()) enviar('texto').catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
        }
      });

      pintarStickers();
      pintarFrases();
      cargar();
    }
  };

  // =========================================================
  //  LO QUE SIENTO
  // =========================================================
  VISTAS.siento = {
    html: function (E) {
      return '<div class="pantalla">' + C.barra('Lo que siento', 'hoy') +
        '<div id="contenido">' + C.bloqueCargando() + '</div></div>';
    },
    montar: function (nodo, E) {
      var caja = nodo.querySelector('#contenido');

      function pintar(r) {
        var html = '<div class="card">' +
          '<h2>Decirlo en cuatro pasos</h2>' +
          '<p class="sub mt-6">Sirve para cuando algo te dio vueltas y no supiste cómo decirlo. La otra persona primero repite lo que entendió.</p>' +
          '<div class="campo mt-14"><label>1. Cuando sucede…</label>' +
          '<textarea id="s-cuando" maxlength="400" placeholder="Cuando llegas y no me saludas…"></textarea></div>' +
          '<div class="campo"><label>2. Me siento…</label>' +
          '<textarea id="s-siento" maxlength="400" placeholder="…triste, o solo."></textarea></div>' +
          '<div class="campo"><label>3. Porque necesito…</label>' +
          '<textarea id="s-necesito" maxlength="400" placeholder="…sentir que lo que digo importa."></textarea></div>' +
          '<div class="campo"><label>4. Me gustaría pedirte…</label>' +
          '<textarea id="s-pido" maxlength="400" placeholder="…conversar unos minutos sin pantallas."></textarea></div>' +
          '<div class="aviso error oculto" id="s-error" role="alert"></div>' +
          '<button class="btn full mt-14" id="btn-s-enviar" type="button">Enviarlo</button>' +
          '</div>';

        html += '<div class="card"><h2>Lo que se han dicho</h2>';
        if (!r.items || !r.items.length) {
          html += '<p class="sub mt-6">Todavía no hay nada. Cuando quieras decir algo importante, empieza por acá.</p>';
        } else {
          for (var i = 0; i < r.items.length; i++) {
            var x = r.items[i];
            html += '<div class="siento-item' + (x.soy_yo ? ' mio' : '') + '">' +
              '<div class="quien">' + C.esc(x.nombre) + ' · ' + C.esc(hora(x.creado)) + '</div>' +
              '<div class="paso"><b>Cuando</b> ' + C.esc(x.cuando) + '</div>' +
              '<div class="paso"><b>Me siento</b> ' + C.esc(x.siento) + '</div>' +
              (x.necesito ? '<div class="paso"><b>Porque necesito</b> ' + C.esc(x.necesito) + '</div>' : '') +
              (x.pido ? '<div class="paso"><b>Me gustaría pedirte</b> ' + C.esc(x.pido) + '</div>' : '');
            if (x.respuesta) {
              html += '<div class="respuesta-siento"><div class="quien">Lo que entendió ' + C.esc(x.nombre === 'Tú' ? 'la otra persona' : x.nombre) + '</div>' +
                C.esc(x.respuesta) + '</div>';
            }
            if (x.perspectiva) {
              html += '<div class="respuesta-siento suya"><div class="quien">Su perspectiva</div>' + C.esc(x.perspectiva) + '</div>';
            }
            if (x.senal === 'momento') html += '<div class="chip mt-10">Pidió un momento</div>';
            if (x.senal === 'seguir') html += '<div class="chip menta mt-10">Quiere seguir conversando</div>';
            if (!x.soy_yo && x.estado === 'enviado') {
              html += '<div class="responder-siento">' +
                '<p class="sub">Responde primero lo que entendiste, después tu mirada.</p>' +
                '<textarea class="r-respuesta" data-id="' + x.id + '" maxlength="600" placeholder="Lo que entendí es que te sientes… porque necesitas…"></textarea>' +
                '<textarea class="r-perspectiva" data-id="' + x.id + '" maxlength="600" placeholder="Mi mirada es…"></textarea>' +
                '<div class="fila-botones mt-10">' +
                '<button class="btn ghost chico" type="button" data-senal="momento" data-id="' + x.id + '">Necesito un momento</button>' +
                '<button class="btn menta chico" type="button" data-senal="seguir" data-id="' + x.id + '">Quiero seguir conversando</button>' +
                '</div>' +
                '<button class="btn full mt-10" type="button" data-guardar="' + x.id + '">Guardar mi respuesta</button>' +
                '</div>';
            }
            html += '</div>';
          }
        }
        html += '</div>';
        caja.innerHTML = html;

        var btn = caja.querySelector('#btn-s-enviar');
        btn.addEventListener('click', function () {
          var err = caja.querySelector('#s-error');
          var datos = {
            cuando: caja.querySelector('#s-cuando').value,
            siento: caja.querySelector('#s-siento').value,
            necesito: caja.querySelector('#s-necesito').value,
            pido: caja.querySelector('#s-pido').value
          };
          if (!datos.cuando.trim() || !datos.siento.trim()) {
            err.textContent = 'Cuéntame al menos cuándo pasa y cómo te sientes.';
            err.classList.remove('oculto');
            return;
          }
          btn.disabled = true; btn.textContent = 'Enviando…';
          C.api('siento.enviar', datos).then(function (rr) {
            C.brindis('Enviado. La otra persona lo va a leer con calma.');
            pintar(rr);
          }).catch(function (e) {
            btn.disabled = false; btn.textContent = 'Enviarlo';
            err.textContent = C.mensajeDe(e); err.classList.remove('oculto');
          });
        });

        caja.addEventListener('click', function (ev) {
          var g = ev.target.closest('[data-guardar]');
          if (g) {
            var id = g.getAttribute('data-guardar');
            var resp = caja.querySelector('.r-respuesta[data-id="' + id + '"]').value;
            var persp = caja.querySelector('.r-perspectiva[data-id="' + id + '"]').value;
            g.disabled = true; g.textContent = 'Guardando…';
            C.api('siento.responder', { id: id, respuesta: resp, perspectiva: persp }).then(function (rr) {
              C.brindis('Guardado.');
              pintar(rr);
            }).catch(function (e) { g.disabled = false; g.textContent = 'Guardar mi respuesta'; C.brindis(C.mensajeDe(e), 'error'); });
            return;
          }
          var s = ev.target.closest('[data-senal]');
          if (s) {
            var id2 = s.getAttribute('data-id');
            var resp2 = caja.querySelector('.r-respuesta[data-id="' + id2 + '"]').value;
            C.api('siento.responder', { id: id2, respuesta: resp2, senal: s.getAttribute('data-senal') }).then(function (rr) {
              C.brindis(s.getAttribute('data-senal') === 'momento' ? 'Listo, le avisamos que necesitas un momento.' : 'Listo, le avisamos que quieres seguir conversando.');
              pintar(rr);
            }).catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
          }
        });
      }

      C.api('siento.listar').then(pintar).catch(function (e) {
        caja.innerHTML = '<div class="card centro"><h2>No pudimos abrirlo</h2><p class="sub mt-6">' + C.esc(C.mensajeDe(e)) + '</p></div>';
      });
    }
  };

  // =========================================================
  //  PAUSA
  // =========================================================
  VISTAS.pausa = {
    html: function (E) {
      return '<div class="pantalla">' + C.barra('Pausa', 'hoy') +
        '<div id="contenido">' + C.bloqueCargando() + '</div></div>';
    },
    montar: function (nodo, E) {
      var caja = nodo.querySelector('#contenido');
      var reloj = null;

      function limpiar() { if (reloj) { clearInterval(reloj); reloj = null; } }

      function pintarSinPausa() {
        limpiar();
        caja.innerHTML = '<div class="card centro">' +
          '<div class="pausa-arte">' + (ST.nube || '') + '</div>' +
          '<h2>Pedir una pausa</h2>' +
          '<p class="sub mt-6">No es un castigo ni un portazo. Es decir: «estoy muy cargado, dame un rato y vuelvo».</p>' +
          '<button class="btn full mt-18" id="btn-pausa-si" type="button">Necesito una pausa de 20 minutos</button>' +
          '<p class="tiny mt-10">Los dos ven la pausa. Igual pueden mandarse mensajes importantes.</p>' +
          '</div>' +
          '<div class="card"><h2>Mientras dura</h2>' +
          '<p class="sub mt-6">Respirar, sentir los pies en el piso, escribir lo que pasa sin mandarlo. Nada de resolver la pelea ahora.</p></div>';
        caja.querySelector('#btn-pausa-si').addEventListener('click', function () {
          var b = caja.querySelector('#btn-pausa-si');
          b.disabled = true; b.textContent = 'Empezando…';
          C.api('pausa.iniciar').then(function (r) { C.brindis('Pausa de 20 minutos.'); pintar(r.pausa); })
            .catch(function (e) { b.disabled = false; b.textContent = 'Necesito una pausa de 20 minutos'; C.brindis(C.mensajeDe(e), 'error'); });
        });
      }

      function pintarPausa(p) {
        limpiar();
        var quien = p.iniciada_por_mi ? 'La pediste tú' : 'La pidió la otra persona';
        caja.innerHTML = '<div class="card centro pausa-card">' +
          '<div class="pausa-arte">' + (ST.luna || '') + '</div>' +
          '<h2>' + C.esc(quien) + '</h2>' +
          '<p class="sub mt-6">Una pausa no es un castigo. Es cuidar la conversación.</p>' +
          '<div class="reloj" id="reloj-pausa">--:--</div>' +
          '<div class="respiracion"><span></span></div>' +
          '<p class="tiny mt-10">Respira con el círculo: entra 4, sostén 4, sale 6.</p>' +
          '</div>' +
          '<div class="card"><h2>Para bajar las revoluciones</h2>' +
          '<ol class="lista-pasos mt-6">' +
          '<li>Respira 4-4-6 unas seis veces, con el círculo.</li>' +
          '<li>Nombra cinco cosas que ves, cuatro que tocas, tres que oyes.</li>' +
          '<li>Escribe lo que sientes sin mandarlo, solo para ti.</li>' +
          '<li>Pregúntate: ¿qué necesito de verdad ahora?</li>' +
          '</ol></div>' +
          '<div class="card"><h2>Mensaje urgente</h2>' +
          '<p class="sub mt-6">Si es algo práctico o urgente, mándalo igual.</p>' +
          '<div class="chat-linea mt-10"><textarea id="pausa-texto" rows="1" maxlength="400" placeholder="Ej: llegué bien / se cortó la luz"></textarea>' +
          '<button class="chat-enviar" id="btn-pausa-enviar" type="button" aria-label="Enviar">➤</button></div></div>' +
          '<div class="card" id="caja-final"></div>' +
          '<div class="fila-botones mt-10"><button class="btn ghost chico" id="btn-extender" type="button">Extender 10 minutos</button>' +
          '<button class="btn ghost chico" id="btn-cerrar-pausa" type="button">Cerrar la pausa</button></div>';

        function tick() {
          var el = caja.querySelector('#reloj-pausa');
          if (!el) { limpiar(); return; }
          var falta = new Date(p.fin).getTime() - Date.now();
          if (falta <= 0) {
            el.textContent = '00:00';
            pintarFinal(p);
            limpiar();
            return;
          }
          var m = Math.floor(falta / 60000), s = Math.floor((falta % 60000) / 1000);
          el.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
        }
        tick();
        reloj = setInterval(tick, 1000);
        if (new Date(p.fin).getTime() <= Date.now()) pintarFinal(p);

        caja.querySelector('#btn-extender').addEventListener('click', function () {
          C.api('pausa.extender').then(function (r) { pintar(r.pausa); }).catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
        });
        caja.querySelector('#btn-cerrar-pausa').addEventListener('click', function () {
          C.confirmar('¿Cerrar la pausa?', 'Se termina la pausa para los dos.', 'Sí, cerrar', 'Seguir').then(function (si) {
            if (!si) return;
            C.api('pausa.terminar').then(function () { C.brindis('Pausa cerrada.'); C.ir('hoy'); })
              .catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
          });
        });
        caja.querySelector('#btn-pausa-enviar').addEventListener('click', function () {
          var t = caja.querySelector('#pausa-texto').value.trim();
          if (!t) return;
          C.api('chat.enviar', { tipo: 'texto', texto: t, urgente: true }).then(function () {
            C.brindis('Enviado como urgente.');
            caja.querySelector('#pausa-texto').value = '';
          }).catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
        });
      }

      function pintarFinal(p) {
        var cajaFinal = caja.querySelector('#caja-final');
        if (!cajaFinal) return;
        var html = '<h2>¿Estás listo para conversar?</h2>' +
          '<p class="sub mt-6">No hay apuro. Si todavía no, se puede seguir en pausa.</p>' +
          '<div class="fila-botones mt-14">' +
          '<button class="btn ' + (p.listo_mio ? '' : 'ghost') + ' chico" id="btn-listo-si" type="button">Sí, estoy listo</button>' +
          '<button class="btn ' + (p.listo_mio ? 'ghost' : '') + ' chico" id="btn-listo-no" type="button">Todavía no</button>' +
          '</div>' +
          '<p class="tiny mt-10">' + (p.listo_otro ? 'La otra persona ya está lista.' : 'La otra persona todavía no marca que esté lista.') + '</p>' +
          (p.listo_mio && p.listo_otro ? '<div class="chip menta mt-10">Los dos están listos: pueden hablar</div>' : '');
        cajaFinal.innerHTML = html;
        cajaFinal.querySelector('#btn-listo-si').addEventListener('click', function () {
          C.api('pausa.listo', { listo: true }).then(function (r) { pintar(r.pausa); }).catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
        });
        cajaFinal.querySelector('#btn-listo-no').addEventListener('click', function () {
          C.api('pausa.listo', { listo: false }).then(function (r) { pintar(r.pausa); }).catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
        });
      }

      function pintar(p) {
        if (!p) { pintarSinPausa(); return; }
        pintarPausa(p);
      }

      C.api('pausa.estado').then(function (r) { pintar(r.pausa); }).catch(function (e) {
        caja.innerHTML = '<div class="card centro"><h2>No pudimos abrir la pausa</h2><p class="sub mt-6">' + C.esc(C.mensajeDe(e)) + '</p></div>';
      });
    }
  };
})();

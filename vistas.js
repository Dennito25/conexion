/* CONEXIÓN · vistas de vinculación, espacio compartido y perfil */
(function () {
  'use strict';

  var VISTAS = window.CONEXION_VISTAS = window.CONEXION_VISTAS || {};
  var C = window.CONEXION;

  // iconos de las listas (SVG, no emoji: se ven igual en todos los teléfonos)
  var IC = {
    persona: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#C4618A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.5" r="3.4"/><path d="M5 19.5c1.3-3.3 3.9-4.9 7-4.9s5.7 1.6 7 4.9"/></svg>',
    separar: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#3C6EA5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h4"/><path d="M16 12h4"/><path d="M9.5 8.5 5.5 12l4 3.5"/><path d="M14.5 8.5l4 3.5-4 3.5"/></svg>',
    llave: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#3C6EA5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8.5" cy="15.5" r="3.5"/><path d="M11 13 19 5"/><path d="M16.5 4.5 19.5 7.5"/><path d="M14.5 6.5 17 9"/></svg>',
    bajar: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#3E8B70" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v10"/><path d="M8 10.5l4 4 4-4"/><path d="M5 19h14"/></svg>',
    salir: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#C4618A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 5H7a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h7"/><path d="M17 8.5 20.5 12 17 15.5"/><path d="M10 12h10"/></svg>'
  };


  function leerCodigo() {
    try { return JSON.parse(localStorage.getItem(C.CLAVE_CODIGO) || 'null'); } catch (e) { return null; }
  }
  function guardarCodigo(obj) {
    if (obj) localStorage.setItem(C.CLAVE_CODIGO, JSON.stringify(obj));
    else localStorage.removeItem(C.CLAVE_CODIGO);
  }

  function nombrePareja(pareja) {
    var otros = (pareja.miembros || []).filter(function (m) { return !m.soy_yo; });
    return otros.length ? otros[0].nombre : 'la otra persona';
  }

  // =========================================================
  //  VINCULAR
  // =========================================================
  VISTAS.vincular = {
    html: function (E) {
      var p = E.pareja || {};
      var pareja = p.pareja;
      var estado = pareja ? pareja.estado : null;
      var yo = E.perfil ? E.perfil.nombre : '';
      var cabecera = '<div class="barra"><h1>Unir las dos cuentas</h1></div>';

      if (estado === 'activa') {
        return cabecera + '<div class="card centro"><h2>Ya están unidos</h2>' +
          '<p class="sub mt-6">Entrando al espacio de ustedes…</p></div>';
      }

      if (estado === 'pendiente') {
        var otros = (p.miembros || []).filter(function (m) { return !m.soy_yo; });
        var otro = otros[0];
        var mio = (p.miembros || []).filter(function (m) { return m.soy_yo; })[0] || {};
        var entreYo = mio.rol === 'invitado';
        if (!p.yo_confirmado) {
          return cabecera +
            '<div class="card"><div class="chip azul">Último paso</div>' +
            '<h2 class="mt-10">' + (entreYo
              ? 'Tu cuenta quedó unida a la de ' + C.esc(otro ? otro.nombre : 'la otra persona')
              : C.esc(otro ? otro.nombre : 'Alguien') + ' entró con tu código') + '</h2>' +
            '<p class="sub mt-6">' + (entreYo
              ? 'Falta que los dos confirmen que son ustedes. Cuando lo hagan, el espacio queda abierto.'
              : 'Antes de abrir el espacio, confirma que es quien tú sabes. Los dos tienen que confirmar.') + '</p>' +
            '<div class="persona mt-14">' + C.carita(otro ? otro.avatar : 'mabel') +
            '<div class="datos"><div class="nombre">' + C.esc(otro ? otro.nombre : '') + '</div>' +
            '<div class="detalle">' + (entreYo ? 'se unió contigo' : 'se unió con tu código') + '</div></div></div>' +
            '<div class="aviso error oculto" id="err-conf" role="alert"></div>' +
            '<button class="btn full mt-18" type="button" id="btn-si-es">' + (entreYo
              ? 'Sí, somos nosotros'
              : 'Sí, es ' + C.esc(otro ? otro.nombre : 'quien yo sé')) + '</button>' +
            '<div class="mt-10"><button class="btn ghost full" type="button" id="btn-no-es">No, no es esa persona</button></div>' +
            '</div>';
        }
        return cabecera +
          '<div class="card centro"><div class="chip menta">Confirmado por ti</div>' +
          '<h2 class="mt-10">Falta que ' + C.esc(otro ? otro.nombre : 'la otra persona') + ' confirme</h2>' +
          '<p class="sub mt-6">Cuando los dos confirmen, el espacio queda abierto. Esta pantalla se actualiza sola.</p>' +
          '<div class="dupla mt-18">' + personaMini(E.perfil, 'Tú') +
          '<span class="corazon-medio">♥</span>' + personaMini(otro, 'esperando') + '</div>' +
          '<div class="aviso error oculto mt-14" id="err-conf" role="alert"></div>' +
          '<div class="mt-18"><button class="btn ghost chico" type="button" id="btn-cancelar">Cancelar esta vinculación</button></div>' +
          '</div>';
      }

      // sin pareja o esperando
      var cod = leerCodigo();
      var vigente = cod && cod.expira && new Date(cod.expira) > new Date();
      var bloqueCodigo = '';
      if (estado === 'esperando' && vigente) {
        var cifras = String(cod.codigo).split('').map(function (l) { return '<span>' + C.esc(l) + '</span>'; }).join('');
        bloqueCodigo =
          '<div class="card suave">' +
          '<div class="chip menta">Tu código</div>' +
          '<h2 class="mt-10">Dáselo a ' + (E.perfil && E.perfil.avatar === 'mabel' ? 'Denni' : 'Mabel') + '</h2>' +
          '<p class="sub mt-6">Que lo escriba en su teléfono, en «Ya tengo un código». Después confirman los dos.</p>' +
          '<div class="codigo-grande">' + cifras + '</div>' +
          '<div class="centro"><span class="tiny" id="vence">vence en ' + C.restante(cod.expira) + '</span></div>' +
          '<div class="fila-botones mt-14">' +
          '<button class="btn azul chico" type="button" id="btn-copiar">Copiar el código</button>' +
          '<button class="btn ghost chico" type="button" id="btn-otro">Generar otro</button></div>' +
          '<p class="tiny centro mt-10">Se puede usar una sola vez.</p>' +
          '</div>';
      } else {
        bloqueCodigo =
          '<div class="card suave">' +
          '<div class="chip">Para empezar</div>' +
          '<h2 class="mt-10">Crear un código</h2>' +
          '<p class="sub mt-6">Generas un código corto y se lo pasas a ' +
          (E.perfil && E.perfil.avatar === 'mabel' ? 'Denni' : 'Mabel') + '. Sirve 20 minutos y una sola vez.</p>' +
          '<button class="btn full mt-14" type="button" id="btn-crear">Crear mi código</button>' +
          '</div>';
      }

      return cabecera +
        '<div class="card"><div class="persona">' + C.carita(E.perfil && E.perfil.avatar) +
        '<div class="datos"><div class="nombre">' + C.esc(yo) + '</div>' +
        '<div class="detalle">tu cuenta está lista</div></div></div></div>' +
        bloqueCodigo +
        '<div class="card">' +
        '<div class="chip azul">O al revés</div>' +
        '<h2 class="mt-10">Ya tengo un código</h2>' +
        '<p class="sub mt-6">Si la otra persona creó el código, escríbelo aquí.</p>' +
        '<div class="entrada-codigo"><input id="codigo" maxlength="6" inputmode="text" autocapitalize="characters" ' +
        'autocomplete="off" spellcheck="false" placeholder="ABC123" aria-label="Código de 6 caracteres"></div>' +
        '<div class="aviso error oculto mt-14" id="err-codigo" role="alert"></div>' +
        '<button class="btn menta full mt-14" type="button" id="btn-unirme">Unirme con ese código</button>' +
        '</div>' +
        '<p class="tiny centro mt-14">Puedes salir y volver cuando quieras. Tu cuenta queda guardada.</p>';
    },

    montar: function (nodo, E) {
      var p = E.pareja || {};
      var estado = p.pareja ? p.pareja.estado : null;

      if (estado === 'activa') { setTimeout(function () { C.ir('espacio'); }, 700); return; }

      // sondeo: la otra persona puede estar entrando en este momento
      function revisar() {
        if (document.hidden) return;
        C.api('pareja.estado').then(function (r) {
          var antes = JSON.stringify(E.pareja);
          E.pareja = r.pareja;
          if (JSON.stringify(r.pareja) !== antes) {
            if (r.pareja.pareja && r.pareja.pareja.estado === 'activa') {
              guardarCodigo(null);
              C.brindis('¡Ya están unidos!');
              C.ir('espacio');
            } else {
              C.pintar('vincular');
            }
          }
        }).catch(function () { });
      }
      E.sondeo = setInterval(revisar, 8000);
      // al volver a la app se revisa de inmediato, sin esperar los 8 segundos
      E.escuchaVisibilidad = function () { if (!document.hidden) revisar(); };
      document.addEventListener('visibilitychange', E.escuchaVisibilidad);

      var reloj = null;
      var cod = leerCodigo();
      if (estado === 'esperando' && cod && cod.expira) {
        var el = nodo.querySelector('#vence');
        if (el) {
          reloj = setInterval(function () {
            if (!nodo.querySelector('#vence')) { clearInterval(reloj); return; }
            var t = C.restante(cod.expira);
            el.textContent = t === 'vencido' ? 'venció, genera otro' : 'vence en ' + t;
          }, 1000);
        }
        E.temporizador = reloj;
      }

      var btnCrear = nodo.querySelector('#btn-crear');
      if (btnCrear) btnCrear.addEventListener('click', function () {
        btnCrear.disabled = true; btnCrear.textContent = 'Creando…';
        C.api('pareja.codigo').then(function (r) {
          guardarCodigo({ codigo: r.codigo, expira: r.expira });
          E.pareja = { pareja: { id: r.pareja.id, estado: 'esperando' }, miembros: [], yo_confirmado: true };
          C.pintar('vincular');
          C.brindis('Código creado. Pásaselo tal cual.');
        }).catch(function (e) {
          btnCrear.disabled = false; btnCrear.textContent = 'Crear mi código';
          C.brindis(C.mensajeDe(e), 'error');
        });
      });

      var btnOtro = nodo.querySelector('#btn-otro');
      if (btnOtro) btnOtro.addEventListener('click', function () {
        btnOtro.disabled = true; btnOtro.textContent = '…';
        C.api('pareja.codigo').then(function (r) {
          guardarCodigo({ codigo: r.codigo, expira: r.expira });
          C.pintar('vincular');
          C.brindis('Código nuevo listo.');
        }).catch(function (e) {
          btnOtro.disabled = false; btnOtro.textContent = 'Generar otro';
          C.brindis(C.mensajeDe(e), 'error');
        });
      });

      var btnCopiar = nodo.querySelector('#btn-copiar');
      if (btnCopiar) btnCopiar.addEventListener('click', function () {
        var actual = leerCodigo();
        if (!actual) return;
        var texto = actual.codigo;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(texto).then(function () {
            C.brindis('Copiado: ' + texto);
          }).catch(function () { C.brindis('El código es ' + texto); });
        } else {
          C.brindis('El código es ' + texto);
        }
      });

      var input = nodo.querySelector('#codigo');
      if (input) {
        input.addEventListener('input', function () {
          input.value = input.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
        });
        input.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') { ev.preventDefault(); unirse(); }
        });
      }

      var btnUnirme = nodo.querySelector('#btn-unirme');
      if (btnUnirme) btnUnirme.addEventListener('click', unirse);

      function unirse() {
        var campo = nodo.querySelector('#codigo');
        var err = nodo.querySelector('#err-codigo');
        var codigo = campo.value.trim();
        err.classList.add('oculto');
        if (codigo.length !== 6) {
          err.textContent = 'El código son 6 caracteres.';
          err.classList.remove('oculto');
          campo.focus();
          return;
        }
        btnUnirme.disabled = true; btnUnirme.textContent = 'Uniéndome…';
        C.api('pareja.unirse', { codigo: codigo }).then(function (r) {
          E.pareja = r.pareja;
          C.pintar('vincular');
          C.brindis('Código aceptado. Falta que confirmen.');
        }).catch(function (e) {
          btnUnirme.disabled = false; btnUnirme.textContent = 'Unirme con ese código';
          err.textContent = C.mensajeDe(e);
          err.classList.remove('oculto');
        });
      }

      var btnSi = nodo.querySelector('#btn-si-es');
      if (btnSi) btnSi.addEventListener('click', function () {
        btnSi.disabled = true; btnSi.textContent = 'Confirmando…';
        C.api('pareja.confirmar').then(function (r) {
          E.pareja = r.pareja;
          var activa = r.pareja.pareja && r.pareja.pareja.estado === 'activa';
          if (activa) {
            guardarCodigo(null);
            C.brindis('¡Listo! Este es el espacio de ustedes.');
            C.ir('hoy');
          } else {
            C.pintar('vincular');
          }
        }).catch(function (e) {
          btnSi.disabled = false; btnSi.textContent = 'Sí, es esa persona';
          C.brindis(C.mensajeDe(e), 'error');
        });
      });

      var btnNo = nodo.querySelector('#btn-no-es');
      if (btnNo) btnNo.addEventListener('click', function () {
        C.confirmar('¿Seguro?', 'Se anula esta vinculación y el código deja de servir. Después pueden volver a intentarlo.', 'Sí, anular', 'Mejor no')
          .then(function (si) {
            if (!si) return;
            C.api('pareja.rechazar').then(function () {
              guardarCodigo(null);
              E.pareja = { pareja: null, miembros: [], yo_confirmado: false };
              C.pintar('vincular');
              C.brindis('Vinculación anulada.');
            }).catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
          });
      });

      var btnCancelar = nodo.querySelector('#btn-cancelar');
      if (btnCancelar) btnCancelar.addEventListener('click', function () {
        C.confirmar('¿Cancelar?', 'Si cancelas, la otra persona queda fuera y el código ya no sirve.', 'Sí, cancelar', 'Seguir esperando')
          .then(function (si) {
            if (!si) return;
            C.api('pareja.rechazar').then(function () {
              guardarCodigo(null);
              E.pareja = { pareja: null, miembros: [], yo_confirmado: false };
              C.pintar('vincular');
            }).catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
          });
      });
    }
  };

  function personaMini(persona, etiqueta) {
    var avatar = persona && persona.avatar ? persona.avatar : 'mabel';
    return '<div class="persona"><span class="carita"><img src="assets/chars/' + (avatar === 'mabel' ? 'mabel' : 'angel') +
      '-cara.svg" alt=""></span><div class="datos"><div class="nombre">' +
      C.esc(persona && persona.nombre ? persona.nombre : '—') + '</div>' +
      '<div class="detalle">' + C.esc(etiqueta) + '</div></div></div>';
  }

  // =========================================================
  //  ESPACIO COMPARTIDO
  // =========================================================
  VISTAS.espacio = {
    html: function (E) {
      var p = E.pareja || {};
      if (!p.pareja || p.pareja.estado !== 'activa') {
        return C.barra('Nuestro espacio', 'vincular') +
          '<div class="card centro"><h2>Todavía no están unidos</h2>' +
          '<p class="sub mt-6">Primero hay que unir las dos cuentas con el código.</p>' +
          '<button class="btn full mt-18" type="button" data-ir="vincular">Unir las cuentas</button></div>' +
          C.nav('espacio');
      }
      var miembros = p.miembros || [];
      var yo = miembros.filter(function (m) { return m.soy_yo; })[0] || { nombre: E.perfil.nombre };
      var otro = miembros.filter(function (m) { return !m.soy_yo; })[0] || { nombre: '—', avatar: 'mabel' };
      var desde = C.fechaCorta(p.pareja.creada);

      return '<div class="pantalla" style="padding-top:6px">' +
        '<div class="barra"><div><div class="tiny">CONEXIÓN</div><h1>Nuestro espacio</h1></div></div>' +
        '<div class="card suave centro">' +
        '<div class="pareja-hero"><img src="assets/pareja.jpg?v=1" alt="Nosotros dos" loading="lazy"></div>' +
        '<div class="dupla mt-14">' + personaMini(yo, 'tú') + '<span class="corazon-medio">♥</span>' + personaMini(otro, 'tu pareja') + '</div>' +
        '<div class="chip menta mt-14">juntos desde el ' + C.esc(desde) + '</div>' +
        '</div>' +

        '<div class="card">' +
        '<div class="chip rosa">Para los dos</div>' +
        '<h2 class="mt-10">Lo de ustedes</h2>' +
        '<p class="sub mt-6">Gratitud, acuerdos, reunión semanal, citas, metas, recuerdos y calendario.</p>' +
        '<button class="btn full mt-14" type="button" data-ir="convivencia">Entrar a Nosotros</button>' +
        '</div>' +

        '<div class="card">' +
        '<div class="chip menta">Ya está andando</div>' +
        '<h2 class="mt-10">Cómo se sienten hoy</h2>' +
        '<p class="sub mt-6">El ánimo del día y la pregunta de cada día están en la pestaña «Hoy». ' +
        'El chat, lo que sienten, la pausa y todo lo de ustedes ya están andando.</p>' +
        '<button class="btn full mt-14" type="button" data-ir="hoy">Ir a Hoy</button>' +
        '</div>' +

        '<div class="card">' +
        '<h2>Cuidar el espacio</h2>' +
        '<div class="lista mt-6">' +
        '<button class="item-lista" type="button" data-ir="perfil">' +
        '<span class="icono">' + IC.persona + '</span><span class="texto"><span class="t">Mi perfil</span>' +
        '<span class="d">Nombre, clave, tema y respaldo</span></span><span class="flecha">›</span></button>' +
        '<button class="item-lista" type="button" id="btn-desvincular">' +
        '<span class="icono azul">' + IC.separar + '</span><span class="texto"><span class="t">Desvincular</span>' +
        '<span class="d">Cierra el espacio de los dos</span></span><span class="flecha">›</span></button>' +
        '</div></div>' +
        '</div>' + C.nav('espacio');
    },
    montar: function (nodo, E) {
      var btn = nodo.querySelector('#btn-desvincular');
      if (!btn) return;
      btn.addEventListener('click', function () {
        C.confirmar('¿Desvincular el espacio?',
          'Los dos quedan fuera y el espacio se cierra. Las cuentas siguen existiendo y pueden volver a unirse con un código nuevo.',
          'Sí, desvincular', 'Mejor no').then(function (si) {
            if (!si) return;
            C.api('pareja.desvincular').then(function () {
              E.pareja = { pareja: null, miembros: [], yo_confirmado: false };
              guardarCodigo(null);
              C.brindis('Espacio cerrado.');
              C.ir('vincular');
            }).catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
          });
      });
    }
  };

  // =========================================================
  //  PERFIL
  // =========================================================
  VISTAS.perfil = {
    html: function (E) {
      var p = E.perfil || {};
      var tema = document.documentElement.getAttribute('data-tema') || 'dia';
      var letra = document.documentElement.getAttribute('data-letra') || 'normal';
      return C.barra('Mi perfil') +
        '<div class="card suave">' +
        '<div class="persona">' + C.carita(p.avatar) +
        '<div class="datos"><div class="nombre">' + C.esc(p.nombre) + '</div>' +
        '<div class="detalle">' + C.esc(p.email) + '</div></div></div>' +
        '<div class="tiny mt-10">Cuenta creada el ' + C.esc(C.fechaCorta(p.creado)) + '</div>' +
        '</div>' +

        '<div class="card">' +
        '<h2>Mis datos</h2>' +
        '<div class="campo"><label for="nombre">Nombre</label>' +
        '<input id="nombre" value="' + C.esc(p.nombre) + '" maxlength="40">' +
        '<div class="error-campo oculto" data-error="nombre"></div></div>' +
        '<div class="campo"><label>Mi personaje</label>' +
        '<div class="fila-botones">' +
        '<button class="btn ' + (p.avatar === 'angel' ? '' : 'ghost') + ' chico" type="button" data-avatar="angel">Angel</button>' +
        '<button class="btn ' + (p.avatar === 'mabel' ? '' : 'ghost') + ' chico" type="button" data-avatar="mabel">Mabel</button>' +
        '</div><div class="pista">Es el dibujito que te representa en la app.</div></div>' +
        '<div class="aviso ok oculto" id="ok-perfil" role="status"></div>' +
        '<button class="btn full mt-14" type="button" id="btn-guardar-perfil">Guardar mis datos</button>' +
        '</div>' +

        '<div class="card">' +
        '<h2>Cómo se ve</h2>' +
        '<div class="fila-botones mt-10">' +
        '<button class="btn ' + (tema === 'dia' ? '' : 'ghost') + ' chico" type="button" data-tema="dia">Día</button>' +
        '<button class="btn ' + (tema === 'noche' ? 'azul' : 'ghost') + ' chico" type="button" data-tema="noche">Noche</button>' +
        '</div>' +
        '<div class="fila-botones mt-10">' +
        '<button class="btn ' + (letra === 'normal' ? '' : 'ghost') + ' chico" type="button" data-letra="normal">Letra normal</button>' +
        '<button class="btn ' + (letra === 'grande' ? 'menta' : 'ghost') + ' chico" type="button" data-letra="grande">Letra grande</button>' +
        '</div>' +
        '</div>' +

        '<div class="card">' +
        '<h2>Seguridad</h2>' +
        '<div class="lista mt-6">' +
        '<button class="item-lista" type="button" id="btn-abrir-clave">' +
        '<span class="icono azul">' + IC.llave + '</span><span class="texto"><span class="t">Cambiar mi clave</span>' +
        '<span class="d">Se cierran las otras sesiones</span></span><span class="flecha">›</span></button>' +
        '<button class="item-lista" type="button" id="btn-exportar">' +
        '<span class="icono menta">' + IC.bajar + '</span><span class="texto"><span class="t">Descargar mis datos</span>' +
        '<span class="d">Un archivo con lo que tengo guardado</span></span><span class="flecha">›</span></button>' +
        '<button class="item-lista" type="button" id="btn-salir">' +
        '<span class="icono">' + IC.salir + '</span><span class="texto"><span class="t">Cerrar sesión</span>' +
        '<span class="d">En este teléfono</span></span><span class="flecha">›</span></button>' +
        '</div></div>' +

        '<div class="card oculto" id="caja-clave">' +
        '<h2>Cambiar la clave</h2>' +
        '<div class="campo"><label for="clave-actual">Clave actual</label>' +
        '<div class="clave-caja"><input id="clave-actual" type="password" autocomplete="current-password">' +
        '<button class="ver-clave" type="button" data-ver="clave-actual" aria-label="Mostrar la clave">VER</button></div></div>' +
        '<div class="campo"><label for="clave-nueva">Clave nueva</label>' +
        '<div class="clave-caja"><input id="clave-nueva" type="password" autocomplete="new-password" placeholder="Mínimo 8 caracteres">' +
        '<button class="ver-clave" type="button" data-ver="clave-nueva" aria-label="Mostrar la clave">VER</button></div></div>' +
        '<div class="aviso error oculto" id="err-clave" role="alert"></div>' +
        '<div class="fila-botones mt-14">' +
        '<button class="btn ghost chico" type="button" id="btn-cancelar-clave">Cancelar</button>' +
        '<button class="btn chico" type="button" id="btn-cambiar-clave">Cambiar</button></div>' +
        '</div>' +

        '<div class="card">' +
        '<h2>Borrar mi cuenta</h2>' +
        '<p class="sub mt-6">Se cierra el espacio si estaba activo y la cuenta deja de funcionar. No se puede deshacer.</p>' +
        '<button class="btn peligro full mt-14" type="button" id="btn-borrar-cuenta">Borrar mi cuenta</button>' +
        '</div>' +
        '<p class="tiny centro mt-18">CONEXIÓN · Fase 1<br>hecha para Denni y Mabel</p>' +
        C.nav('perfil');
    },

    montar: function (nodo, E) {
      C.conectarVerClaves(nodo);
      var avatarElegido = (E.perfil && E.perfil.avatar) || 'angel';

      Array.prototype.forEach.call(nodo.querySelectorAll('[data-avatar]'), function (b) {
        b.addEventListener('click', function () {
          avatarElegido = b.getAttribute('data-avatar');
          Array.prototype.forEach.call(nodo.querySelectorAll('[data-avatar]'), function (x) {
            x.className = 'btn chico ' + (x.getAttribute('data-avatar') === avatarElegido ? '' : 'ghost');
          });
        });
      });

      nodo.querySelector('#btn-guardar-perfil').addEventListener('click', function () {
        var nombre = nodo.querySelector('#nombre').value.trim();
        var err = nodo.querySelector('[data-error="nombre"]');
        err.classList.add('oculto');
        if (nombre.length < 2) {
          err.textContent = 'Escribe tu nombre.';
          err.classList.remove('oculto');
          return;
        }
        var btn = nodo.querySelector('#btn-guardar-perfil');
        btn.disabled = true; btn.textContent = 'Guardando…';
        C.api('perfil.actualizar', { nombre: nombre, avatar: avatarElegido }).then(function (r) {
          E.perfil = r.perfil;
          var ok = nodo.querySelector('#ok-perfil');
          ok.textContent = 'Guardado.';
          ok.classList.remove('oculto');
          btn.disabled = false; btn.textContent = 'Guardar mis datos';
          C.pintar('perfil');
          C.brindis('Tus datos quedaron guardados.');
        }).catch(function (e) {
          btn.disabled = false; btn.textContent = 'Guardar mis datos';
          C.brindis(C.mensajeDe(e), 'error');
        });
      });

      Array.prototype.forEach.call(nodo.querySelectorAll('[data-tema]'), function (b) {
        b.addEventListener('click', function () {
          C.guardarPreferencia('tema', b.getAttribute('data-tema'));
          C.pintar('perfil');
        });
      });
      Array.prototype.forEach.call(nodo.querySelectorAll('[data-letra]'), function (b) {
        b.addEventListener('click', function () {
          C.guardarPreferencia('letra', b.getAttribute('data-letra'));
          C.pintar('perfil');
        });
      });

      nodo.querySelector('#btn-abrir-clave').addEventListener('click', function () {
        var caja = nodo.querySelector('#caja-clave');
        caja.classList.remove('oculto');
        caja.scrollIntoView({ behavior: 'smooth', block: 'center' });
        nodo.querySelector('#clave-actual').focus();
      });
      nodo.querySelector('#btn-cancelar-clave').addEventListener('click', function () {
        nodo.querySelector('#caja-clave').classList.add('oculto');
      });
      nodo.querySelector('#btn-cambiar-clave').addEventListener('click', function () {
        var actual = nodo.querySelector('#clave-actual').value;
        var nueva = nodo.querySelector('#clave-nueva').value;
        var err = nodo.querySelector('#err-clave');
        err.classList.add('oculto');
        if (nueva.length < 8) { err.textContent = 'La clave nueva necesita al menos 8 caracteres.'; err.classList.remove('oculto'); return; }
        var btn = nodo.querySelector('#btn-cambiar-clave');
        btn.disabled = true; btn.textContent = 'Cambiando…';
        C.api('clave.cambiar', { clave_actual: actual, clave_nueva: nueva, dispositivo: (navigator.userAgent || '').slice(0, 60) })
          .then(function (r) {
            C.guardarToken(r.token);
            nodo.querySelector('#clave-actual').value = '';
            nodo.querySelector('#clave-nueva').value = '';
            nodo.querySelector('#caja-clave').classList.add('oculto');
            btn.disabled = false; btn.textContent = 'Cambiar';
            C.brindis('Clave cambiada. Las otras sesiones quedaron cerradas.');
          }).catch(function (e) {
            btn.disabled = false; btn.textContent = 'Cambiar';
            err.textContent = C.mensajeDe(e);
            err.classList.remove('oculto');
          });
      });

      nodo.querySelector('#btn-exportar').addEventListener('click', function () {
        C.api('cuenta.exportar').then(function (r) {
          var texto = JSON.stringify(r.datos, null, 2);
          var blob = new Blob([texto], { type: 'application/json' });
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url;
          a.download = 'conexion-mis-datos.json';
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
          C.brindis('Descargado.');
        }).catch(function (e) { C.brindis(C.mensajeDe(e), 'error'); });
      });

      nodo.querySelector('#btn-salir').addEventListener('click', function () {
        C.confirmar('¿Cerrar sesión?', 'Vas a tener que escribir tu correo y clave la próxima vez.', 'Sí, cerrar', 'Mejor no')
          .then(function (si) {
            if (!si) return;
            C.api('salir').catch(function () { }).then(function () {
              C.cerrarSesionLocal();
              C.ir('inicio');
            });
          });
      });

      nodo.querySelector('#btn-borrar-cuenta').addEventListener('click', function () {
        C.confirmar('¿Borrar tu cuenta?',
          'Se cierra el espacio de ustedes y tu cuenta deja de funcionar. Para confirmar te vamos a pedir la clave.',
          'Sí, borrar', 'Mejor no').then(function (si) {
            if (!si) return;
            abrirBorrado();
          });
      });

      function abrirBorrado() {
        var caja = document.createElement('div');
        caja.className = 'card';
        caja.style.marginTop = '14px';
        caja.innerHTML = '<h2>Confirma con tu clave</h2>' +
          '<div class="campo"><label for="clave-borrar">Tu clave</label>' +
          '<div class="clave-caja"><input id="clave-borrar" type="password" autocomplete="current-password">' +
          '<button class="ver-clave" type="button" data-ver="clave-borrar" aria-label="Mostrar la clave">VER</button></div></div>' +
          '<div class="aviso error oculto" id="err-borrar" role="alert"></div>' +
          '<button class="btn peligro full mt-14" type="button" id="btn-confirmar-borrar">Borrar definitivamente</button>';
        nodo.insertBefore(caja, nodo.querySelector('.tiny.centro'));
        C.conectarVerClaves(caja);
        caja.scrollIntoView({ behavior: 'smooth', block: 'center' });
        caja.querySelector('#btn-confirmar-borrar').addEventListener('click', function () {
          var clave = caja.querySelector('#clave-borrar').value;
          var err = caja.querySelector('#err-borrar');
          var btn = caja.querySelector('#btn-confirmar-borrar');
          btn.disabled = true; btn.textContent = 'Borrando…';
          C.api('cuenta.borrar', { clave: clave }).then(function () {
            C.cerrarSesionLocal();
            C.brindis('Tu cuenta quedó borrada.');
            C.ir('inicio');
          }).catch(function (e) {
            btn.disabled = false; btn.textContent = 'Borrar definitivamente';
            err.textContent = C.mensajeDe(e);
            err.classList.remove('oculto');
          });
        });
      }
    }
  };
})();

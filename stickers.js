/* CONEXIÓN · stickers kawaii originales (SVG dibujados acá, sin emojis) */
(function () {
  'use strict';

  var CARA = '<circle cx="26" cy="30" r="1.9" fill="#46383A"/>' +
             '<circle cx="38" cy="30" r="1.9" fill="#46383A"/>' +
             '<path d="M27 35c1.6 2 4.4 2 6 0" stroke="#46383A" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
  var RUBOR = '<ellipse cx="20" cy="34" rx="3.4" ry="2.2" fill="#FFB3C7" opacity=".85"/>' +
              '<ellipse cx="44" cy="34" rx="3.4" ry="2.2" fill="#FFB3C7" opacity=".85"/>';

  function svg(inner) {
    return '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" role="img">' + inner + '</svg>';
  }

  var S = {};

  S.corazon = svg('<path d="M32 52S12 40 12 26a10 10 0 0 1 20-4 10 10 0 0 1 20 4c0 14-20 26-20 26z" fill="#FFC9D9" stroke="#E58AA8" stroke-width="2.2"/>' + RUBOR + CARA);

  S.flor = svg('<g fill="#FFE1EA" stroke="#E58AA8" stroke-width="2"><circle cx="32" cy="18" r="8"/><circle cx="46" cy="30" r="8"/><circle cx="40" cy="46" r="8"/><circle cx="24" cy="46" r="8"/><circle cx="18" cy="30" r="8"/></g><circle cx="32" cy="32" r="9" fill="#FFF6EC" stroke="#E58AA8" stroke-width="2"/>' + '<circle cx="29" cy="31" r="1.6" fill="#46383A"/><circle cx="35" cy="31" r="1.6" fill="#46383A"/><path d="M29 35c1.4 1.6 3.6 1.6 5 0" stroke="#46383A" stroke-width="1.5" fill="none" stroke-linecap="round"/>');

  S.estrella = svg('<path d="M32 8l7 15 16 2-12 11 3 16-14-8-14 8 3-16-12-11 16-2z" fill="#FFE9B8" stroke="#E8B75C" stroke-width="2.2"/>' + CARA);

  S.nube = svg('<path d="M18 44a9 9 0 0 1 0-18 12 12 0 0 1 22-4 10 10 0 0 1 8 22z" fill="#E8F3FD" stroke="#8FBEE6" stroke-width="2.2"/>' + CARA);

  S.conejito = svg('<ellipse cx="24" cy="16" rx="5" ry="11" fill="#FFF3F6" stroke="#E58AA8" stroke-width="2"/><ellipse cx="40" cy="16" rx="5" ry="11" fill="#FFF3F6" stroke="#E58AA8" stroke-width="2"/><circle cx="32" cy="38" r="16" fill="#FFF6EC" stroke="#E58AA8" stroke-width="2.2"/>' + RUBOR + CARA);

  S.osito = svg('<circle cx="18" cy="18" r="7" fill="#EAD9C8" stroke="#B98B63" stroke-width="2"/><circle cx="46" cy="18" r="7" fill="#EAD9C8" stroke="#B98B63" stroke-width="2"/><circle cx="32" cy="36" r="18" fill="#F3E4D4" stroke="#B98B63" stroke-width="2.2"/><ellipse cx="32" cy="42" rx="7" ry="5" fill="#FFF6EC" stroke="#B98B63" stroke-width="1.6"/>' + CARA);

  S.gatito = svg('<path d="M16 24l-2-12 12 6z" fill="#F1DFF7" stroke="#A97BC4" stroke-width="2"/><path d="M48 24l2-12-12 6z" fill="#F1DFF7" stroke="#A97BC4" stroke-width="2"/><circle cx="32" cy="36" r="17" fill="#F7ECFB" stroke="#A97BC4" stroke-width="2.2"/><path d="M28 40h8M24 42l-8-2M40 42l8-2" stroke="#A97BC4" stroke-width="1.6" stroke-linecap="round"/>' + CARA);

  S.mariposa = svg('<path d="M32 32C22 12 6 18 10 30c3 9 14 8 22 2z" fill="#D9ECFF" stroke="#6EA6D8" stroke-width="2"/><path d="M32 32c10-20 26-14 22-2-3 9-14 8-22 2z" fill="#FFE1EA" stroke="#E58AA8" stroke-width="2"/><path d="M32 30v18" stroke="#7C6A6C" stroke-width="2.4" stroke-linecap="round"/>');

  S.tulipan = svg('<path d="M32 56V34" stroke="#7FCBA8" stroke-width="3" stroke-linecap="round"/><path d="M32 34c-10 0-14-10-10-18 4 6 8 6 10 6s6 0 10-6c4 8 0 18-10 18z" fill="#FFC9D9" stroke="#E58AA8" stroke-width="2.2"/>' + CARA);

  S.margarita = svg('<g fill="#FFFCF8" stroke="#E8B75C" stroke-width="1.8"><ellipse cx="32" cy="16" rx="6" ry="9"/><ellipse cx="32" cy="48" rx="6" ry="9"/><ellipse cx="16" cy="32" rx="9" ry="6"/><ellipse cx="48" cy="32" rx="9" ry="6"/><ellipse cx="21" cy="21" rx="6" ry="9" transform="rotate(-45 21 21)"/><ellipse cx="43" cy="43" rx="6" ry="9" transform="rotate(-45 43 43)"/></g><circle cx="32" cy="32" r="10" fill="#FFE9B8" stroke="#E8B75C" stroke-width="2"/>' + CARA);

  S.destello = svg('<path d="M32 6l5 21 21 5-21 5-5 21-5-21-21-5 21-5z" fill="#FFF3C4" stroke="#E8B75C" stroke-width="2"/>' + CARA);

  S.monito = svg('<path d="M20 26c-8-6-6-18 4-18s10 12 8 18z" fill="#FFC9D9" stroke="#E58AA8" stroke-width="2"/><path d="M44 26c8-6 6-18-4-18s-10 12-8 18z" fill="#FFC9D9" stroke="#E58AA8" stroke-width="2"/><circle cx="32" cy="34" r="8" fill="#FFE1EA" stroke="#E58AA8" stroke-width="2"/>' + CARA);

  S.luna = svg('<path d="M40 10a24 24 0 1 0 14 30A20 20 0 0 1 40 10z" fill="#F3E8FF" stroke="#A97BC4" stroke-width="2.2"/>' + CARA);

  S.sol = svg('<circle cx="32" cy="32" r="14" fill="#FFE9B8" stroke="#E8B75C" stroke-width="2.2"/><g stroke="#E8B75C" stroke-width="2.6" stroke-linecap="round"><path d="M32 6v6M32 52v6M6 32h6M52 32h6M14 14l4 4M46 46l4 4M50 14l-4 4M18 46l-4 4"/></g>' + CARA);

  S.abrazito = svg('<path d="M14 40a18 18 0 0 1 36 0v6a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6z" fill="#FFE1EA" stroke="#E58AA8" stroke-width="2.2"/><path d="M22 46c4-4 16-4 20 0" stroke="#E58AA8" stroke-width="2" fill="none" stroke-linecap="round"/>' + CARA);

  S.carita = svg('<circle cx="32" cy="32" r="22" fill="#FFF6EC" stroke="#E58AA8" stroke-width="2.4"/>' + RUBOR + '<circle cx="24" cy="28" r="2.4" fill="#46383A"/><circle cx="40" cy="28" r="2.4" fill="#46383A"/><path d="M24 38c2.6 4 13.4 4 16 0" stroke="#46383A" stroke-width="2" fill="none" stroke-linecap="round"/>');


  /* --- stickers de imagen (dibujos kawaii recortados, una sola hoja de sprites) --- */
  function sprite(i, alt) {
    var col = i % 6, fila = Math.floor(i / 6);
    var x = (col * 100 / 5), y = (fila * 100 / 2);
    return '<span class="sticker-img" role="img" aria-label="' + alt + '" style="background-image:url(assets/stickers.png?v=20);background-position:' + x + '% ' + y + '%"></span>';
  }

  S['corazon-flecha'] = sprite(0, 'corazón con flecha');
  S['ramo-rosas'] = sprite(1, 'ramo de rosas');
  S['globos'] = sprite(2, 'globos de corazón');
  S['chocolate'] = sprite(3, 'chocolates');
  S['tarjeta-corazon'] = sprite(4, 'tarjeta con corazón');
  S['carta'] = sprite(5, 'carta de amor');
  S['bombones'] = sprite(6, 'bombones');
  S['flechas'] = sprite(7, 'flechas de cupido');
  S['telefonos'] = sprite(8, 'teléfonos con corazón');
  S['sobre-alas'] = sprite(9, 'sobre con alas');
  S['nube-corazones'] = sprite(10, 'nube con corazones');
  S['varita'] = sprite(11, 'varita mágica');
  S['frutilla'] = sprite(12, 'frutilla con chocolate');
  S['candado'] = sprite(13, 'candado con llave');
  S['frasco'] = sprite(14, 'frasco de corazones');
  S['cupcake'] = sprite(15, 'cupcake con corazón');
  S['cerezas'] = sprite(16, 'cerezas');
  S['arcoiris'] = sprite(17, 'arcoíris');

  window.CONEXION_STICKERS = S;
})();

/* =========================================================
   Stiker tema mainan — koboi & luar angkasa
   (SVG buatan sendiri, tanpa aset eksternal / karakter resmi)
   ratio = tinggi / lebar
   ========================================================= */
(function () {
  'use strict';

  const INK = '#1b2a4a';

  const svg = (vb, w, h, body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}">${body}</svg>`;
  const sq = (body) => svg('0 0 100 100', 200, 200, body);

  const textSticker = (txt, len, grad, stroke) =>
    svg('0 0 200 90', 400, 180,
      `<defs>${grad}</defs><text x="100" y="64" text-anchor="middle" font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" font-size="54" textLength="${len}" lengthAdjust="spacingAndGlyphs" fill="url(#t)" stroke="${stroke}" stroke-width="10" stroke-linejoin="round" paint-order="stroke">${txt}</text>`);

  // Bagian wajah karakter (mata berkilau, pipi merona, senyum)
  const eye = (x, y, r = 3.6) =>
    `<ellipse cx="${x}" cy="${y}" rx="${r * 0.85}" ry="${r}" fill="${INK}"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.4}" r="${r * 0.38}" fill="#fff"/>`;
  const blush = (x, y, rx = 5) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.55}" fill="#ff7a93" opacity=".55"/>`;
  const smile = (x, y, w = 5) =>
    `<path d="M${x - w} ${y}Q${x} ${y + w * 0.9} ${x + w} ${y}" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  const shine = (x, y, rx, ry, rot, op = 0.75) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${op}" transform="rotate(${rot} ${x} ${y})"/>`;

  const GRAD_YELLOW = '<linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c2"/><stop offset=".48" stop-color="#ffd23f"/><stop offset=".52" stop-color="#f0a500"/><stop offset="1" stop-color="#ffe066"/></linearGradient>';
  const GRAD_RED = '<linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb3b8"/><stop offset=".48" stop-color="#ff4d5a"/><stop offset=".52" stop-color="#c81d32"/><stop offset="1" stop-color="#ff7b86"/></linearGradient>';
  const GRAD_BLUE = '<linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfe8ff"/><stop offset=".48" stop-color="#4c9cf0"/><stop offset=".52" stop-color="#1d5fc4"/><stop offset="1" stop-color="#7cc0ff"/></linearGradient>';

  const STICKERS = [
    {
      id: 'badge', name: 'Lencana sheriff', ratio: 1,
      svg: sq(`<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3a8"/><stop offset=".45" stop-color="#ffcf33"/><stop offset=".55" stop-color="#e8a400"/><stop offset="1" stop-color="#ffd84d"/></linearGradient></defs>
        <g fill="url(#g)" stroke="#5a3b00" stroke-width="3" stroke-linejoin="round">
          <polygon points="50,13 60.5,32.8 82.9,32 71,51 82.9,70 60.5,69.2 50,89 39.5,69.2 17.1,70 29,51 17.1,32 39.5,32.8"/>
          <circle cx="50" cy="9" r="6"/><circle cx="86.4" cy="30" r="6"/><circle cx="86.4" cy="72" r="6"/>
          <circle cx="50" cy="93" r="6"/><circle cx="13.6" cy="72" r="6"/><circle cx="13.6" cy="30" r="6"/>
          <circle cx="50" cy="51" r="14" fill="#ffe680"/>
        </g>
        <polygon points="50,43 52,48.25 57.61,48.53 53.23,52.05 54.7,57.47 50,54.4 45.3,57.47 46.77,52.05 42.39,48.53 48,48.25" fill="#c98a00"/>
        <ellipse cx="40" cy="30" rx="5" ry="2.6" fill="#fff" opacity=".85" transform="rotate(-35 40 30)"/>`),
    },
    {
      id: 'hat', name: 'Topi koboi', ratio: 1,
      svg: sq(`<defs><linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d0965a"/><stop offset="1" stop-color="#8a5526"/></linearGradient></defs>
        <g stroke="#3b2410" stroke-width="3.5" stroke-linejoin="round">
          <path d="M28 66C25 44 29 24 39 21C45 19 47 27 50 27C53 27 55 19 61 21C71 24 75 44 72 66Z" fill="url(#h)"/>
          <path d="M29 53C42 57 58 57 71 53L72 63C58 67 42 67 28 63Z" fill="#e63946"/>
          <path d="M5 60C10 56 22 64 50 64C78 64 90 56 95 60C97 74 74 82 50 82C26 82 3 74 5 60Z" fill="url(#h)"/>
        </g>
        <path d="M36 30C34 37 33 44 33.5 50" stroke="#f0c48f" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>`),
    },
    {
      id: 'rocket', name: 'Roket', ratio: 1,
      svg: sq(`<defs><linearGradient id="k" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c3d1e6"/></linearGradient><linearGradient id="fl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe14d"/><stop offset="1" stop-color="#ff6b2c"/></linearGradient><clipPath id="c"><path d="M50 5C66 17 70 40 65 70L35 70C30 40 34 17 50 5Z"/></clipPath></defs>
        <g transform="rotate(35 50 50)" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round">
          <path d="M41 70C42 82 46 88 50 96C54 88 58 82 59 70Z" fill="url(#fl)"/>
          <path d="M36 50L20 70L22 80L38 70Z" fill="#e63946"/>
          <path d="M64 50L80 70L78 80L62 70Z" fill="#e63946"/>
          <path d="M50 5C66 17 70 40 65 70L35 70C30 40 34 17 50 5Z" fill="url(#k)" stroke="none"/>
          <rect x="20" y="0" width="60" height="28" fill="#e63946" stroke="none" clip-path="url(#c)"/>
          <path d="M35.5 28H64.5" fill="none"/>
          <path d="M50 5C66 17 70 40 65 70L35 70C30 40 34 17 50 5Z" fill="none"/>
          <circle cx="50" cy="44" r="9" fill="#5db8f5"/>
          <ellipse cx="47" cy="41" rx="3" ry="2" fill="#fff" stroke="none" opacity=".9"/>
        </g>`),
    },
    {
      id: 'ufo', name: 'Piring terbang', ratio: 1,
      svg: sq(`<defs><linearGradient id="u" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef3fa"/><stop offset="1" stop-color="#9fb0c8"/></linearGradient><radialGradient id="dm" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#e6fff2"/><stop offset="1" stop-color="#6fe0a8"/></radialGradient></defs>
        <path d="M36 62L22 97H78L64 62Z" fill="#fff3a1" opacity=".6"/>
        <g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round">
          <path d="M28 50C28 25 72 25 72 50Z" fill="url(#dm)"/>
          <ellipse cx="50" cy="56" rx="45" ry="14" fill="url(#u)"/>
        </g>
        <g fill="#ffcc1f" stroke="${INK}" stroke-width="2"><circle cx="20" cy="58" r="3.5"/><circle cx="35" cy="62" r="3.5"/><circle cx="50" cy="63.5" r="3.5"/><circle cx="65" cy="62" r="3.5"/><circle cx="80" cy="58" r="3.5"/></g>
        <ellipse cx="40" cy="36" rx="6" ry="3.5" fill="#fff" opacity=".85" transform="rotate(-30 40 36)"/>`),
    },
    {
      id: 'cloud', name: 'Awan', ratio: 1,
      svg: sq(`<path d="M26 76C10 76 6 56 20 51C17 35 37 27 46 38C52 21 79 23 79 44C95 44 98 72 80 76Z" fill="#ffffff" stroke="#3f8fd6" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M27 62C28 57 32 55 36 56M55 36C59 34 64 35 66 39" stroke="#d4ebff" stroke-width="3" fill="none" stroke-linecap="round"/>`),
    },
    {
      id: 'star', name: 'Bintang', ratio: 1,
      svg: sq(`<defs><linearGradient id="y" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbd1"/><stop offset=".45" stop-color="#ffd23f"/><stop offset=".52" stop-color="#f0a500"/><stop offset="1" stop-color="#ffe066"/></linearGradient></defs>
        <polygon points="50,6 61.2,36.6 93.8,37.8 68.1,57.9 77,89.2 50,71 23,89.2 31.9,57.9 6.2,37.8 38.8,36.6" fill="url(#y)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <ellipse cx="42" cy="34" rx="5" ry="2.6" fill="#fff" opacity=".85" transform="rotate(-30 42 34)"/>`),
    },
    {
      id: 'heart', name: 'Hati', ratio: 1,
      svg: sq(`<defs><linearGradient id="p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9aa3"/><stop offset=".5" stop-color="#e63946"/><stop offset="1" stop-color="#b81d30"/></linearGradient></defs>
        <path d="M50 90C20 68 5 52 5 33C5 18 16 8 30 8C39 8 46 13 50 21C54 13 61 8 70 8C84 8 95 18 95 33C95 52 80 68 50 90Z" fill="url(#p)" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
        <ellipse cx="28" cy="27" rx="10" ry="5.5" fill="#fff" opacity=".7" transform="rotate(-32 28 27)"/>`),
    },
    {
      id: 'block', name: 'Balok ABC', ratio: 1,
      svg: sq(`<g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round">
          <path d="M50 10L88 28L50 46L12 28Z" fill="#ffcc1f"/>
          <path d="M12 28L50 46V92L12 74Z" fill="#e63946"/>
          <path d="M88 28L50 46V92L88 74Z" fill="#1d6fd8"/>
        </g>
        <g font-family="Arial Black, Arial, Helvetica, sans-serif" font-weight="900" text-anchor="middle">
          <text transform="translate(31 61) skewY(25.35)" y="10" font-size="30" fill="#fff">A</text>
          <text transform="translate(69 61) skewY(-25.35)" y="10" font-size="30" fill="#fff">B</text>
          <text transform="translate(50 28) scale(1 .4737) rotate(45)" y="9" font-size="26" fill="${INK}">C</text>
        </g>`),
    },
    {
      id: 'ball', name: 'Bola mainan', ratio: 1,
      svg: sq(`<defs><clipPath id="c"><circle cx="50" cy="50" r="44"/></clipPath></defs>
        <g transform="rotate(-24 50 50)">
          <g clip-path="url(#c)" stroke="${INK}" stroke-width="2">
            <rect width="100" height="100" fill="#1d6fd8" stroke="none"/>
            <ellipse cx="50" cy="50" rx="31" ry="44" fill="#ffcc1f"/>
            <ellipse cx="50" cy="50" rx="13" ry="44" fill="#e63946"/>
          </g>
          <circle cx="50" cy="50" r="44" fill="none" stroke="${INK}" stroke-width="3.5"/>
        </g>
        <ellipse cx="33" cy="28" rx="10" ry="5.5" fill="#fff" opacity=".6" transform="rotate(-40 33 28)"/>`),
    },
    {
      id: 'robot', name: 'Robot Kaleng', group: 'karakter', ratio: 1,
      svg: sq(`<defs><linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef3fa"/><stop offset="1" stop-color="#a9b9d1"/></linearGradient></defs>
        <g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round">
          <path d="M50 30V17" fill="none"/>
          <circle cx="50" cy="12" r="6" fill="#e63946"/>
          <rect x="14" y="44" width="10" height="18" rx="4" fill="#ffcc1f"/>
          <rect x="76" y="44" width="10" height="18" rx="4" fill="#ffcc1f"/>
          <rect x="34" y="76" width="32" height="18" rx="6" fill="#1d6fd8"/>
          <rect x="22" y="30" width="56" height="48" rx="12" fill="url(#m)"/>
          <rect x="30" y="38" width="40" height="28" rx="7" fill="${INK}"/>
        </g>
        <circle cx="41" cy="50" r="4.5" fill="#7ff4ff"/><circle cx="59" cy="50" r="4.5" fill="#7ff4ff"/>
        <path d="M42 58Q50 63 58 58" stroke="#7ff4ff" stroke-width="3" fill="none" stroke-linecap="round"/>
        <circle cx="30" cy="72" r="2.5" fill="#e63946"/><circle cx="70" cy="72" r="2.5" fill="#4cbf3a"/>`),
    },

    /* ---------- Karakter mainan orisinal (bukan karakter resmi) ---------- */
    {
      id: 'teddy', name: 'Beruang Madu', group: 'karakter', ratio: 1,
      svg: sq(`<defs><radialGradient id="b" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#eab274"/><stop offset="1" stop-color="#b36c33"/></radialGradient></defs>
        <g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round">
          <circle cx="25" cy="22" r="12" fill="url(#b)"/>
          <circle cx="75" cy="22" r="12" fill="url(#b)"/>
          <circle cx="25" cy="22" r="6" fill="#f6d7a7" stroke="none"/>
          <circle cx="75" cy="22" r="6" fill="#f6d7a7" stroke="none"/>
          <ellipse cx="50" cy="81" rx="25" ry="16" fill="url(#b)"/>
          <ellipse cx="26" cy="79" rx="8" ry="11" fill="url(#b)" transform="rotate(25 26 79)"/>
          <ellipse cx="74" cy="79" rx="8" ry="11" fill="url(#b)" transform="rotate(-25 74 79)"/>
          <circle cx="50" cy="42" r="28" fill="url(#b)"/>
          <ellipse cx="50" cy="53" rx="12" ry="9" fill="#f6d7a7"/>
          <path d="M50 72L38 65V79Z M50 72L62 65V79Z" fill="#e63946"/>
          <circle cx="50" cy="72" r="4" fill="#ff6b78"/>
          <rect x="58" y="20" width="11" height="9" rx="2" fill="#5db8f5" stroke-width="2.5" transform="rotate(14 63.5 24.5)"/>
        </g>
        <path d="M59.5 23H67.5M59.5 26.5H67.5" stroke="#fff" stroke-width="1.6" stroke-dasharray="2 1.6" transform="rotate(14 63.5 24.5)"/>
        ${eye(40, 39)}${eye(60, 39)}
        <ellipse cx="50" cy="50" rx="4.5" ry="3.2" fill="${INK}"/>
        <path d="M50 52.5V55.5M45 55Q50 59.5 55 55" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        ${blush(32, 50)}${blush(68, 50)}${shine(37, 24, 6, 3, -30, 0.5)}`),
    },
    {
      id: 'duck', name: 'Bebek Karet', group: 'karakter', ratio: 1,
      svg: sq(`<defs><linearGradient id="d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff27a"/><stop offset=".55" stop-color="#ffcc1f"/><stop offset="1" stop-color="#f0a500"/></linearGradient></defs>
        <g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round">
          <path d="M22 66L7 48L32 58Z" fill="url(#d)"/>
          <ellipse cx="50" cy="70" rx="36" ry="18" fill="url(#d)"/>
          <circle cx="62" cy="38" r="20" fill="url(#d)"/>
          <path d="M79 36Q96 34 96 42Q90 47 79 46Z" fill="#ff8a2c"/>
          <path d="M45 54Q62 63 80 54L78 61Q62 70 47 61Z" fill="#e63946"/>
          <path d="M30 66Q44 58 58 68Q48 80 30 74Z" fill="#ffd84d" stroke-width="3"/>
        </g>
        <path d="M80 41.5Q88 41 93 41" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>
        <circle cx="58" cy="61" r="1.8" fill="#fff"/><circle cx="66" cy="62.5" r="1.8" fill="#fff"/>
        ${eye(67, 33, 3.8)}${blush(59, 44, 4.5)}${shine(52, 26, 6, 3, -35)}${shine(26, 62, 6, 2.6, -25, 0.6)}
        <path d="M2 90Q12 84 22 90T42 90T62 90T82 90T102 90V100H2Z" fill="#bfe6ff" opacity=".9"/>
        <path d="M2 90Q12 84 22 90T42 90T62 90T82 90T102 90" stroke="#3f8fd6" stroke-width="3.5" fill="none" stroke-linecap="round"/>`),
    },
    {
      id: 'dino', name: 'Dino Leher Panjang', group: 'karakter', ratio: 1,
      svg: sq(`<defs><linearGradient id="o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffbe6b"/><stop offset="1" stop-color="#ef7a1a"/></linearGradient></defs>
        <path d="M54 64C60 50 66 38 73 24" stroke="${INK}" stroke-width="19" fill="none" stroke-linecap="round"/>
        <path d="M54 64C60 50 66 38 73 24" stroke="#ffa94a" stroke-width="12" fill="none" stroke-linecap="round"/>
        <g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round">
          <rect x="21" y="74" width="11" height="20" rx="5" fill="#ef7a1a"/>
          <rect x="35" y="77" width="11" height="17" rx="5" fill="#ef7a1a"/>
          <rect x="47" y="77" width="11" height="17" rx="5" fill="#ef7a1a"/>
          <rect x="60" y="74" width="11" height="20" rx="5" fill="#ef7a1a"/>
          <path d="M18 62C8 64 2 72 3 83C10 79 16 77 23 76Z" fill="url(#o)"/>
          <ellipse cx="42" cy="68" rx="28" ry="17" fill="url(#o)"/>
          <ellipse cx="78" cy="21" rx="15" ry="11" fill="url(#o)"/>
        </g>
        <g fill="#ffe066" stroke="${INK}" stroke-width="2"><circle cx="30" cy="61" r="4"/><circle cx="45" cy="57" r="3.2"/><circle cx="40" cy="70" r="3.6"/><circle cx="56" cy="65" r="3"/><circle cx="64" cy="44" r="2.6"/></g>
        ${eye(80, 18, 3.4)}
        <circle cx="90" cy="18" r="1.3" fill="${INK}"/>
        <path d="M80 26Q86 29.5 91 25" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        ${blush(73, 25, 3.6)}${shine(72, 15, 4.5, 2.2, -25)}${shine(30, 56, 7, 3, -20, 0.45)}`),
    },
    {
      id: 'cactus', name: 'Kaktus Koboi', group: 'karakter', ratio: 1,
      svg: sq(`<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8fe07a"/><stop offset="1" stop-color="#3fa34a"/></linearGradient><linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d0965a"/><stop offset="1" stop-color="#8a5526"/></linearGradient></defs>
        <path d="M36 60H29Q24 60 24 55V45" stroke="${INK}" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M36 60H29Q24 60 24 55V45" stroke="#6fd062" stroke-width="6.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M64 54H71Q76 54 76 49V40" stroke="${INK}" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M64 54H71Q76 54 76 49V40" stroke="#4fb34e" stroke-width="6.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round">
          <rect x="34" y="28" width="32" height="50" rx="16" fill="url(#g)"/>
          <path d="M31 78H69L65 96H35Z" fill="#d9683a"/>
          <rect x="27" y="71" width="46" height="10" rx="3" fill="#f08f5c"/>
          <path d="M38 25C37 13 41 7 46 7C48 7 49 10 50 10C51 10 52 7 54 7C59 7 63 13 62 25Z" fill="url(#h)"/>
          <path d="M38 19C46 21 54 21 62 19L62.4 24C54 26 46 26 37.6 24Z" fill="#e63946" stroke-width="2.5"/>
          <path d="M22 26C27 22 36 28 50 28C64 28 73 22 78 26C79 33 65 37 50 37C35 37 21 33 22 26Z" fill="url(#h)"/>
        </g>
        <g stroke="#2f7a36" stroke-width="2" stroke-linecap="round"><path d="M38 44l-3-1.5M62 44l3-1.5M38 64l-3 1M62 64l3 1M44 70l-1 2.5M56 70l1 2.5"/></g>
        ${eye(44, 48, 3.3)}${eye(56, 48, 3.3)}${smile(50, 55, 4.5)}${blush(39.5, 55, 3.8)}${blush(60.5, 55, 3.8)}
        ${shine(42, 12, 3.6, 2, -30, 0.6)}${shine(39, 60, 2.2, 5, 0, 0.45)}`),
    },
    {
      id: 'catstro', name: 'Kucing Astronot', group: 'karakter', ratio: 1,
      svg: sq(`<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb35c"/><stop offset="1" stop-color="#e8701a"/></linearGradient><radialGradient id="f" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#c9d2e0"/></radialGradient></defs>
        <g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round">
          <rect x="20" y="64" width="60" height="32" rx="15" fill="url(#s)"/>
          <path d="M29 36L31 15L46 26Z" fill="url(#f)"/>
          <path d="M71 36L69 15L54 26Z" fill="url(#f)"/>
          <ellipse cx="50" cy="44" rx="22" ry="19" fill="url(#f)"/>
        </g>
        <path d="M32.5 30L33.5 20L41 26Z M67.5 30L66.5 20L59 26Z" fill="#ff9fb4"/>
        ${eye(42, 42, 3.5)}${eye(58, 42, 3.5)}
        <path d="M47.5 47.5H52.5L50 50.5Z" fill="#ff7a93" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M44 52Q47 55.5 50 52Q53 55.5 56 52" stroke="${INK}" stroke-width="2.3" fill="none" stroke-linecap="round"/>
        <path d="M36 49H27M36 52.5L28 55M64 49H73M64 52.5L72 55" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
        ${blush(37, 52, 4)}${blush(63, 52, 4)}
        <circle cx="50" cy="40" r="32" fill="#bfe6ff" fill-opacity=".28" stroke="${INK}" stroke-width="3.5"/>
        <path d="M29 26C33 18 41 13 49 12" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".9"/>
        <circle cx="26" cy="33" r="2.2" fill="#fff" opacity=".9"/>
        <g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round">
          <rect x="25" y="63" width="50" height="11" rx="5.5" fill="#c3d1e6"/>
          <rect x="39" y="78" width="22" height="13" rx="3" fill="#ffffff" stroke-width="3"/>
        </g>
        <circle cx="45" cy="84.5" r="2.6" fill="#e63946"/><circle cx="52" cy="84.5" r="2.6" fill="#1d6fd8"/>
        <polygon points="58.5,81.2 59.4,83.6 61.8,83.7 59.9,85.2 60.6,87.5 58.5,86.2 56.4,87.5 57.1,85.2 55.2,83.7 57.6,83.6" fill="#ffcc1f"/>`),
    },
    {
      id: 'jack', name: 'Kotak Kejutan', group: 'karakter', ratio: 1,
      svg: sq(`<defs><linearGradient id="y" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbd1"/><stop offset=".45" stop-color="#ffd23f"/><stop offset=".52" stop-color="#f0a500"/><stop offset="1" stop-color="#ffe066"/></linearGradient></defs>
        <g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round">
          <path d="M36 52L82 52L90 34L44 34Z" fill="#ffcc1f"/>
          <path d="M22 60L36 52H82L68 60Z" fill="#3b2457"/>
        </g>
        <path d="M46 56L57 52L43 48L57 44L43 40L57 36L50 32" stroke="${INK}" stroke-width="6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
        <path d="M46 56L57 52L43 48L57 44L43 40L57 36L50 32" stroke="#dfe7f2" stroke-width="2.6" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
        <polygon points="50,6 61.2,36.6 93.8,37.8 68.1,57.9 77,89.2 50,71 23,89.2 31.9,57.9 6.2,37.8 38.8,36.6" fill="url(#y)" stroke="${INK}" stroke-width="8" stroke-linejoin="round" transform="translate(50 23) scale(.46) translate(-50 -50)"/>
        ${eye(45.5, 22.5, 2.6)}${eye(54.5, 22.5, 2.6)}${smile(50, 27.5, 3.2)}${blush(41, 28, 2.8)}${blush(59, 28, 2.8)}
        <g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round">
          <rect x="22" y="60" width="46" height="35" fill="#e63946"/>
          <path d="M68 60L82 52V87L68 95Z" fill="#b81d30"/>
          <path d="M82 71H90" fill="none" stroke-linecap="round"/>
          <circle cx="92" cy="71" r="4" fill="#1d6fd8"/>
        </g>
        <polygon points="45,65 48.4,73.6 57.6,74 50.4,79.7 52.9,88.6 45,83.4 37.1,88.6 39.6,79.7 32.4,74 41.6,73.6" fill="#ffcc1f" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M70.5 66L79.5 61M70.5 88L79.5 83" stroke="#ffcc1f" stroke-width="3" stroke-linecap="round"/>
        ${shine(28, 66, 3.5, 2, -20, 0.6)}`),
    },
    {
      id: 'planet', name: 'Planet Ceria', group: 'karakter', ratio: 1,
      svg: sq(`<defs><radialGradient id="p" cx=".38" cy=".32" r=".85"><stop offset="0" stop-color="#ffc2d6"/><stop offset=".6" stop-color="#ff6f9f"/><stop offset="1" stop-color="#d93a73"/></radialGradient><clipPath id="f"><rect x="-10" y="52" width="120" height="60"/></clipPath></defs>
        <g transform="rotate(-14 50 52)">
          <ellipse cx="50" cy="52" rx="45" ry="13" fill="none" stroke="${INK}" stroke-width="10"/>
          <ellipse cx="50" cy="52" rx="45" ry="13" fill="none" stroke="#ffcc1f" stroke-width="4"/>
          <circle cx="50" cy="51" r="28" fill="url(#p)" stroke="${INK}" stroke-width="3.5"/>
          <g clip-path="url(#f)">
            <ellipse cx="50" cy="52" rx="45" ry="13" fill="none" stroke="${INK}" stroke-width="10"/>
            <ellipse cx="50" cy="52" rx="45" ry="13" fill="none" stroke="#ffcc1f" stroke-width="4"/>
          </g>
        </g>
        <circle cx="62" cy="36" r="3.4" fill="#d93a73" opacity=".55"/><circle cx="36" cy="60" r="2.6" fill="#d93a73" opacity=".45"/>
        ${eye(41, 45, 3.6)}${eye(59, 45, 3.6)}${smile(50, 52, 5)}${blush(34, 52, 4.4)}${blush(66, 52, 4.4)}
        ${shine(39, 32, 7, 3.2, -30)}
        <path d="M14 10l2 5 5 2-5 2-2 5-2-5-5-2 5-2z M86 74l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z" fill="#ffcc1f" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`),
    },
    {
      id: 'mouse', name: 'Tikus Pegas', group: 'karakter', ratio: 1,
      svg: sq(`<defs><linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6ebf3"/><stop offset="1" stop-color="#9aa6ba"/></linearGradient><linearGradient id="k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3a8"/><stop offset=".5" stop-color="#ffcf33"/><stop offset="1" stop-color="#e8a400"/></linearGradient></defs>
        <path d="M83 78C95 77 97 63 89 62C83 61 83 70 90 69" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M70 52L78 35" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>
        <path d="M70 52L78 35" stroke="#ffcf33" stroke-width="3" stroke-linecap="round"/>
        <g stroke="${INK}" stroke-width="3" stroke-linejoin="round" fill="url(#k)">
          <ellipse cx="72.5" cy="29" rx="6.5" ry="4.5" transform="rotate(27 72.5 29)"/>
          <ellipse cx="85" cy="35.4" rx="6.5" ry="4.5" transform="rotate(27 85 35.4)"/>
          <circle cx="78.8" cy="32.2" r="3"/>
        </g>
        <g stroke="${INK}" stroke-width="3.5" stroke-linejoin="round">
          <circle cx="32" cy="87" r="5.5" fill="#1d6fd8"/>
          <circle cx="66" cy="87" r="5.5" fill="#1d6fd8"/>
          <circle cx="62" cy="41" r="11" fill="url(#m)"/>
          <path d="M8 74C10 60 26 48 46 48C68 48 84 62 84 79Q84 85 78 85H24C14 85 8 80 8 74Z" fill="url(#m)"/>
          <circle cx="47" cy="40" r="13" fill="url(#m)"/>
        </g>
        <circle cx="47" cy="40.5" r="7" fill="#ff9fb4"/>
        <circle cx="8.5" cy="73.5" r="4.8" fill="#ff7a93" stroke="${INK}" stroke-width="2.5"/>
        <path d="M14 70L4 66M14 74H3M14 78L5 82" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>
        ${eye(29, 63, 3.6)}${blush(34, 71, 4.2)}
        ${smile(20, 78, 3.4)}
        ${shine(40, 55, 7, 3, -18, 0.7)}`),
    },
    { id: 'howdy', name: 'Howdy!', ratio: 0.45, svg: textSticker('HOWDY!', 182, GRAD_YELLOW, INK) },
    { id: 'yeehaw', name: 'Yeehaw!', ratio: 0.45, svg: textSticker('YEEHAW!', 188, GRAD_RED, INK) },
    { id: 'buddy', name: 'Buddy!', ratio: 0.45, svg: textSticker('BUDDY!', 178, GRAD_BLUE, '#ffffff') },
  ];

  // Kelompok di tab Stiker (urutan tampil)
  // Kelompok di tab Stiker (urutan tampil). theme: null = tampil di semua tema
  const GROUPS = [
    { id: 'kamu', name: 'Stiker kamu', theme: null },
    { id: 'karakter', name: 'Karakter mainan', theme: 'toy' },
    { id: 'hiasan', name: 'Hiasan', theme: 'toy' },
    { id: 'teks', name: 'Kata-kata', theme: 'toy' },
  ];

  STICKERS.forEach((s) => {
    if (!s.group) s.group = s.ratio < 1 ? 'teks' : 'hiasan';
    s.url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.svg);
  });

  const images = {};
  function image(id) {
    if (!images[id]) {
      const s = STICKERS.find((x) => x.id === id);
      const img = new Image();
      img.decoding = 'async';
      img.src = s.url;
      images[id] = img;
    }
    return images[id];
  }

  // Stiker dari gambar pengguna (data URL PNG, hanya di memori perangkat ini)
  function add({ id, name, url, ratio }) {
    const s = { id, name, url, ratio, group: 'kamu', custom: true };
    STICKERS.push(s);
    return s;
  }
  function remove(id) {
    const i = STICKERS.findIndex((s) => s.id === id && s.custom);
    if (i >= 0) STICKERS.splice(i, 1);
    delete images[id];
  }

  /** Daftarkan stiker tema lain: groups = [{ id, name, theme }], stickers = [{ id, name, group, ratio, svg }] */
  function register(groups, stickers) {
    groups.forEach((g) => { if (!GROUPS.some((x) => x.id === g.id)) GROUPS.push(g); });
    stickers.forEach((st) => {
      if (STICKERS.some((x) => x.id === st.id)) return;
      st.url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(st.svg);
      STICKERS.push(st);
    });
  }

  /** Kelompok stiker untuk satu tema (selalu termasuk "Stiker kamu") */
  function groupsFor(themeId) {
    // theme boleh berupa satu id atau array id (grup dipakai beberapa tema)
    return GROUPS.filter((g) => g.theme == null || g.theme === themeId || (Array.isArray(g.theme) && g.theme.includes(themeId)))
      .map((g) => ({ ...g, items: STICKERS.filter((s) => s.group === g.id) }));
  }

  window.Stickers = {
    list: STICKERS,
    groupsFor,
    register,
    art: { svg, sq, eye, blush, smile, shine, INK },
    byId: (id) => STICKERS.find((s) => s.id === id),
    image,
    add,
    remove,
  };
})();

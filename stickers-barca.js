/* =========================================================
   Stiker tema "Barça" (fan-made)
   Warna blaugrana & gaya bordir emas. Semua digambar sendiri (SVG):
   BUKAN lambang resmi FC Barcelona, tanpa logo sponsor/apparel.
   ========================================================= */
(function () {
  'use strict';

  const { svg, sq } = Stickers.art;
  const f = (n) => Math.round(n * 10) / 10;
  const NAVY = '#0b1f4d';
  const RED = '#a50044';
  const BLUE = '#004d98';
  const GOLD = '#edbb00';
  const BOLD = `font-family="'Arial Black', Arial, Helvetica, sans-serif" font-weight="900"`;
  const GOLD_GRAD = (id = 'gd') => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1a8"/><stop offset=".45" stop-color="#edbb00"/><stop offset="1" stop-color="#a9780a"/></linearGradient>`;
  const STITCH = '<pattern id="st" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="3" height="1" fill="#000" opacity=".16"/></pattern>';

  // Garis vertikal blaugrana di dalam clipPath #c
  const stripes = (x0, x1, y0, y1, w = 9) => {
    let out = '';
    const cols = [RED, BLUE];
    for (let x = x0, i = 0; x < x1; x += w, i++) out += `<rect x="${f(x)}" y="${y0}" width="${w + 0.2}" height="${y1 - y0}" fill="${cols[i % 2]}"/>`;
    return out;
  };

  function starPts(cx, cy, R, inner = 0.48) {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? R * inner : R;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      pts.push(`${f(cx + Math.cos(a) * r)},${f(cy + Math.sin(a) * r)}`);
    }
    return pts.join(' ');
  }

  // Bola sepak klasik (segilima hitam)
  const ball = (cx, cy, r, ink = '#1b1b1b', rim = ink) => {
    const pent = (x, y, R, rot) => {
      const p = [];
      for (let i = 0; i < 5; i++) {
        const a = rot - Math.PI / 2 + (i * 2 * Math.PI) / 5;
        p.push(`${f(x + Math.cos(a) * R)},${f(y + Math.sin(a) * R)}`);
      }
      return `<polygon points="${p.join(' ')}" fill="${ink}"/>`;
    };
    let edge = '';
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      edge += pent(cx + Math.cos(a) * r * 0.92, cy + Math.sin(a) * r * 0.92, r * 0.3, a + Math.PI);
      edge += `<path d="M${f(cx + Math.cos(a) * r * 0.33)} ${f(cy + Math.sin(a) * r * 0.33)}L${f(cx + Math.cos(a) * r * 0.66)} ${f(cy + Math.sin(a) * r * 0.66)}" stroke="${ink}" stroke-width="${f(r * 0.05)}"/>`;
    }
    return `<clipPath id="bc"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="#ffffff"/>
      <g clip-path="url(#bc)">${edge}${pent(cx, cy, r * 0.34, 0)}</g>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#bs)"/>
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${rim}" stroke-width="${f(r * 0.06)}"/>`;
  };
  const BALL_SHADE = '<radialGradient id="bs" cx=".35" cy=".3" r=".8"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".28"/></radialGradient>';

  const word = (txt, len, fill, stroke) =>
    svg('0 0 200 90', 400, 180, `<defs>${GOLD_GRAD()}</defs><text x="100" y="62" text-anchor="middle" ${BOLD} font-size="50" textLength="${len}" lengthAdjust="spacingAndGlyphs" fill="${fill}" stroke="${stroke}" stroke-width="11" stroke-linejoin="round" paint-order="stroke">${txt}</text>`);

  const GROUPS = [
    { id: 'bc-fan', name: 'Perlengkapan fans', theme: 'barca' },
    { id: 'bc-teks', name: 'Kata-kata', theme: 'barca' },
  ];

  const LIST = [
    {
      id: 'bc-badge', name: 'Lencana fans', group: 'bc-fan', ratio: 1,
      svg: sq(`<defs>${GOLD_GRAD()}${STITCH}${BALL_SHADE}<clipPath id="c"><circle cx="50" cy="50" r="29"/></clipPath>
          <path id="arc" d="M14 50A36 36 0 1 1 86 50A36 36 0 1 1 14 50"/></defs>
        <circle cx="50" cy="50" r="46" fill="url(#gd)" stroke="#8a6206" stroke-width="1.6"/>
        <circle cx="50" cy="50" r="46" fill="url(#st)"/>
        <circle cx="50" cy="50" r="42.5" fill="none" stroke="#8a6206" stroke-width=".9" stroke-dasharray="2 1.6"/>
        <text ${BOLD} font-size="8.2" fill="${NAVY}" letter-spacing="1.4"><textPath href="#arc" startOffset="1%">VISCA ★ BLAUGRANA ★ FORÇA ★</textPath></text>
        <circle cx="50" cy="50" r="30.5" fill="${NAVY}"/>
        <g clip-path="url(#c)">${stripes(20, 82, 20, 82, 8.4)}</g>
        <circle cx="50" cy="50" r="29" fill="url(#st)"/>
        <circle cx="50" cy="50" r="30" fill="none" stroke="${GOLD}" stroke-width="2"/>
        <polygon points="${starPts(50, 33, 8)}" fill="url(#gd)" stroke="#8a6206" stroke-width=".8"/>
        <g transform="translate(0 4)">${ball(50, 55, 12)}</g>`),
    },
    {
      id: 'bc-ball', name: 'Bola', group: 'bc-fan', ratio: 1,
      svg: sq(`<defs>${BALL_SHADE}</defs>${ball(50, 50, 44)}
        <ellipse cx="34" cy="28" rx="10" ry="5" fill="#fff" opacity=".7" transform="rotate(-35 34 28)"/>`),
    },
    {
      id: 'bc-jersey', name: 'Jersey 10', group: 'bc-fan', ratio: 1,
      svg: sq(`<defs>${GOLD_GRAD()}<clipPath id="c"><path d="M30 8L14 16L4 38L18 45L23 36V94H77V36L82 45L96 38L86 16L70 8C66 14 58 17 50 17C42 17 34 14 30 8Z"/></clipPath></defs>
        <g clip-path="url(#c)">${stripes(0, 100, 0, 100, 10)}</g>
        <path d="M30 8L14 16L4 38L18 45L23 36V94H77V36L82 45L96 38L86 16L70 8C66 14 58 17 50 17C42 17 34 14 30 8Z" fill="none" stroke="${NAVY}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M30 8C34 14 42 17 50 17C58 17 66 14 70 8" fill="none" stroke="${GOLD}" stroke-width="3"/>
        <text x="50" y="40" text-anchor="middle" ${BOLD} font-size="9" fill="url(#gd)" letter-spacing="1">KAMU</text>
        <text x="50" y="78" text-anchor="middle" ${BOLD} font-size="36" fill="url(#gd)" stroke="${NAVY}" stroke-width="1.4">10</text>`),
    },
    {
      id: 'bc-scarf', name: 'Syal', group: 'bc-fan', ratio: 60 / 140,
      svg: svg('0 0 140 60', 420, 180, `<defs><clipPath id="c"><rect x="14" y="10" width="112" height="34" rx="3"/></clipPath></defs>
        <g transform="rotate(-6 70 30)">
          <g clip-path="url(#c)">${stripes(14, 126, 10, 44, 8)}
            <rect x="34" y="16" width="72" height="22" fill="${NAVY}"/></g>
          <text x="70" y="32.5" text-anchor="middle" ${BOLD} font-size="11" fill="${GOLD}" letter-spacing=".6">VISCA BARÇA</text>
          <rect x="14" y="10" width="112" height="34" rx="3" fill="none" stroke="#0a1838" stroke-width="1.6"/>
          <g stroke-linecap="round" stroke-width="2.4">${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${5}  ${13 + i * 6}H14" stroke="${i % 2 ? BLUE : RED}"/><path d="M126 ${13 + i * 6}H135" stroke="${i % 2 ? BLUE : RED}"/>`).join('')}</g>
        </g>`),
    },
    {
      id: 'bc-pennant', name: 'Bendera kecil', group: 'bc-fan', ratio: 140 / 100,
      svg: svg('0 0 100 140', 200, 280, `<defs>${GOLD_GRAD()}<clipPath id="c"><path d="M14 14H86L50 124Z"/></clipPath></defs>
        <rect x="8" y="6" width="84" height="8" rx="4" fill="#8a6206"/>
        <g clip-path="url(#c)">${stripes(14, 86, 14, 124, 8)}</g>
        <path d="M14 14H86L50 124Z" fill="none" stroke="url(#gd)" stroke-width="3" stroke-linejoin="round"/>
        <polygon points="${starPts(50, 44, 14)}" fill="url(#gd)" stroke="#8a6206" stroke-width="1"/>
        <path d="M50 124V134" stroke="${GOLD}" stroke-width="2"/><circle cx="50" cy="136" r="3" fill="${GOLD}"/>`),
    },
    {
      id: 'bc-flag', name: 'Bendera Senyera', group: 'bc-fan', ratio: 100 / 120,
      svg: svg('0 0 120 100', 300, 250, `<defs><clipPath id="c"><path d="M14 12C40 4 70 22 112 12V66C70 76 40 58 14 66Z"/></clipPath></defs>
        <rect x="8" y="6" width="5" height="92" rx="2" fill="#6b4a2f"/><circle cx="10.5" cy="6" r="4" fill="${GOLD}"/>
        <g clip-path="url(#c)"><rect x="0" y="0" width="120" height="100" fill="#fcdd09"/>
          ${[0, 1, 2, 3].map((i) => `<path d="M0 ${f(14 + i * 13.5)}C40 ${f(8 + i * 13.5)} 70 ${f(26 + i * 13.5)} 120 ${f(16 + i * 13.5)}V${f(22.5 + i * 13.5)}C70 ${f(32.5 + i * 13.5)} 40 ${f(14.5 + i * 13.5)} 0 ${f(20.5 + i * 13.5)}Z" fill="#da121a"/>`).join('')}
          <path d="M14 12C40 4 70 22 112 12V40C70 50 40 32 14 40Z" fill="#fff" opacity=".12"/></g>
        <path d="M14 12C40 4 70 22 112 12V66C70 76 40 58 14 66Z" fill="none" stroke="#a57d00" stroke-width="1.4"/>`),
    },
    {
      id: 'bc-trophy', name: 'Piala', group: 'bc-fan', ratio: 1,
      svg: sq(`<defs>${GOLD_GRAD()}<linearGradient id="g2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a9780a"/><stop offset=".35" stop-color="#fff1a8"/><stop offset=".6" stop-color="#edbb00"/><stop offset="1" stop-color="#8a6206"/></linearGradient></defs>
        <path d="M30 18C14 18 12 34 18 42C22 48 30 50 34 50" fill="none" stroke="url(#g2)" stroke-width="6"/>
        <path d="M70 18C86 18 88 34 82 42C78 48 70 50 66 50" fill="none" stroke="url(#g2)" stroke-width="6"/>
        <path d="M26 10H74V30C74 48 64 58 50 58C36 58 26 48 26 30Z" fill="url(#g2)" stroke="#8a6206" stroke-width="1.6"/>
        <rect x="45" y="58" width="10" height="14" fill="url(#g2)"/>
        <path d="M34 72H66L70 82H30Z" fill="url(#g2)" stroke="#8a6206" stroke-width="1.4"/>
        <rect x="24" y="82" width="52" height="12" rx="2" fill="${NAVY}"/>
        <rect x="24" y="82" width="26" height="12" rx="2" fill="${RED}"/>
        <polygon points="${starPts(50, 30, 9)}" fill="#fff8d6"/>
        <ellipse cx="36" cy="22" rx="3" ry="9" fill="#fff" opacity=".55"/>`),
    },
    {
      id: 'bc-boot', name: 'Sepatu bola', group: 'bc-fan', ratio: 70 / 120,
      svg: svg('0 0 120 70', 360, 210, `<defs>${GOLD_GRAD()}<clipPath id="c"><path d="M10 50C10 40 14 30 22 24L44 10H58L62 26C72 30 92 32 108 38C114 40 116 46 114 52H12Z"/></clipPath></defs>
        <g clip-path="url(#c)">${stripes(0, 120, 0, 60, 12)}</g>
        <path d="M10 50C10 40 14 30 22 24L44 10H58L62 26C72 30 92 32 108 38C114 40 116 46 114 52H12Z" fill="none" stroke="${NAVY}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M44 18L66 30M48 14L70 27M40 22L62 34" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
        <rect x="8" y="50" width="108" height="7" rx="3" fill="${NAVY}"/>
        <g fill="url(#gd)">${[20, 36, 58, 80, 100].map((x) => `<rect x="${x}" y="57" width="7" height="7" rx="1.5"/>`).join('')}</g>`),
    },
    {
      id: 'bc-whistle', name: 'Peluit', group: 'bc-fan', ratio: 70 / 100,
      svg: svg('0 0 100 70', 300, 210, `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#9aa3ad"/><stop offset="1" stop-color="#e3e7eb"/></linearGradient></defs>
        <path d="M6 10C20 4 30 20 34 30" fill="none" stroke="${RED}" stroke-width="4" stroke-linecap="round"/>
        <path d="M34 26H88V40H62" fill="url(#s)" stroke="#4b5159" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="48" cy="44" r="18" fill="url(#s)" stroke="#4b5159" stroke-width="2"/>
        <circle cx="48" cy="44" r="7" fill="#4b5159" opacity=".5"/>
        <rect x="74" y="26" width="6" height="6" fill="#4b5159"/>`),
    },
    {
      id: 'bc-foam', name: 'Jari busa #1', group: 'bc-fan', ratio: 120 / 80,
      svg: svg('0 0 80 120', 200, 300, `<defs><clipPath id="c"><path d="M30 6C36 6 40 10 40 16V44H58C66 44 70 50 70 58V96C70 108 62 114 50 114H24C14 114 10 106 10 96V56C10 50 14 46 20 46V16C20 10 24 6 30 6Z"/></clipPath></defs>
        <g clip-path="url(#c)">${stripes(0, 80, 0, 120, 10)}</g>
        <path d="M30 6C36 6 40 10 40 16V44H58C66 44 70 50 70 58V96C70 108 62 114 50 114H24C14 114 10 106 10 96V56C10 50 14 46 20 46V16C20 10 24 6 30 6Z" fill="none" stroke="${NAVY}" stroke-width="2.6"/>
        <path d="M40 58H58M40 72H60M40 86H58" stroke="${NAVY}" stroke-width="2" stroke-linecap="round" opacity=".6"/>
        <text x="40" y="104" text-anchor="middle" ${BOLD} font-size="20" fill="${GOLD}" stroke="${NAVY}" stroke-width="3" paint-order="stroke">#1</text>`),
    },
    {
      id: 'bc-heart', name: 'Hati blaugrana', group: 'bc-fan', ratio: 1,
      svg: sq(`<defs>${GOLD_GRAD()}<clipPath id="c"><path d="M50 90C20 68 5 52 5 33C5 18 16 8 30 8C39 8 46 13 50 21C54 13 61 8 70 8C84 8 95 18 95 33C95 52 80 68 50 90Z"/></clipPath></defs>
        <g clip-path="url(#c)">${stripes(0, 100, 0, 100, 12)}<ellipse cx="28" cy="26" rx="12" ry="6" fill="#fff" opacity=".25" transform="rotate(-30 28 26)"/></g>
        <path d="M50 90C20 68 5 52 5 33C5 18 16 8 30 8C39 8 46 13 50 21C54 13 61 8 70 8C84 8 95 18 95 33C95 52 80 68 50 90Z" fill="none" stroke="url(#gd)" stroke-width="4"/>`),
    },
    {
      id: 'bc-star', name: 'Bintang bordir', group: 'bc-fan', ratio: 1,
      svg: sq(`<defs>${GOLD_GRAD()}${STITCH}</defs>
        <polygon points="${starPts(50, 53, 44)}" fill="url(#gd)" stroke="#8a6206" stroke-width="2" stroke-linejoin="round"/>
        <polygon points="${starPts(50, 53, 44)}" fill="url(#st)"/>
        <polygon points="${starPts(50, 53, 36)}" fill="none" stroke="#8a6206" stroke-width="1" stroke-dasharray="2.4 1.8"/>`),
    },
    {
      id: 'bc-bola', name: 'Si Bola', group: 'bc-fan', ratio: 1,
      svg: sq(`<defs>${BALL_SHADE}<clipPath id="c"><path d="M14 66C30 74 70 74 86 66L84 80C70 88 30 88 16 80Z"/></clipPath></defs>
        ${ball(50, 46, 38)}
        <ellipse cx="38" cy="46" rx="4.4" ry="5.6" fill="#1b1b1b"/><ellipse cx="62" cy="46" rx="4.4" ry="5.6" fill="#1b1b1b"/>
        <circle cx="36.6" cy="44" r="1.6" fill="#fff"/><circle cx="60.6" cy="44" r="1.6" fill="#fff"/>
        <ellipse cx="30" cy="56" rx="5" ry="3" fill="#ff7a93" opacity=".6"/><ellipse cx="70" cy="56" rx="5" ry="3" fill="#ff7a93" opacity=".6"/>
        <path d="M44 56Q50 62 56 56" stroke="#1b1b1b" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <g clip-path="url(#c)">${stripes(10, 90, 60, 90, 8)}</g>
        <path d="M14 66C30 74 70 74 86 66L84 80C70 88 30 88 16 80Z" fill="none" stroke="${NAVY}" stroke-width="1.6"/>
        <path d="M70 80L74 98L82 96L80 78Z" fill="${RED}" stroke="${NAVY}" stroke-width="1.4"/>
        <path d="M74 98V90M78 97V89" stroke="${BLUE}" stroke-width="1.6"/>`),
    },
    { id: 'bc-visca', name: 'Visca Barça!', group: 'bc-teks', ratio: 0.45, svg: word('VISCA BARÇA!', 188, 'url(#gd)', NAVY) },
    { id: 'bc-gol', name: 'Gooool!', group: 'bc-teks', ratio: 0.45, svg: word('GOOOL!', 176, '#ffffff', RED) },
    { id: 'bc-blaugrana', name: 'Blaugrana', group: 'bc-teks', ratio: 0.45, svg: word('BLAUGRANA', 186, '#ffffff', BLUE) },
    { id: 'bc-campio', name: 'Campions!', group: 'bc-teks', ratio: 0.45, svg: word('CAMPIONS!', 184, 'url(#gd)', RED) },
  ];

  Stickers.register(GROUPS, LIST);
  // Dipakai ulang oleh tema klub lain (stickers-madrid.js)
  Stickers.art.bola = { ball, BALL_SHADE, starPts, GOLD_GRAD, STITCH };
})();

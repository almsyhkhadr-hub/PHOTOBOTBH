/* =========================================================
   Stiker tema "Real Madrid" (fan-made)
   Warna putih, emas, navy & ungu dengan gaya bordir. Semua digambar
   sendiri (SVG): BUKAN lambang resmi Real Madrid CF, tanpa logo
   sponsor/apparel. Memakai helper bola dari stickers-barca.js.
   ========================================================= */
(function () {
  'use strict';

  const { svg, sq } = Stickers.art;
  const { ball, BALL_SHADE, starPts, GOLD_GRAD, STITCH } = Stickers.art.bola;
  const NAVY = '#13295c';
  const PURPLE = '#3d195b';
  const GOLD = '#d4a017';
  const BOLD = `font-family="'Arial Black', Arial, Helvetica, sans-serif" font-weight="900"`;
  const SILVER = '<linearGradient id="sv" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f98a3"/><stop offset=".35" stop-color="#ffffff"/><stop offset=".6" stop-color="#cfd5dc"/><stop offset="1" stop-color="#6c7580"/></linearGradient>';
  // Garis halus putih kaus
  const PIN = '<pattern id="pin" width="5" height="5" patternUnits="userSpaceOnUse"><rect width="5" height="5" fill="#ffffff"/><rect width="1" height="5" fill="#e6e9f1"/></pattern>';
  const SHIRT = 'M30 8L14 16L4 38L18 45L23 36V94H77V36L82 45L96 38L86 16L70 8C66 14 58 17 50 17C42 17 34 14 30 8Z';

  const word = (txt, len, fill, stroke) =>
    svg('0 0 200 90', 400, 180, `<defs>${GOLD_GRAD()}</defs><text x="100" y="62" text-anchor="middle" ${BOLD} font-size="50" textLength="${len}" lengthAdjust="spacingAndGlyphs" fill="${fill}" stroke="${stroke}" stroke-width="11" stroke-linejoin="round" paint-order="stroke">${txt}</text>`);

  const crown = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})">
      <path d="M10 64L6 22L28 40L50 12L72 40L94 22L90 64Z" fill="url(#gd)" stroke="#8a6206" stroke-width="2.4" stroke-linejoin="round"/>
      <rect x="9" y="60" width="82" height="14" rx="3" fill="url(#gd)" stroke="#8a6206" stroke-width="2.4"/>
      <circle cx="6" cy="22" r="5" fill="url(#gd)" stroke="#8a6206" stroke-width="2"/>
      <circle cx="50" cy="12" r="5" fill="url(#gd)" stroke="#8a6206" stroke-width="2"/>
      <circle cx="94" cy="22" r="5" fill="url(#gd)" stroke="#8a6206" stroke-width="2"/>
      <circle cx="30" cy="67" r="4.4" fill="${NAVY}"/><circle cx="50" cy="67" r="4.4" fill="#c8102e"/><circle cx="70" cy="67" r="4.4" fill="${PURPLE}"/>
      <path d="M22 54L48 26" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/></g>`;

  const GROUPS = [
    { id: 'rm-fan', name: 'Perlengkapan fans', theme: 'madrid' },
    { id: 'rm-teks', name: 'Kata-kata', theme: 'madrid' },
  ];

  const LIST = [
    {
      id: 'rm-badge', name: 'Lencana fans', group: 'rm-fan', ratio: 1,
      svg: sq(`<defs>${GOLD_GRAD()}${STITCH}${BALL_SHADE}${PIN}<path id="arc" d="M14 50A36 36 0 1 1 86 50A36 36 0 1 1 14 50"/></defs>
        <circle cx="50" cy="50" r="46" fill="url(#gd)" stroke="#8a6206" stroke-width="1.6"/>
        <circle cx="50" cy="50" r="46" fill="url(#st)"/>
        <circle cx="50" cy="50" r="42.5" fill="none" stroke="#8a6206" stroke-width=".9" stroke-dasharray="2 1.6"/>
        <text ${BOLD} font-size="8" fill="${NAVY}" letter-spacing="1.2"><textPath href="#arc" startOffset="1%">HALA MADRID ★ LOS BLANCOS ★</textPath></text>
        <circle cx="50" cy="50" r="31" fill="${NAVY}"/>
        <circle cx="50" cy="50" r="28.5" fill="url(#pin)"/>
        <circle cx="50" cy="50" r="29.5" fill="none" stroke="${GOLD}" stroke-width="1.8"/>
        <polygon points="${starPts(50, 33, 8)}" fill="url(#gd)" stroke="#8a6206" stroke-width=".8"/>
        <g transform="translate(0 4)">${ball(50, 55, 12, NAVY)}</g>`),
    },
    {
      id: 'rm-crown', name: 'Mahkota', group: 'rm-fan', ratio: 80 / 100,
      svg: svg('0 0 100 80', 250, 200, `<defs>${GOLD_GRAD()}</defs>${crown(0, 0, 1)}`),
    },
    {
      id: 'rm-ball', name: 'Bola emas', group: 'rm-fan', ratio: 1,
      svg: sq(`<defs>${BALL_SHADE}</defs>${ball(50, 50, 44, '#b8860b', '#8a6206')}
        <ellipse cx="34" cy="28" rx="10" ry="5" fill="#fff" opacity=".7" transform="rotate(-35 34 28)"/>`),
    },
    {
      id: 'rm-jersey', name: 'Jersey putih 10', group: 'rm-fan', ratio: 1,
      svg: sq(`<defs>${GOLD_GRAD()}${PIN}</defs>
        <path d="${SHIRT}" fill="url(#pin)" stroke="${NAVY}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M4 38L18 45L20 41L7 34Z" fill="${NAVY}"/><path d="M96 38L82 45L80 41L93 34Z" fill="${NAVY}"/>
        <path d="M30 8C34 14 42 17 50 17C58 17 66 14 70 8" fill="none" stroke="${NAVY}" stroke-width="4"/>
        <path d="M31 10C35 15 42 18.5 50 18.5C58 18.5 65 15 69 10" fill="none" stroke="${GOLD}" stroke-width="1.6"/>
        <path d="M23 90H77" stroke="${PURPLE}" stroke-width="3"/>
        <text x="50" y="40" text-anchor="middle" ${BOLD} font-size="9" fill="${NAVY}" letter-spacing="1">KAMU</text>
        <text x="50" y="78" text-anchor="middle" ${BOLD} font-size="36" fill="url(#gd)" stroke="${NAVY}" stroke-width="1.6">10</text>`),
    },
    {
      id: 'rm-scarf', name: 'Syal', group: 'rm-fan', ratio: 60 / 140,
      svg: svg('0 0 140 60', 420, 180, `<defs><clipPath id="c"><rect x="14" y="10" width="112" height="34" rx="3"/></clipPath></defs>
        <g transform="rotate(-6 70 30)">
          <g clip-path="url(#c)">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].map((i) => `<rect x="${14 + i * 8}" y="10" width="8.2" height="34" fill="${['#ffffff', NAVY, '#ffffff', PURPLE][i % 4]}"/>`).join('')}
            <rect x="32" y="16" width="76" height="22" fill="#ffffff"/>
            <rect x="32" y="16" width="76" height="22" fill="none" stroke="${GOLD}" stroke-width="1.4"/></g>
          <text x="70" y="32.5" text-anchor="middle" ${BOLD} font-size="10.5" fill="${NAVY}" letter-spacing=".5">HALA MADRID</text>
          <rect x="14" y="10" width="112" height="34" rx="3" fill="none" stroke="#9aa3b8" stroke-width="1.6"/>
          <g stroke-linecap="round" stroke-width="2.4">${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M5 ${13 + i * 6}H14" stroke="${i % 2 ? NAVY : PURPLE}"/><path d="M126 ${13 + i * 6}H135" stroke="${i % 2 ? NAVY : PURPLE}"/>`).join('')}</g>
        </g>`),
    },
    {
      id: 'rm-pennant', name: 'Bendera kecil', group: 'rm-fan', ratio: 140 / 100,
      svg: svg('0 0 100 140', 200, 280, `<defs>${GOLD_GRAD()}<clipPath id="c"><path d="M14 14H86L50 124Z"/></clipPath></defs>
        <rect x="8" y="6" width="84" height="8" rx="4" fill="#8a6206"/>
        <path d="M14 14H86L50 124Z" fill="#ffffff"/>
        <g clip-path="url(#c)"><rect x="0" y="74" width="100" height="10" fill="${NAVY}"/><rect x="0" y="84" width="100" height="8" fill="${PURPLE}"/></g>
        <path d="M14 14H86L50 124Z" fill="none" stroke="url(#gd)" stroke-width="3.4" stroke-linejoin="round"/>
        <polygon points="${starPts(50, 44, 15)}" fill="url(#gd)" stroke="#8a6206" stroke-width="1"/>
        <path d="M50 124V134" stroke="${GOLD}" stroke-width="2"/><circle cx="50" cy="136" r="3" fill="${GOLD}"/>`),
    },
    {
      id: 'rm-trophy', name: 'Piala perak', group: 'rm-fan', ratio: 1,
      svg: sq(`<defs>${SILVER}</defs>
        <path d="M30 18C14 18 12 34 18 42C22 48 30 50 34 50" fill="none" stroke="url(#sv)" stroke-width="6"/>
        <path d="M70 18C86 18 88 34 82 42C78 48 70 50 66 50" fill="none" stroke="url(#sv)" stroke-width="6"/>
        <path d="M26 10H74V30C74 48 64 58 50 58C36 58 26 48 26 30Z" fill="url(#sv)" stroke="#5d666f" stroke-width="1.6"/>
        <rect x="45" y="58" width="10" height="14" fill="url(#sv)"/>
        <path d="M34 72H66L70 82H30Z" fill="url(#sv)" stroke="#5d666f" stroke-width="1.4"/>
        <rect x="24" y="82" width="52" height="12" rx="2" fill="${NAVY}"/>
        <path d="M36 54L28 74L34 72L38 78L42 58Z" fill="#ffffff" stroke="${NAVY}" stroke-width="1"/>
        <path d="M64 54L72 74L66 72L62 78L58 58Z" fill="${PURPLE}" stroke="${NAVY}" stroke-width="1"/>
        <polygon points="${starPts(50, 30, 9)}" fill="#fff8d6" stroke="${GOLD}" stroke-width="1"/>
        <ellipse cx="36" cy="22" rx="3" ry="9" fill="#fff" opacity=".7"/>`),
    },
    {
      id: 'rm-heart', name: 'Hati putih', group: 'rm-fan', ratio: 1,
      svg: sq(`<defs>${GOLD_GRAD()}${PIN}<clipPath id="c"><path d="M50 90C20 68 5 52 5 33C5 18 16 8 30 8C39 8 46 13 50 21C54 13 61 8 70 8C84 8 95 18 95 33C95 52 80 68 50 90Z"/></clipPath></defs>
        <g clip-path="url(#c)"><rect width="100" height="100" fill="url(#pin)"/><rect y="56" width="100" height="10" fill="${NAVY}"/><rect y="66" width="100" height="8" fill="${PURPLE}"/></g>
        <path d="M50 90C20 68 5 52 5 33C5 18 16 8 30 8C39 8 46 13 50 21C54 13 61 8 70 8C84 8 95 18 95 33C95 52 80 68 50 90Z" fill="none" stroke="url(#gd)" stroke-width="4.4"/>
        <polygon points="${starPts(50, 37, 10)}" fill="url(#gd)" stroke="#8a6206" stroke-width=".8"/>`),
    },
    {
      id: 'rm-star', name: 'Bintang bordir', group: 'rm-fan', ratio: 1,
      svg: sq(`<defs>${GOLD_GRAD()}${STITCH}</defs>
        <polygon points="${starPts(50, 53, 44)}" fill="url(#gd)" stroke="${NAVY}" stroke-width="2.4" stroke-linejoin="round"/>
        <polygon points="${starPts(50, 53, 44)}" fill="url(#st)"/>
        <polygon points="${starPts(50, 53, 36)}" fill="none" stroke="${NAVY}" stroke-width="1" stroke-dasharray="2.4 1.8"/>`),
    },
    {
      id: 'rm-flag', name: 'Bendera putih', group: 'rm-fan', ratio: 100 / 120,
      svg: svg('0 0 120 100', 300, 250, `<defs>${GOLD_GRAD()}<clipPath id="c"><path d="M14 12C40 4 70 22 112 12V66C70 76 40 58 14 66Z"/></clipPath></defs>
        <rect x="8" y="6" width="5" height="92" rx="2" fill="#6b4a2f"/><circle cx="10.5" cy="6" r="4" fill="${GOLD}"/>
        <g clip-path="url(#c)"><rect width="120" height="100" fill="#ffffff"/>
          <path d="M0 52C40 46 70 64 120 54V62C70 72 40 54 0 60Z" fill="${NAVY}"/>
          <path d="M0 60C40 54 70 72 120 62V68C70 78 40 60 0 66Z" fill="${PURPLE}"/>
          <path d="M14 12C40 4 70 22 112 12V30C70 40 40 22 14 30Z" fill="#000" opacity=".04"/></g>
        <polygon points="${starPts(62, 34, 13)}" fill="url(#gd)" stroke="#8a6206" stroke-width="1"/>
        <path d="M14 12C40 4 70 22 112 12V66C70 76 40 58 14 66Z" fill="none" stroke="#9aa3b8" stroke-width="1.4"/>`),
    },
    {
      id: 'rm-foam', name: 'Jari busa #1', group: 'rm-fan', ratio: 120 / 80,
      svg: svg('0 0 80 120', 200, 300, `<defs>${GOLD_GRAD()}</defs>
        <path d="M30 6C36 6 40 10 40 16V44H58C66 44 70 50 70 58V96C70 108 62 114 50 114H24C14 114 10 106 10 96V56C10 50 14 46 20 46V16C20 10 24 6 30 6Z" fill="#ffffff" stroke="${NAVY}" stroke-width="2.6"/>
        <path d="M10 88H70V96C70 98 70 99 70 100H10Z" fill="${PURPLE}"/>
        <path d="M40 58H58M40 72H60" stroke="${NAVY}" stroke-width="2" stroke-linecap="round" opacity=".5"/>
        <text x="40" y="84" text-anchor="middle" ${BOLD} font-size="20" fill="url(#gd)" stroke="${NAVY}" stroke-width="3" paint-order="stroke">#1</text>`),
    },
    {
      id: 'rm-pangeran', name: 'Pangeran Bola', group: 'rm-fan', ratio: 1,
      svg: sq(`<defs>${GOLD_GRAD()}${BALL_SHADE}</defs>
        <path d="M18 60C10 80 14 96 24 98H76C86 96 90 80 82 60Z" fill="${PURPLE}"/>
        <path d="M22 64C18 78 20 90 26 94" stroke="#6a3a96" stroke-width="2" fill="none"/>
        ${ball(50, 54, 34, NAVY)}
        <ellipse cx="40" cy="54" rx="4" ry="5" fill="#1b1b1b"/><ellipse cx="60" cy="54" rx="4" ry="5" fill="#1b1b1b"/>
        <circle cx="38.8" cy="52.2" r="1.5" fill="#fff"/><circle cx="58.8" cy="52.2" r="1.5" fill="#fff"/>
        <ellipse cx="33" cy="63" rx="4.6" ry="2.8" fill="#ff7a93" opacity=".6"/><ellipse cx="67" cy="63" rx="4.6" ry="2.8" fill="#ff7a93" opacity=".6"/>
        <path d="M45 63Q50 68 55 63" stroke="#1b1b1b" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        ${crown(30, 4, 0.4)}`),
    },
    { id: 'rm-hala', name: '¡Hala Madrid!', group: 'rm-teks', ratio: 0.45, svg: word('¡HALA MADRID!', 190, 'url(#gd)', NAVY) },
    { id: 'rm-blancos', name: 'Los Blancos', group: 'rm-teks', ratio: 0.45, svg: word('LOS BLANCOS', 188, '#ffffff', NAVY) },
    { id: 'rm-vamos', name: '¡Vamos!', group: 'rm-teks', ratio: 0.45, svg: word('¡VAMOS!', 172, '#ffffff', PURPLE) },
    { id: 'rm-golazo', name: 'Golazo!', group: 'rm-teks', ratio: 0.45, svg: word('GOLAZO!', 178, 'url(#gd)', PURPLE) },
  ];

  Stickers.register(GROUPS, LIST);
})();

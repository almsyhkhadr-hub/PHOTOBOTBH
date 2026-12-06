/* =========================================================
   Stiker 3 tema romance: Surat Cinta (vintage), Manis Pink (imut),
   Neon Cinta (lampu neon). Semua digambar sendiri (SVG), termasuk
   pasangan kelinci & beruang orisinal.
   ========================================================= */
(function () {
  'use strict';

  const { svg, sq } = Stickers.art;
  const f = (n) => Math.round(n * 10) / 10;
  const BOLD = `font-family="'Arial Black', Arial, Helvetica, sans-serif" font-weight="900"`;
  const SERIF = 'font-family="Georgia, \'Times New Roman\', serif"';
  const HEART = (cx, cy, s) => {
    const k = s / 34;
    const p = (x, y) => `${f(cx + (x - 50) * k)} ${f(cy + (y - 50) * k)}`;
    return `M${p(50, 74)}C${p(26, 58)} ${p(18, 46)} ${p(18, 36)}C${p(18, 27)} ${p(25, 21)} ${p(33, 21)}C${p(41, 21)} ${p(47, 26)} ${p(50, 32)}C${p(53, 26)} ${p(59, 21)} ${p(67, 21)}C${p(75, 21)} ${p(82, 27)} ${p(82, 36)}C${p(82, 46)} ${p(74, 58)} ${p(50, 74)}Z`;
  };
  const shine = (x, y, rx, ry, rot, op = 0.75) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${op}" transform="rotate(${rot} ${x} ${y})"/>`;
  // Cahaya neon (blur + inti putih)
  const GLOW = '<filter id="g" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="2.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
  const neon = (d, color, w = 4) => `<g filter="url(#g)" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="${d}" stroke="${color}" stroke-width="${w}"/><path d="${d}" stroke="#fff" stroke-width="${f(w * 0.36)}" opacity=".9"/></g>`;

  const word = (txt, len, fill, stroke, extra = '') =>
    svg('0 0 200 90', 400, 180, `${extra}<text x="100" y="62" text-anchor="middle" ${BOLD} font-size="50" textLength="${len}" lengthAdjust="spacingAndGlyphs" fill="${fill}" stroke="${stroke}" stroke-width="11" stroke-linejoin="round" paint-order="stroke">${txt}</text>`);

  // Wajah imut (mata, pipi, senyum)
  const face = (x, y, gap = 10, ink = '#3a2230') => `
    <ellipse cx="${x - gap}" cy="${y}" rx="2.8" ry="3.4" fill="${ink}"/><ellipse cx="${x + gap}" cy="${y}" rx="2.8" ry="3.4" fill="${ink}"/>
    <circle cx="${x - gap - 0.9}" cy="${y - 1.2}" r="1" fill="#fff"/><circle cx="${x + gap - 0.9}" cy="${y - 1.2}" r="1" fill="#fff"/>
    <ellipse cx="${x - gap - 5}" cy="${y + 6}" rx="4.4" ry="2.6" fill="#ff7aa8" opacity=".6"/><ellipse cx="${x + gap + 5}" cy="${y + 6}" rx="4.4" ry="2.6" fill="#ff7aa8" opacity=".6"/>
    <path d="M${x - 3} ${y + 5}Q${x} ${y + 8} ${x + 3} ${y + 5}" stroke="${ink}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;

  const GROUPS = [
    { id: 'rc-vintage', name: 'Surat & bunga', theme: 'surat' },
    { id: 'rc-manis', name: 'Imut & manis', theme: 'manis' },
    { id: 'rc-neon', name: 'Lampu neon', theme: 'neon' },
    { id: 'rc-kata', name: 'Kata cinta', theme: ['surat', 'manis', 'neon'] },
  ];

  const LIST = [
    /* ---------- Surat Cinta (vintage) ---------- */
    {
      id: 'rc-seal', name: 'Segel lilin', group: 'rc-vintage', ratio: 1,
      svg: sq(`<defs><radialGradient id="w" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#e0506a"/><stop offset=".6" stop-color="#a3142f"/><stop offset="1" stop-color="#6b0a1d"/></radialGradient></defs>
        <path d="M50 6C60 6 64 12 72 12C82 14 86 22 90 30C96 40 92 48 94 56C96 68 88 76 80 82C72 90 62 94 50 94C38 94 30 90 22 84C12 76 6 68 8 56C10 48 4 40 10 30C14 22 20 14 30 12C38 10 42 6 50 6Z" fill="url(#w)"/>
        <circle cx="50" cy="50" r="30" fill="#8c1027" opacity=".5"/>
        <circle cx="50" cy="50" r="30" fill="none" stroke="#c9364f" stroke-width="2.2"/>
        <circle cx="50" cy="50" r="25" fill="none" stroke="#7a0c22" stroke-width="1" opacity=".7"/>
        <path d="${HEART(50, 51, 17)}" fill="#bf2240" stroke="#ec7d90" stroke-width="1.6"/>
        ${shine(34, 26, 9, 4, -35, 0.45)}`),
    },
    {
      id: 'rc-stamp', name: 'Perangko cinta', group: 'rc-vintage', ratio: 100 / 80,
      svg: svg('0 0 80 100', 200, 250, `<defs><mask id="m"><rect width="80" height="100" fill="#fff"/>
          ${Array.from({ length: 10 }, (_, i) => `<circle cx="${4 + i * 8}" cy="2" r="2.6" fill="#000"/><circle cx="${4 + i * 8}" cy="98" r="2.6" fill="#000"/>`).join('')}
          ${Array.from({ length: 12 }, (_, i) => `<circle cx="2" cy="${6 + i * 8}" r="2.6" fill="#000"/><circle cx="78" cy="${6 + i * 8}" r="2.6" fill="#000"/>`).join('')}</mask></defs>
        <rect x="1" y="1" width="78" height="98" fill="#fffaf0" mask="url(#m)"/>
        <rect x="10" y="10" width="60" height="66" fill="#e8c4c0"/>
        <path d="M10 60C24 50 40 66 56 54C62 50 66 52 70 54V76H10Z" fill="#c98a8f"/>
        <path d="${HEART(40, 38, 15)}" fill="#a3142f"/>
        <path d="M22 66C24 58 28 56 30 50M30 50C26 48 24 44 26 42C30 44 31 47 30 50Z" stroke="#5f7a4a" stroke-width="1.4" fill="#7f9a63"/>
        <text x="40" y="88" text-anchor="middle" ${SERIF} font-weight="700" font-size="8.5" letter-spacing="1" fill="#6e1f2f">POS CINTA</text>
        <text x="66" y="20" text-anchor="end" ${SERIF} font-weight="700" font-size="8" fill="#6e1f2f">♥ 14</text>`),
    },
    {
      id: 'rc-bouquet', name: 'Bunga kering', group: 'rc-vintage', ratio: 120 / 100,
      svg: svg('0 0 100 120', 250, 300, `<g stroke-linecap="round">
          ${[[50, 30, -2], [38, 34, -14], [62, 32, 12], [30, 44, -24], [70, 42, 22], [46, 22, -6], [58, 20, 8]].map(([x, y]) => `<path d="M50 96L${x} ${y}" stroke="#7c6a48" stroke-width="1.4"/>`).join('')}
        </g>
        ${[[38, 34], [30, 44], [58, 20]].map(([x, y]) => [0, 1, 2, 3, 4].map((k) => `<ellipse cx="${x}" cy="${y - k * 3.2}" rx="2.2" ry="3" fill="#9b84c4"/>`).join('')).join('')}
        ${[[62, 32], [70, 42], [46, 22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.5" fill="#c97f86"/><circle cx="${x}" cy="${y}" r="4" fill="#b3606a"/><path d="M${x - 3} ${y}Q${x} ${y - 3} ${x + 3} ${y}" stroke="#8e3f49" stroke-width="1" fill="none"/>`).join('')}
        ${Array.from({ length: 14 }, (_, i) => `<circle cx="${f(36 + ((i * 37) % 30))}" cy="${f(14 + ((i * 23) % 30))}" r="1.8" fill="#fffaf0" stroke="#d9cdb6" stroke-width=".5"/>`).join('')}
        <path d="M50 30C46 40 44 48 46 56" stroke="#6f8a4e" stroke-width="1.6" fill="none"/>
        <path d="M30 60L50 116L70 60Z" fill="#c9a77c" stroke="#9c7a4c" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M30 60L42 92M70 60L58 92" stroke="#b08d60" stroke-width="1"/>
        <path d="M40 78C44 74 56 74 60 78M50 77C44 70 36 70 38 76C40 80 46 79 50 77C54 79 60 80 62 76C64 70 56 70 50 77ZM48 78L42 92M52 78L58 92" stroke="#e9dfc9" stroke-width="1.8" fill="none"/>`),
    },
    {
      id: 'rc-rose', name: 'Mawar', group: 'rc-vintage', ratio: 120 / 80,
      svg: svg('0 0 80 120', 200, 300, `<defs><radialGradient id="r" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#e0506a"/><stop offset="1" stop-color="#8c1027"/></radialGradient></defs>
        <path d="M40 50C40 70 36 90 38 116" stroke="#4f7a3a" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M39 78C28 70 18 72 14 78C22 84 32 84 39 78Z" fill="#6f9a4e" stroke="#4f7a3a" stroke-width="1"/>
        <path d="M38 94C48 86 60 88 64 94C56 100 46 100 38 94Z" fill="#6f9a4e" stroke="#4f7a3a" stroke-width="1"/>
        <path d="M14 30C12 16 26 6 40 8C54 6 68 16 66 30C66 46 54 56 40 56C26 56 14 46 14 30Z" fill="url(#r)"/>
        <path d="M22 30C22 20 32 14 40 16C50 14 58 22 56 32C54 42 46 46 40 46C32 46 24 40 22 30Z" fill="none" stroke="#6b0a1d" stroke-width="1.6"/>
        <path d="M30 30C30 24 36 20 42 22C48 22 50 28 48 32C46 36 40 38 36 34C33 31 36 27 40 28" fill="none" stroke="#6b0a1d" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M14 30C10 40 16 52 28 54M66 30C70 40 64 52 52 54" fill="none" stroke="#7a0c22" stroke-width="1.4"/>
        ${shine(28, 20, 6, 3, -30, 0.35)}`),
    },
    {
      id: 'rc-key', name: 'Kunci hati', group: 'rc-vintage', ratio: 60 / 120,
      svg: svg('0 0 120 60', 360, 180, `<defs><linearGradient id="k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3d98a"/><stop offset=".5" stop-color="#c99a3a"/><stop offset="1" stop-color="#8a6420"/></linearGradient></defs>
        <path d="${HEART(26, 30, 22)}" fill="none" stroke="url(#k)" stroke-width="5"/>
        <path d="${HEART(26, 30, 9)}" fill="url(#k)"/>
        <rect x="44" y="27" width="66" height="7" rx="3" fill="url(#k)" stroke="#7a5418" stroke-width="1"/>
        <path d="M92 34V46H98V40H102V48H108V34Z" fill="url(#k)" stroke="#7a5418" stroke-width="1"/>
        <circle cx="50" cy="30.5" r="5" fill="url(#k)" stroke="#7a5418" stroke-width="1"/>`),
    },
    {
      id: 'rc-envelope', name: 'Amplop bersegel', group: 'rc-vintage', ratio: 80 / 120,
      svg: svg('0 0 120 80', 360, 240, `<rect x="6" y="8" width="108" height="66" rx="3" fill="#f4e7d2" stroke="#b39a78" stroke-width="1.6"/>
        <path d="M6 74L60 40L114 74" fill="none" stroke="#c9b08c" stroke-width="1.4"/>
        <path d="M6 8L60 48L114 8" fill="#efdfc4" stroke="#b39a78" stroke-width="1.6" stroke-linejoin="round"/>
        <circle cx="60" cy="47" r="11" fill="#a3142f"/><circle cx="60" cy="47" r="8" fill="none" stroke="#d24a62" stroke-width="1.2"/>
        <path d="${HEART(60, 47.5, 6.5)}" fill="#d24a62"/>
        <text x="88" y="66" text-anchor="middle" font-family="'Segoe Script','Brush Script MT',cursive" font-size="9" fill="#6e1f2f">untukmu</text>`),
    },

    /* ---------- Manis Pink (imut) ---------- */
    {
      id: 'rc-bear', name: 'Beruang Stroberi', group: 'rc-manis', ratio: 1,
      svg: sq(`<defs><radialGradient id="b" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#fff0e8"/><stop offset="1" stop-color="#f4c9c0"/></radialGradient></defs>
        <g stroke="#c98d86" stroke-width="2">
          <circle cx="26" cy="20" r="11" fill="url(#b)"/><circle cx="74" cy="20" r="11" fill="url(#b)"/>
          <ellipse cx="50" cy="80" rx="27" ry="18" fill="url(#b)"/>
          <circle cx="50" cy="44" r="27" fill="url(#b)"/>
        </g>
        <circle cx="26" cy="20" r="5.5" fill="#ffb3c8"/><circle cx="74" cy="20" r="5.5" fill="#ffb3c8"/>
        <ellipse cx="50" cy="54" rx="10" ry="7" fill="#fff6f2"/>
        <ellipse cx="50" cy="51" rx="3.4" ry="2.4" fill="#3a2230"/>
        ${face(50, 44, 12)}
        <path d="${HEART(50, 80, 15)}" fill="#ff4f7b" stroke="#c9284f" stroke-width="1.6"/>
        <ellipse cx="34" cy="80" rx="7" ry="6" fill="url(#b)" stroke="#c98d86" stroke-width="1.6"/><ellipse cx="66" cy="80" rx="7" ry="6" fill="url(#b)" stroke="#c98d86" stroke-width="1.6"/>
        <path d="M40 12C44 6 48 6 50 10C52 6 56 6 60 12C55 14 52 13 50 11C48 13 45 14 40 12Z" fill="#ff8fb5"/>
        ${shine(44, 76, 3, 1.8, -30, 0.8)}`),
    },
    {
      id: 'rc-bunny', name: 'Kelinci Lavender', group: 'rc-manis', ratio: 1,
      svg: sq(`<defs><radialGradient id="b" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#f6f0ff"/><stop offset="1" stop-color="#d9c8f5"/></radialGradient></defs>
        <g stroke="#a993cf" stroke-width="2">
          <path d="M36 30C30 18 30 4 36 3C42 2 44 16 44 28Z" fill="url(#b)"/>
          <path d="M58 26C62 14 72 6 80 10C84 14 74 24 66 30Z" fill="url(#b)"/>
          <ellipse cx="50" cy="82" rx="25" ry="16" fill="url(#b)"/>
          <ellipse cx="50" cy="48" rx="27" ry="24" fill="url(#b)"/>
        </g>
        <path d="M37 26C34 18 34 10 36 8C39 10 40 18 41 26Z" fill="#ffc4da"/>
        ${face(50, 48, 11)}
        <path d="M47 52L50 55L53 52" stroke="#3a2230" stroke-width="1.4" fill="none" stroke-linecap="round"/>
        <path d="${HEART(50, 82, 13)}" fill="#ff8fbf" stroke="#d9578e" stroke-width="1.6"/>
        <ellipse cx="35" cy="82" rx="6.5" ry="5.5" fill="url(#b)" stroke="#a993cf" stroke-width="1.6"/><ellipse cx="65" cy="82" rx="6.5" ry="5.5" fill="url(#b)" stroke="#a993cf" stroke-width="1.6"/>
        <path d="M60 28C64 24 70 26 70 30C66 32 62 31 60 28ZM60 28C58 23 52 23 52 28C55 30 58 30 60 28Z" fill="#ff8fb5" stroke="#d9578e" stroke-width="1"/>`),
    },
    {
      id: 'rc-bow', name: 'Pita pink', group: 'rc-manis', ratio: 70 / 120,
      svg: svg('0 0 120 70', 360, 210, `<defs><linearGradient id="p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc2dc"/><stop offset="1" stop-color="#ff6fa8"/></linearGradient></defs>
        <path d="M54 34L40 66L48 64L52 70L60 40Z" fill="#ff7fb2" stroke="#d9578e" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M66 34L80 66L72 64L68 70L60 40Z" fill="#ff7fb2" stroke="#d9578e" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M60 32C48 16 20 6 10 16C2 26 8 48 26 50C40 52 52 42 60 34Z" fill="url(#p)" stroke="#d9578e" stroke-width="2"/>
        <path d="M60 32C72 16 100 6 110 16C118 26 112 48 94 50C80 52 68 42 60 34Z" fill="url(#p)" stroke="#d9578e" stroke-width="2"/>
        <path d="M22 22C30 20 42 26 50 32M98 22C90 20 78 26 70 32" stroke="#ffe3ef" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <rect x="52" y="24" width="16" height="20" rx="6" fill="#ff8fbf" stroke="#d9578e" stroke-width="2"/>
        ${shine(57, 29, 2.4, 4, 0, 0.7)}`),
    },
    {
      id: 'rc-balloon', name: 'Balon hati', group: 'rc-manis', ratio: 130 / 90,
      svg: svg('0 0 90 130', 225, 325, `<defs><radialGradient id="a" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ffd0e3"/><stop offset="1" stop-color="#ff5f9e"/></radialGradient>
          <radialGradient id="b" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff9aa8"/><stop offset="1" stop-color="#e8334f"/></radialGradient>
          <radialGradient id="c" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#efe4ff"/><stop offset="1" stop-color="#b79cff"/></radialGradient></defs>
        <path d="M24 56C30 80 40 100 46 126M66 46C60 76 50 100 46 126M46 40C44 70 46 100 46 126" stroke="#b58aa0" stroke-width="1.2" fill="none"/>
        <path d="${HEART(24, 40, 24)}" fill="url(#c)"/>
        <path d="${HEART(66, 32, 24)}" fill="url(#b)"/>
        <path d="${HEART(46, 22, 26)}" fill="url(#a)"/>
        ${shine(36, 12, 4, 2.2, -35, 0.8)}${shine(58, 22, 3.6, 2, -35, 0.7)}${shine(16, 32, 3.4, 2, -35, 0.7)}
        <path d="M43 126L46 120L49 126Z" fill="#ff5f9e"/>`),
    },
    {
      id: 'rc-letter', name: 'Surat pink', group: 'rc-manis', ratio: 80 / 110,
      svg: svg('0 0 110 80', 330, 240, `<rect x="6" y="8" width="98" height="64" rx="6" fill="#ffe3ef" stroke="#e0679c" stroke-width="2"/>
        <path d="M6 14L55 46L104 14" fill="none" stroke="#e0679c" stroke-width="2" stroke-linejoin="round"/>
        <path d="${HEART(55, 46, 11)}" fill="#ff4f7b" stroke="#ffffff" stroke-width="1.6"/>
        <text x="80" y="66" text-anchor="middle" ${BOLD} font-size="8" fill="#e0679c">for you</text>`),
    },
    {
      id: 'rc-candy', name: 'Permen hati', group: 'rc-manis', ratio: 1,
      svg: sq(`<path d="${HEART(50, 52, 40)}" fill="#b8f0d8" stroke="#7fcfae" stroke-width="2.4"/>
        <path d="${HEART(50, 52, 33)}" fill="none" stroke="#fff" stroke-width="1.6" opacity=".7"/>
        <text x="50" y="50" text-anchor="middle" ${BOLD} font-size="13" fill="#e0457b" transform="rotate(-6 50 46)">LUV</text>
        <text x="50" y="64" text-anchor="middle" ${BOLD} font-size="13" fill="#e0457b" transform="rotate(-6 50 60)">U</text>
        ${shine(28, 30, 6, 3, -40, 0.7)}`),
    },
    {
      id: 'rc-strawberry', name: 'Stroberi', group: 'rc-manis', ratio: 1,
      svg: sq(`<defs><radialGradient id="s" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#ff8a9c"/><stop offset="1" stop-color="#e0213f"/></radialGradient></defs>
        <path d="M50 94C30 84 14 62 16 42C18 28 30 22 50 22C70 22 82 28 84 42C86 62 70 84 50 94Z" fill="url(#s)" stroke="#b3122e" stroke-width="2"/>
        <g fill="#ffe9a8">${[[34, 40], [50, 36], [66, 40], [28, 56], [44, 52], [58, 54], [72, 56], [38, 68], [54, 70], [64, 68], [48, 82]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.6" ry="2.4"/>`).join('')}</g>
        <path d="M50 26L38 12L46 18L50 6L54 18L62 12L50 26Z" fill="#5fb44a" stroke="#3f8a33" stroke-width="1.4" stroke-linejoin="round"/>
        ${face(50, 50, 10)}
        ${shine(30, 34, 5, 2.6, -35, 0.6)}`),
    },

    /* ---------- Neon Cinta ---------- */
    { id: 'rc-nheart', name: 'Neon hati', group: 'rc-neon', ratio: 1, svg: sq(`<defs>${GLOW}</defs>${neon(HEART(50, 52, 38), '#ff3ea5', 5)}`) },
    {
      id: 'rc-nlips', name: 'Neon bibir', group: 'rc-neon', ratio: 80 / 120,
      svg: svg('0 0 120 80', 360, 240, `<defs>${GLOW}</defs>${neon('M10 40C24 22 40 18 52 26C56 28 58 28 60 26C62 28 64 28 68 26C80 18 96 22 110 40C96 60 80 68 60 68C40 68 24 60 10 40Z', '#ff2e5b', 4.5)}${neon('M14 40C36 44 84 44 106 40', '#ff2e5b', 3)}`),
    },
    {
      id: 'rc-narrow', name: 'Neon panah cinta', group: 'rc-neon', ratio: 90 / 140,
      svg: svg('0 0 140 90', 420, 270, `<defs>${GLOW}</defs>${neon(HEART(70, 46, 34), '#ff5fd2', 4.5)}${neon('M10 76L130 14', '#ffd23f', 3.4)}${neon('M118 12L132 13L126 26M14 66L8 80L22 78', '#ffd23f', 3)}`),
    },
    {
      id: 'rc-nmoon', name: 'Neon bulan', group: 'rc-neon', ratio: 1,
      svg: sq(`<defs>${GLOW}</defs>${neon('M62 12C42 14 26 30 26 52C26 74 44 90 66 88C52 82 42 68 42 52C42 34 50 20 62 12Z', '#ffd23f', 4.5)}${neon('M76 26L78 32L84 34L78 36L76 42L74 36L68 34L74 32Z', '#7fe6ff', 2.6)}`),
    },
    {
      id: 'rc-nstar', name: 'Neon bintang', group: 'rc-neon', ratio: 1,
      svg: sq(`<defs>${GLOW}</defs>${neon('M50 10L60 38L90 38L66 56L75 86L50 68L25 86L34 56L10 38L40 38Z', '#7fe6ff', 4.5)}`),
    },
    {
      id: 'rc-nxo', name: 'Neon XO', group: 'rc-neon', ratio: 80 / 140,
      svg: svg('0 0 140 80', 420, 240, `<defs>${GLOW}</defs>${neon('M16 16L54 64M54 16L16 64', '#b44dff', 5)}${neon('M100 14C114 14 124 26 124 40C124 54 114 66 100 66C86 66 76 54 76 40C76 26 86 14 100 14Z', '#ff3ea5', 5)}`),
    },

    /* ---------- Kata cinta ---------- */
    { id: 'rc-iloveu', name: 'I love U', group: 'rc-kata', ratio: 0.45, svg: word('I ♥ U', 150, '#ff4f7b', '#ffffff') },
    { id: 'rc-sayang', name: 'Sayang', group: 'rc-kata', ratio: 0.45, svg: word('SAYANG', 176, '#ffffff', '#e0457b') },
    { id: 'rc-xoxo', name: 'XOXO', group: 'rc-kata', ratio: 0.45, svg: word('XOXO', 168, '#ff8fbf', '#7a2a52') },
    { id: 'rc-forever', name: 'Forever', group: 'rc-kata', ratio: 0.45, svg: word('FOREVER', 182, '#a3142f', '#fffaf0') },
    { id: 'rc-bucin', name: 'Bucin!', group: 'rc-kata', ratio: 0.45, svg: word('BUCIN!', 170, '#ffd23f', '#e0457b') },
    { id: 'rc-kamuaku', name: 'Kamu & aku', group: 'rc-kata', ratio: 0.45, svg: word('KAMU &amp; AKU', 188, '#ffffff', '#b44dff') },
  ];

  Stickers.register(GROUPS, LIST);
})();

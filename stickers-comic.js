/* =========================================================
   Stiker tema "Komik Jagoan"
   Semua karakter & hiasan orisinal (SVG buatan sendiri),
   bukan karakter resmi dari komik/film mana pun.
   ========================================================= */
(function () {
  'use strict';

  const { svg, sq, eye, blush, smile, shine } = Stickers.art;
  const K = '#14141f'; // tinta komik
  const f = (n) => Math.round(n * 10) / 10;
  const SHOUT = `font-family="Impact, 'Arial Black', Arial, Helvetica, sans-serif" font-weight="900"`;

  // Ledakan bergerigi (titik luar sedikit acak tapi tetap)
  const JIT = [1, 0.84, 1.06, 0.9, 0.97, 0.8, 1.08, 0.88, 1, 0.83, 1.04, 0.93, 0.95, 0.86, 1.07, 0.9];
  function burst(cx, cy, rx, ry, n, inner, rot = 0) {
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + (i * Math.PI) / n;
      const k = i % 2 ? inner * (0.92 + JIT[(i + 5) % JIT.length] * 0.08) : JIT[i % JIT.length];
      pts.push(`${f(cx + Math.cos(a) * rx * k)},${f(cy + Math.sin(a) * ry * k)}`);
    }
    return pts.join(' ');
  }

  // Jaring laba-laba di sudut kiri atas
  function webPath() {
    const o = 5, R = 93;
    const angles = [0, 16, 32, 47, 62, 77, 90].map((d) => (d * Math.PI) / 180);
    let d = '';
    angles.forEach((a) => { d += `M${o} ${o}L${f(o + Math.cos(a) * R)} ${f(o + Math.sin(a) * R)}`; });
    [17, 34, 51, 68, 85].forEach((r) => {
      angles.slice(0, -1).forEach((a0, i) => {
        const a1 = angles[i + 1];
        const am = (a0 + a1) / 2;
        if (i === 0) d += `M${f(o + Math.cos(a0) * r)} ${f(o + Math.sin(a0) * r)}`;
        d += `Q${f(o + Math.cos(am) * r * 0.86)} ${f(o + Math.sin(am) * r * 0.86)} ${f(o + Math.cos(a1) * r)} ${f(o + Math.sin(a1) * r)}`;
      });
    });
    return d;
  }

  // Garis tebal bertepi (lengan, kaki, tali)
  const limb = (d, color, w = 10) =>
    `<path d="${d}" stroke="${K}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" stroke="${color}" stroke-width="${w - 5}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

  const shoutBurst = (txt, len, fill, inner, color, outline, rot) =>
    svg('0 0 120 100', 360, 300, `
      <polygon points="${burst(60, 50, 57, 47, 13, 0.72)}" fill="${fill}" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>
      <polygon points="${burst(60, 50, 44, 35, 13, 0.78, 0.2)}" fill="${inner}"/>
      <text x="60" y="64" text-anchor="middle" ${SHOUT} font-size="38" textLength="${len}" lengthAdjust="spacingAndGlyphs" fill="${color}" stroke="${outline}" stroke-width="7" stroke-linejoin="round" paint-order="stroke" transform="rotate(${rot} 60 52)">${txt}</text>`);

  const balloon = (txt, len, fill, color) =>
    svg('0 0 120 100', 360, 300, `
      <path d="M60 7C91 7 115 23 115 43C115 63 93 77 65 77L46 96L50 76C25 72 5 60 5 43C5 23 29 7 60 7Z" fill="${fill}" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>
      ${shine(30, 22, 9, 3.5, -20, 0.6)}
      <text x="60" y="56" text-anchor="middle" ${SHOUT} font-size="34" textLength="${len}" lengthAdjust="spacingAndGlyphs" fill="${color}" transform="rotate(-4 60 45)">${txt}</text>`);

  const GROUPS = [
    { id: 'komik-karakter', name: 'Karakter jagoan', theme: 'comic' },
    { id: 'komik-hiasan', name: 'Hiasan komik', theme: 'comic' },
    { id: 'komik-teks', name: 'Kata-kata komik', theme: 'comic' },
  ];

  const LIST = [
    /* ---------- Karakter jagoan (orisinal) ---------- */
    {
      id: 'hero-kid', name: 'Kilat Cilik', group: 'komik-karakter', ratio: 1,
      svg: sq(`<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5ff0e0"/><stop offset="1" stop-color="#14a093"/></linearGradient><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffa24a"/><stop offset="1" stop-color="#e2560e"/></linearGradient></defs>
        <g stroke="${K}" stroke-width="3.5" stroke-linejoin="round">
          <path d="M35 56C27 70 20 84 13 97H87C80 84 73 70 65 56Z" fill="url(#c)"/>
          <rect x="38" y="80" width="10" height="16" rx="4" fill="#14a093"/>
          <rect x="52" y="80" width="10" height="16" rx="4" fill="#14a093"/>
          <rect x="36.5" y="89" width="13" height="8" rx="3.5" fill="#6b3fd4"/>
          <rect x="50.5" y="89" width="13" height="8" rx="3.5" fill="#6b3fd4"/>
          <rect x="34" y="53" width="32" height="34" rx="12" fill="url(#s)"/>
          <rect x="34" y="75" width="32" height="6" fill="#ffde2e" stroke-width="2.5"/>
        </g>
        ${limb('M38 60Q27 50 23 38', '#14a093')}
        <circle cx="22" cy="33" r="6.5" fill="#6b3fd4" stroke="${K}" stroke-width="3"/>
        ${limb('M62 60Q76 64 69 77', '#14a093')}
        <path d="M52 57L44 68H50.5L46.5 77L57 64H50.5L54 57Z" fill="#ffde2e" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>
        <g stroke="${K}" stroke-width="3.5" stroke-linejoin="round">
          <circle cx="50" cy="35" r="19" fill="#ffd6b0"/>
          <path d="M31 33C30 22 38 15 46 15L50 7L54 15C62 15 70 22 69 32C64 25 58 23 50 25C44 22 37 26 31 33Z" fill="#3a2a1f"/>
          <path d="M29.5 35.5C33 29 44 30 50 33.5C56 30 67 29 70.5 35.5C68.5 44 58 44.5 50 40C42 44.5 31.5 44 29.5 35.5Z" fill="#6b3fd4"/>
        </g>
        <ellipse cx="41" cy="36.5" rx="4.6" ry="3.6" fill="#fff"/><ellipse cx="59" cy="36.5" rx="4.6" ry="3.6" fill="#fff"/>
        ${eye(41.5, 37, 2.3)}${eye(59.5, 37, 2.3)}
        <path d="M43 45Q50 52.5 57 45Z" fill="#fff" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/>
        ${blush(36, 46, 3.2)}${blush(64, 46, 3.2)}${shine(40, 20, 5, 2.2, -30, 0.5)}${shine(40, 62, 2, 6, 0, 0.45)}`),
    },
    {
      id: 'hero-cat', name: 'Kucing Bertopeng', group: 'komik-karakter', ratio: 1,
      svg: sq(`<defs><linearGradient id="o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffbf6b"/><stop offset="1" stop-color="#f07a1a"/></linearGradient><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6be38a"/><stop offset="1" stop-color="#1f9e4a"/></linearGradient></defs>
        <g stroke="${K}" stroke-width="3.5" stroke-linejoin="round">
          <path d="M31 60C23 74 18 86 15 97H85C82 86 77 74 69 60Z" fill="url(#g)"/>
          <ellipse cx="50" cy="80" rx="19" ry="16" fill="url(#o)"/>
          <ellipse cx="42" cy="94" rx="6" ry="4" fill="#fff1dc"/>
          <ellipse cx="58" cy="94" rx="6" ry="4" fill="#fff1dc"/>
          <path d="M27 36L29 12L46 25Z" fill="url(#o)"/>
          <path d="M73 36L71 12L54 25Z" fill="url(#o)"/>
          <ellipse cx="50" cy="42" rx="24" ry="21" fill="url(#o)"/>
        </g>
        <path d="M31 31L32 19L41 26Z M69 31L68 19L59 26Z" fill="#ff9fb4"/>
        <path d="M44 23.5l2 6M50 22.5v7M56 23.5l-2 6" stroke="#c85a0e" stroke-width="2.5" stroke-linecap="round"/>
        <ellipse cx="50" cy="52" rx="11" ry="7.5" fill="#fff1dc"/>
        <path d="M26.5 40C30.5 32 43 33 50 37C57 33 69.5 32 73.5 40C71.5 48.5 59 48.5 50 44C41 48.5 28.5 48.5 26.5 40Z" fill="${K}"/>
        <ellipse cx="40" cy="40.5" rx="4.8" ry="3.8" fill="#fff"/><ellipse cx="60" cy="40.5" rx="4.8" ry="3.8" fill="#fff"/>
        ${eye(40.5, 41, 2.4)}${eye(60.5, 41, 2.4)}
        <path d="M47.5 49H52.5L50 52Z" fill="#ff7a93" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M44.5 54Q47.3 57 50 54Q52.7 57 55.5 54" stroke="${K}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <path d="M37 51H28M37 54.5L29 57M63 51H72M63 54.5L71 57" stroke="${K}" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M35 61Q50 67 65 61" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>
        <circle cx="50" cy="64" r="3.6" fill="#6be38a" stroke="${K}" stroke-width="2.2"/>
        <polygon points="50,70 52.4,75.4 58.2,75.8 53.8,79.4 55.2,85.2 50,82 44.8,85.2 46.2,79.4 41.8,75.8 47.6,75.4" fill="#ffde2e" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>
        ${shine(38, 27, 5, 2.4, -30, 0.55)}`),
    },
    {
      id: 'spider-cute', name: 'Laba-laba Imut', group: 'komik-karakter', ratio: 1,
      svg: sq(`<defs><radialGradient id="p" cx=".38" cy=".32" r=".85"><stop offset="0" stop-color="#b48cff"/><stop offset="1" stop-color="#4b2a8a"/></radialGradient></defs>
        <path d="M50 0V36" stroke="${K}" stroke-width="2.2"/>
        ${limb('M33 50Q19 40 12 48M31 57Q14 55 9 65M32 64Q17 70 15 80M36 71Q26 82 28 92', '#5b3a8c', 8)}
        ${limb('M67 50Q81 40 88 48M69 57Q86 55 91 65M68 64Q83 70 85 80M64 71Q74 82 72 92', '#5b3a8c', 8)}
        <circle cx="50" cy="58" r="22" fill="url(#p)" stroke="${K}" stroke-width="3.5"/>
        <path d="M50 37.5L42 32V43Z M50 37.5L58 32V43Z" fill="#ffde2e" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="50" cy="37.5" r="2.8" fill="#ffde2e" stroke="${K}" stroke-width="2"/>
        <circle cx="42" cy="55" r="7" fill="#fff" stroke="${K}" stroke-width="2.4"/><circle cx="58" cy="55" r="7" fill="#fff" stroke="${K}" stroke-width="2.4"/>
        ${eye(42.8, 56, 3.6)}${eye(58.8, 56, 3.6)}${smile(50, 66, 5)}${blush(35, 64, 4)}${blush(65, 64, 4)}
        ${shine(41, 44, 6, 2.6, -30, 0.55)}`),
    },
    {
      id: 'hero-dog', name: 'Anjing Terbang', group: 'komik-karakter', ratio: 1,
      svg: sq(`<defs><linearGradient id="d" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6e6"/><stop offset="1" stop-color="#ecc99a"/></linearGradient><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9b6bf0"/><stop offset="1" stop-color="#5a2fb8"/></linearGradient></defs>
        <path d="M4 44H18M2 56H16M7 68H20" stroke="${K}" stroke-width="3" stroke-linecap="round" opacity=".55"/>
        <g stroke="${K}" stroke-width="3.5" stroke-linejoin="round">
          <path d="M46 46C32 38 20 46 9 37C15 54 27 64 47 60Z" fill="url(#c)"/>
          <path d="M33 56Q25 50 27 44" fill="none" stroke-linecap="round"/>
          <ellipse cx="36" cy="64" rx="9" ry="5" fill="url(#d)"/>
          <ellipse cx="54" cy="57" rx="22" ry="12.5" fill="url(#d)"/>
          <ellipse cx="81" cy="57" rx="9" ry="5" fill="url(#d)" transform="rotate(-12 81 57)"/>
          <circle cx="70" cy="39" r="16" fill="url(#d)"/>
          <path d="M60 28C51 26 47 35 51 44C56 42 60 37 63 32Z" fill="#b8733a"/>
        </g>
        <ellipse cx="48" cy="53" rx="6.5" ry="4" fill="#d9a56b"/>
        ${limb('M57 33Q70 28 86 33', '#ffde2e', 8)}
        <circle cx="78" cy="34" r="6.2" fill="#bfe6ff" stroke="${K}" stroke-width="3"/>
        ${shine(76, 32, 2.4, 1.3, -30, 0.95)}
        <ellipse cx="86" cy="43" rx="3.6" ry="2.8" fill="${K}"/>
        ${smile(79, 47, 4)}${blush(70, 47, 3.6)}
        <path d="M62 50Q66 53 70 53" stroke="#e0262b" stroke-width="3" fill="none" stroke-linecap="round"/>
        ${shine(62, 26, 4, 2, -30, 0.55)}`),
    },
    {
      id: 'storm', name: 'Awan Usil', group: 'komik-karakter', ratio: 1,
      svg: sq(`<defs><linearGradient id="v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9b8f2"/><stop offset="1" stop-color="#6f5bb0"/></linearGradient></defs>
        <g stroke="${K}" stroke-width="3" stroke-linejoin="round" fill="#ffde2e">
          <path d="M38 62L29 80H37L32 96L49 74H41L46 62Z"/>
          <path d="M65 62L59 74H65L62 85L73 70H67L70 62Z"/>
        </g>
        <path d="M24 66C8 66 6 46 20 42C18 26 38 20 46 30C52 14 78 16 78 36C94 36 96 64 80 66Z" fill="url(#v)" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M35 41L46 45.5M65 41L54 45.5" stroke="${K}" stroke-width="3" stroke-linecap="round"/>
        ${eye(42, 50, 3.3)}${eye(58, 50, 3.3)}
        <path d="M41 57Q50 63 59 56" stroke="${K}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path d="M55 57.5l1.5 3" stroke="${K}" stroke-width="2" stroke-linecap="round"/>
        ${blush(35, 56, 3.8)}${blush(65, 56, 3.8)}${shine(36, 30, 6, 2.6, -25, 0.6)}`),
    },

    /* ---------- Hiasan komik ---------- */
    {
      id: 'burst', name: 'Ledakan', group: 'komik-hiasan', ratio: 1,
      svg: sq(`<polygon points="${burst(50, 50, 47, 47, 12, 0.64)}" fill="#ffde2e" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>
        <polygon points="${burst(50, 50, 30, 30, 12, 0.66, 0.26)}" fill="#ff6b1a"/>
        <polygon points="${burst(50, 50, 15, 15, 10, 0.6, 0.1)}" fill="#e0262b"/>
        ${shine(36, 30, 6, 2.4, -35, 0.7)}`),
    },
    {
      id: 'web', name: 'Jaring sudut', group: 'komik-hiasan', ratio: 1,
      svg: sq(`<path d="${webPath()}" stroke="${K}" stroke-width="3.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="${webPath()}" stroke="#ffffff" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
    },
    {
      id: 'skyline', name: 'Gedung kota', group: 'komik-hiasan', ratio: 0.625,
      svg: svg('0 0 160 100', 320, 200, (() => {
        const B = [[2, 22, 50], [22, 18, 68], [38, 26, 42], [62, 20, 82], [80, 28, 56], [106, 18, 72], [122, 22, 46], [142, 16, 62]];
        let wins = '';
        B.forEach(([x, w, h], bi) => {
          for (let r = 0; 100 - h + 8 + r * 8 < 94; r++) {
            for (let c = 0; x + 4 + c * 6 < x + w - 4; c++) {
              const lit = (bi * 7 + r * 3 + c * 5) % 5 < 2;
              wins += `<rect x="${x + 4 + c * 6}" y="${100 - h + 8 + r * 8}" width="3" height="4" fill="${lit ? '#ffde2e' : '#3a4ea8'}"/>`;
            }
          }
        });
        return `<circle cx="134" cy="16" r="10" fill="#fff4b0" stroke="${K}" stroke-width="3"/>
          <circle cx="130" cy="13" r="2.4" fill="#f2df84"/><circle cx="137" cy="20" r="1.8" fill="#f2df84"/>
          <path d="M72 18V6" stroke="${K}" stroke-width="2.5"/><circle cx="72" cy="5" r="2.6" fill="#e0262b" stroke="${K}" stroke-width="1.6"/>
          <g stroke="${K}" stroke-width="2.4"><path d="M88 44L90 36M100 44L98 36"/></g>
          <path d="M86 36H102V28C102 24 86 24 86 28Z" fill="#8a5526" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>
          <path d="M84 28L94 20L104 28Z" fill="#5a3417" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>
          <g fill="#1c2a6b" stroke="${K}" stroke-width="3" stroke-linejoin="round">${B.map(([x, w, h]) => `<rect x="${x}" y="${100 - h}" width="${w}" height="${h + 4}"/>`).join('')}</g>
          ${wins}`;
      })()),
    },
    {
      id: 'camera', name: 'Kamera', group: 'komik-hiasan', ratio: 1,
      svg: sq(`<defs><radialGradient id="l" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#6f8cff"/><stop offset="1" stop-color="#0f1640"/></radialGradient></defs>
        <g stroke="${K}" stroke-width="3.5" stroke-linejoin="round">
          <rect x="30" y="20" width="32" height="16" rx="4" fill="#3d3d50"/>
          <rect x="19" y="25" width="10" height="7" rx="2" fill="#e0262b"/>
          <rect x="66" y="24" width="16" height="10" rx="2" fill="#e6ecf5"/>
          <rect x="8" y="32" width="84" height="54" rx="9" fill="#2b2b3a"/>
          <rect x="8" y="46" width="84" height="26" fill="#4a3b2f" stroke-width="2.5"/>
          <circle cx="50" cy="59" r="21" fill="#c3cbd9"/>
          <circle cx="50" cy="59" r="14" fill="url(#l)"/>
        </g>
        <circle cx="50" cy="59" r="6" fill="#0a0f2e"/>
        ${shine(44, 52, 4.5, 2.4, -35, 0.9)}
        <circle cx="80" cy="40" r="3" fill="#ffde2e" stroke="${K}" stroke-width="1.8"/>
        ${shine(18, 38, 4, 1.8, 0, 0.45)}`),
    },
    {
      id: 'mask', name: 'Topeng jagoan', group: 'komik-hiasan', ratio: 0.5,
      svg: svg('0 0 120 60', 360, 180, `<defs><linearGradient id="m" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9b6bf0"/><stop offset="1" stop-color="#4b2a8a"/></linearGradient></defs>
        <path d="M10 30L2 22L4 36Z M110 30L118 22L116 36Z" fill="#4b2a8a" stroke="${K}" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M8 29C14 12 40 10 60 20C80 10 106 12 112 29C108 47 84 53 60 41C36 53 12 47 8 29Z M23 30a13 9 0 1 0 26 0a13 9 0 1 0 -26 0Z M71 30a13 9 0 1 0 26 0a13 9 0 1 0 -26 0Z" fill="url(#m)" fill-rule="evenodd" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>
        ${shine(26, 18, 7, 2.4, -12, 0.6)}${shine(92, 18, 5, 2, 12, 0.45)}`),
    },
    {
      id: 'bolt', name: 'Petir', group: 'komik-hiasan', ratio: 1,
      svg: sq(`<path d="M60 4L22 56H46L36 96L80 38H55L68 4Z" fill="#ffde2e" stroke="${K}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M58 12L34 48" stroke="#fff8c2" stroke-width="4" stroke-linecap="round"/>`),
    },
    {
      id: 'nametag', name: 'Label nama', group: 'komik-hiasan', ratio: 100 / 140,
      svg: svg('0 0 140 100', 420, 300, `<rect x="4" y="4" width="132" height="92" rx="12" fill="#e0262b" stroke="${K}" stroke-width="3.5"/>
        <text x="70" y="31" text-anchor="middle" ${SHOUT} font-size="25" textLength="74" lengthAdjust="spacingAndGlyphs" fill="#ffffff">HALO!</text>
        <text x="70" y="44" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="11" fill="#ffffff">namaku</text>
        <rect x="14" y="50" width="112" height="37" rx="4" fill="#ffffff" stroke="${K}" stroke-width="2.5"/>
        <text x="70" y="78" text-anchor="middle" font-family="'Segoe Print', 'Comic Sans MS', 'Bradley Hand', cursive" font-weight="700" font-size="23" textLength="84" lengthAdjust="spacingAndGlyphs" fill="${K}" transform="rotate(-3 70 70)">Jagoan</text>`),
    },
    {
      id: 'news', name: 'Koran Kota', group: 'komik-hiasan', ratio: 1,
      svg: sq(`<defs><pattern id="h" width="3.4" height="3.4" patternUnits="userSpaceOnUse"><circle cx="1.7" cy="1.7" r=".9" fill="${K}" opacity=".35"/></pattern></defs>
        <g transform="rotate(-4 50 50)">
          <path d="M10 8H90V84L84 89L78 84L72 89L66 84L60 89L54 84L48 89L42 84L36 89L30 84L24 89L18 84L10 89Z" fill="#f7f0dc" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
          <text x="50" y="22" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-weight="900" font-size="13" textLength="68" lengthAdjust="spacingAndGlyphs" fill="${K}">KABAR KOTA</text>
          <path d="M16 27H84M16 29.6H84" stroke="${K}" stroke-width="1"/>
          <text x="50" y="42" text-anchor="middle" ${SHOUT} font-size="12.5" textLength="66" lengthAdjust="spacingAndGlyphs" fill="#e0262b">JAGOAN MUNCUL!</text>
          <rect x="16" y="48" width="34" height="30" fill="#e3d3ad" stroke="${K}" stroke-width="2"/>
          <rect x="16" y="48" width="34" height="30" fill="url(#h)"/>
          <circle cx="33" cy="60" r="6.5" fill="${K}"/>
          <path d="M28 59.5Q33 57 38 59.5Q33 62 28 59.5Z" fill="#f7f0dc"/>
          <path d="M22 78C22 70 27 67.5 33 67.5C39 67.5 44 70 44 78Z" fill="${K}"/>
          <g fill="${K}" opacity=".55">${[50, 55, 60, 65, 70, 75].map((y) => `<rect x="54" y="${y}" width="${y === 75 ? 18 : 30}" height="1.8"/>`).join('')}</g>
        </g>`),
    },

    /* ---------- Kata-kata komik ---------- */
    { id: 'pow', name: 'POW!', group: 'komik-teks', ratio: 100 / 120, svg: shoutBurst('POW!', 74, '#ffde2e', '#ffb800', '#e0262b', K, -8) },
    { id: 'bam', name: 'BAM!', group: 'komik-teks', ratio: 100 / 120, svg: shoutBurst('BAM!', 76, '#e0262b', '#ff6157', '#ffde2e', K, 6) },
    { id: 'zap', name: 'ZAP!', group: 'komik-teks', ratio: 100 / 120, svg: shoutBurst('ZAP!', 70, '#7b3fe4', '#9b6bf0', '#b6ff5c', K, -5) },
    { id: 'wow', name: 'WOW!', group: 'komik-teks', ratio: 100 / 120, svg: balloon('WOW!', 70, '#ffffff', K) },
    { id: 'keren', name: 'KEREN!', group: 'komik-teks', ratio: 100 / 120, svg: balloon('KEREN!', 84, '#5ff0e0', K) },
  ];

  Stickers.register(GROUPS, LIST);
})();

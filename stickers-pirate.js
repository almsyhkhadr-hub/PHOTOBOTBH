/* =========================================================
   Stiker tema "Bajak Laut"
   Semua karakter & hiasan orisinal (SVG buatan sendiri),
   bukan karakter, bendera, atau simbol resmi dari anime/film mana pun.
   ========================================================= */
(function () {
  'use strict';

  const { svg, sq, eye, blush, smile, shine } = Stickers.art;
  const K = '#3b2414'; // tinta cokelat tua
  const GOLD = '#f2b632';
  const SERIF = `font-family="Georgia, 'Times New Roman', serif" font-weight="900"`;
  const POSTER = `font-family="'Rockwell Extra Bold', Rockwell, Georgia, 'Times New Roman', serif" font-weight="900"`;
  const PAPER = '<linearGradient id="pp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f8ebcb"/><stop offset="1" stop-color="#dcc08a"/></linearGradient>';

  const limb = (d, color, w = 10) =>
    `<path d="${d}" stroke="${K}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" stroke="${color}" stroke-width="${w - 5}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;

  // Kilau bintang 4 sudut
  const twinkle = (x, y, r) =>
    `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="#fff6c2" stroke="${K}" stroke-width="1.6" stroke-linejoin="round"/>`;

  const coin = (x, y, r) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${GOLD}" stroke="${K}" stroke-width="2.2"/><circle cx="${x}" cy="${y}" r="${r * 0.62}" fill="none" stroke="#c98a00" stroke-width="1.6"/>`;

  const ribbon = (txt, len, size = 28) =>
    svg('0 0 160 70', 480, 210, `<defs>${PAPER}</defs>
      <g stroke="${K}" stroke-width="3" stroke-linejoin="round">
        <path d="M4 26H26V58H4L13 42Z" fill="#c9a56a"/>
        <path d="M156 26H134V58H156L147 42Z" fill="#c9a56a"/>
        <path d="M18 14Q80 4 142 14V50Q80 40 18 50Z" fill="url(#pp)"/>
      </g>
      <text x="80" y="${f1(27 + size * 0.36)}" text-anchor="middle" ${SERIF} font-size="${size}" textLength="${len}" lengthAdjust="spacingAndGlyphs" fill="${K}">${txt}</text>`);
  function f1(n) { return Math.round(n * 10) / 10; }

  const GROUPS = [
    { id: 'laut-karakter', name: 'Kru bajak laut', theme: 'pirate' },
    { id: 'laut-hiasan', name: 'Hiasan bajak laut', theme: 'pirate' },
    { id: 'laut-teks', name: 'Kata-kata bajak laut', theme: 'pirate' },
  ];

  const LIST = [
    /* ---------- Kru bajak laut (orisinal) ---------- */
    {
      id: 'captain', name: 'Kapten Kumis', group: 'laut-karakter', ratio: 1,
      svg: sq(`<defs><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d66b0"/><stop offset="1" stop-color="#1a2f5c"/></linearGradient></defs>
        <g stroke="${K}" stroke-width="3.5" stroke-linejoin="round">
          <rect x="30" y="60" width="40" height="34" rx="12" fill="url(#c)"/>
          <path d="M42 60L50 74L58 60Z" fill="#ffffff"/>
        </g>
        <path d="M42 62L46 92M58 62L54 92" stroke="${GOLD}" stroke-width="2.2"/>
        <circle cx="44" cy="84" r="2.4" fill="${GOLD}" stroke="${K}" stroke-width="1.5"/><circle cx="56" cy="84" r="2.4" fill="${GOLD}" stroke="${K}" stroke-width="1.5"/>
        ${limb('M67 70Q77 68 79 59', '#2a4a86')}
        <g transform="rotate(-42 82 54)" stroke="${K}" stroke-width="2.5" stroke-linejoin="round">
          <rect x="74" y="50" width="18" height="8" rx="2" fill="#d9a441"/>
          <rect x="89" y="48.5" width="6" height="11" rx="1.5" fill="#b07a2a"/>
        </g>
        <circle cx="50" cy="42" r="19" fill="#ffd6b0" stroke="${K}" stroke-width="3.5"/>
        <path d="M31.5 37L68.5 31" stroke="${K}" stroke-width="2.4"/>
        <ellipse cx="42" cy="43" rx="5.6" ry="5" fill="${K}"/>
        ${eye(58, 43, 3.2)}
        <path d="M50 50C47 47 41 47 39 51C42 50 45 53 50 52C55 53 58 50 61 51C59 47 53 47 50 50Z" fill="#5a3417" stroke="${K}" stroke-width="1.4" stroke-linejoin="round"/>
        ${smile(50, 55.5, 3.4)}${blush(36.5, 51, 3.2)}${blush(63.5, 51, 3.2)}
        <g stroke="${K}" stroke-width="3" stroke-linejoin="round" fill="#2b2b3a">
          <path d="M31 30C31 15 41 9 50 9C59 9 69 15 69 30Z"/>
          <path d="M16 30C24 21 38 30 50 25C62 30 76 21 84 30C78 39 63 36 50 34C37 36 22 39 16 30Z"/>
        </g>
        <path d="M20 30.5C28 25 39 32 50 28C61 32 72 25 80 30.5" stroke="${GOLD}" stroke-width="2" fill="none"/>
        <g stroke="${GOLD}" stroke-width="1.6" fill="none" stroke-linecap="round"><circle cx="50" cy="14.5" r="1.8"/><path d="M50 16.5V23.5M46.8 19H53.2M45.5 21.5Q50 26.5 54.5 21.5"/></g>
        ${shine(39, 27, 4, 1.8, -25, 0.5)}`),
    },
    {
      id: 'pirate-cat', name: 'Kucing Berbandana', group: 'laut-karakter', ratio: 1,
      svg: sq(`<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3e8f0"/><stop offset="1" stop-color="#97a3b8"/></linearGradient></defs>
        <g stroke="${K}" stroke-width="3.5" stroke-linejoin="round">
          <ellipse cx="50" cy="83" rx="18" ry="13" fill="url(#g)"/>
          <path d="M27 38L29 14L45 27Z" fill="url(#g)"/>
          <path d="M73 38L71 14L55 27Z" fill="url(#g)"/>
          <ellipse cx="50" cy="47" rx="24" ry="20" fill="url(#g)"/>
        </g>
        <ellipse cx="50" cy="80" rx="6.5" ry="5" fill="#ffffff"/>
        <g fill="#ffffff" stroke="${K}" stroke-width="2.4"><ellipse cx="42" cy="94" rx="6" ry="4"/><ellipse cx="58" cy="94" rx="6" ry="4"/></g>
        <path d="M31 32L32 21L40 27Z M69 32L68 21L60 27Z" fill="#ff9fb4"/>
        <path d="M26.5 41C26 26 37 21 50 21C63 21 74 26 73.5 41C66 35 58 33 50 33C42 33 34 35 26.5 41Z" fill="#7b3fe4" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
        <g fill="#ffffff"><circle cx="38" cy="30" r="1.8"/><circle cx="48" cy="26" r="1.8"/><circle cx="58" cy="27" r="1.8"/><circle cx="66" cy="32" r="1.6"/><circle cx="44" cy="32" r="1.4"/></g>
        <g stroke="${K}" stroke-width="2.6" stroke-linejoin="round" fill="#7b3fe4"><path d="M71 35L84 29L82 42Z"/><path d="M72 39L85 46L76 49Z"/></g>
        <circle cx="29" cy="45" r="3.2" fill="none" stroke="${GOLD}" stroke-width="2.2"/>
        ${eye(41, 48, 3.4)}
        <path d="M55 48.5Q59 45 63 48.5" stroke="${K}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
        <path d="M47.5 53H52.5L50 56Z" fill="#ff7a93" stroke="${K}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M44.5 58Q47.3 61 50 58Q52.7 61 55.5 58" stroke="${K}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
        <path d="M37 55H28M37 58.5L29 61M63 55H72M63 58.5L71 61" stroke="${K}" stroke-width="1.7" stroke-linecap="round"/>
        ${blush(36, 56, 3.6)}${blush(64, 56, 3.6)}${shine(40, 26, 4.5, 1.8, -25, 0.5)}`),
    },
    {
      id: 'parrot', name: 'Burung Beo', group: 'laut-karakter', ratio: 1,
      svg: sq(`<defs><linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6a5c"/><stop offset="1" stop-color="#c81d32"/></linearGradient></defs>
        ${limb('M8 88H92', '#8a5526', 10)}
        <g stroke="${K}" stroke-width="3" stroke-linejoin="round">
          <path d="M44 72L37 98L49 91L55 98L58 72Z" fill="#1d6fd8"/>
          <ellipse cx="50" cy="58" rx="18" ry="22" fill="url(#r)"/>
          <path d="M58 46C73 52 73 71 60 82C56 71 54 58 58 46Z" fill="#ffcc1f"/>
          <path d="M60 82C62 76 66 70 68 64C70 70 66 78 60 82Z" fill="#1d6fd8" stroke-width="2.2"/>
          <circle cx="47" cy="35" r="15" fill="url(#r)"/>
          <path d="M33 31C24 32 22 41 27 45C29 41 32 39 36 39Z" fill="#f6e7c3"/>
        </g>
        <path d="M27.5 45C30.5 44.5 33.5 42.5 35 40.5" stroke="${K}" stroke-width="2" fill="none" stroke-linecap="round"/>
        <ellipse cx="42" cy="34" rx="6.5" ry="7.5" fill="#ffffff"/>
        ${eye(42.5, 33.5, 2.9)}${blush(53, 41, 3.4)}
        <path d="M44 80V89M54 80V89" stroke="${K}" stroke-width="4" stroke-linecap="round"/>
        <path d="M44 80V88M54 80V88" stroke="#ff9f43" stroke-width="1.8" stroke-linecap="round"/>
        ${shine(44, 25, 4.5, 2, -30, 0.6)}${shine(42, 52, 2, 6, 10, 0.4)}`),
    },
    {
      id: 'octopus', name: 'Gurita Pelaut', group: 'laut-karakter', ratio: 1,
      svg: sq(`<defs><radialGradient id="o" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="#ffc2d6"/><stop offset="1" stop-color="#e0457b"/></radialGradient></defs>
        ${limb('M30 60Q16 70 21 85Q26 93 31 86', '#ff8fb1', 11)}
        ${limb('M39 64Q32 80 38 94', '#ff8fb1', 11)}
        ${limb('M49 66Q49 82 45 95', '#ff8fb1', 11)}
        ${limb('M57 66Q61 82 65 94', '#ff8fb1', 11)}
        ${limb('M65 62Q73 79 79 85Q84 89 81 80', '#ff8fb1', 11)}
        ${limb('M70 56Q84 62 86 75', '#ff8fb1', 11)}
        <path d="M23 56C21 32 35 22 50 22C65 22 79 32 77 56C70 67 30 67 23 56Z" fill="url(#o)" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="64" cy="38" r="3.2" fill="#ffd6e3"/><circle cx="33" cy="42" r="2.4" fill="#ffd6e3"/>
        <g stroke="${K}" stroke-width="3" stroke-linejoin="round">
          <path d="M32 24C32 11 68 11 68 24Z" fill="#ffffff"/>
          <rect x="33" y="20" width="34" height="5" fill="#1d3c6e" stroke-width="2"/>
          <path d="M35 25Q50 32 65 25" fill="#2b2b3a"/>
        </g>
        <g stroke="${GOLD}" stroke-width="1.4" fill="none" stroke-linecap="round"><circle cx="50" cy="12.8" r="1.4"/><path d="M50 14.3V19M47.5 16H52.5M46.6 17.5Q50 21 53.4 17.5"/></g>
        ${eye(42, 44, 3.6)}${eye(58, 44, 3.6)}${smile(50, 52, 4.5)}${blush(34, 51, 4)}${blush(66, 51, 4)}`),
    },
    {
      id: 'crab', name: 'Kepiting Harta', group: 'laut-karakter', ratio: 1,
      svg: sq(`<defs><linearGradient id="k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8a66"/><stop offset="1" stop-color="#d6402a"/></linearGradient></defs>
        ${limb('M30 70L16 78L12 88M32 76L22 88M68 70L84 78L88 88M66 76L78 88', '#e2563a', 7)}
        ${limb('M30 60Q20 52 18 38', '#e2563a', 8)}
        ${limb('M70 60Q80 52 82 38', '#e2563a', 8)}
        <g stroke="${K}" stroke-width="3" stroke-linejoin="round" fill="url(#k)">
          <path d="M10 34C4 24 10 12 20 14C18 20 22 24 28 24C26 32 18 38 10 34Z"/>
          <path d="M90 34C96 24 90 12 80 14C82 20 78 24 72 24C74 32 82 38 90 34Z"/>
        </g>
        ${coin(19, 16, 9)}
        <path d="M19 12.5L20.1 15H22.8L20.6 16.6L21.4 19.2L19 17.6L16.6 19.2L17.4 16.6L15.2 15H17.9Z" fill="#fff4b0"/>
        ${limb('M42 52V38', '#e2563a', 7)}${limb('M58 52V38', '#e2563a', 7)}
        <circle cx="42" cy="34" r="6.5" fill="#ffffff" stroke="${K}" stroke-width="2.6"/><circle cx="58" cy="34" r="6.5" fill="#ffffff" stroke="${K}" stroke-width="2.6"/>
        ${eye(42.6, 34.6, 3.2)}${eye(58.6, 34.6, 3.2)}
        <ellipse cx="50" cy="64" rx="28" ry="17" fill="url(#k)" stroke="${K}" stroke-width="3.5"/>
        ${smile(50, 66, 5)}${blush(36, 66, 4)}${blush(64, 66, 4)}${shine(38, 54, 6, 2.4, -15, 0.55)}`),
    },

    /* ---------- Hiasan bajak laut ---------- */
    {
      id: 'chest', name: 'Peti harta', group: 'laut-hiasan', ratio: 1,
      svg: sq(`<defs><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9824a"/><stop offset="1" stop-color="#7a4a22"/></linearGradient></defs>
        <g stroke="${K}" stroke-width="3.5" stroke-linejoin="round">
          <path d="M18 46L24 20H76L82 46Z" fill="url(#w)"/>
          <path d="M20 50C24 34 76 34 80 50Z" fill="${GOLD}" stroke-width="3"/>
        </g>
        <path d="M34 22L31 45M66 22L69 45" stroke="${GOLD}" stroke-width="4"/>
        ${coin(36, 40, 5)}${coin(50, 36, 5.5)}${coin(63, 41, 5)}${coin(44, 44, 4.5)}
        <path d="M56 36L60 30L64 36L60 41Z" fill="#e0262b" stroke="${K}" stroke-width="1.8" stroke-linejoin="round"/>
        <g stroke="${K}" stroke-width="3.5" stroke-linejoin="round">
          <rect x="16" y="48" width="68" height="40" rx="4" fill="url(#w)"/>
          <rect x="16" y="48" width="9" height="40" fill="${GOLD}" stroke-width="2.5"/>
          <rect x="75" y="48" width="9" height="40" fill="${GOLD}" stroke-width="2.5"/>
          <rect x="43" y="54" width="14" height="16" rx="2.5" fill="${GOLD}" stroke-width="2.5"/>
        </g>
        <circle cx="50" cy="60" r="2.2" fill="${K}"/><path d="M50 61V66" stroke="${K}" stroke-width="2.2" stroke-linecap="round"/>
        <path d="M28 62H40M60 62H72M28 76H72" stroke="#5a3417" stroke-width="2" stroke-linecap="round"/>
        ${twinkle(14, 26, 6)}${twinkle(88, 20, 5)}${twinkle(84, 40, 3.5)}${shine(30, 26, 4, 1.6, -15, 0.45)}`),
    },
    {
      id: 'map', name: 'Peta harta', group: 'laut-hiasan', ratio: 1,
      svg: sq(`<defs>${PAPER}</defs>
        <path d="M12 16C28 10 42 20 56 14C68 9 80 12 88 16V82C76 78 66 86 52 84C38 82 26 88 12 82Z" fill="url(#pp)" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="76" cy="70" r="7" fill="#c9a56a" opacity=".35"/><circle cx="24" cy="30" r="5" fill="#c9a56a" opacity=".35"/>
        <path d="M18 34q4-3 8 0t8 0M66 26q4-3 8 0t8 0M20 66q4-3 8 0t8 0" stroke="#3f8fd6" stroke-width="2" fill="none" stroke-linecap="round"/>
        <path d="M28 54C26 42 40 37 48 43C56 37 72 41 70 53C68 63 54 65 47 61C39 65 30 62 28 54Z" fill="#9bd36a" stroke="${K}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M38 50V42" stroke="#7a4a22" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M38 42Q32 40 30 44M38 42Q44 39 46 43M38 42Q36 36 32 36M38 42Q41 36 45 37" stroke="#2f7a4a" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path d="M22 76Q34 70 42 60T60 48" stroke="#b3261e" stroke-width="2.4" stroke-dasharray="4 3" fill="none" stroke-linecap="round"/>
        <path d="M57 44L65 52M65 44L57 52" stroke="#b3261e" stroke-width="4" stroke-linecap="round"/>
        <circle cx="78" cy="30" r="6" fill="none" stroke="${K}" stroke-width="1.6"/><path d="M78 22V38M70 30H86" stroke="${K}" stroke-width="1.2"/><path d="M78 23L80 30H76Z" fill="#b3261e"/>`),
    },
    {
      id: 'compass', name: 'Kompas', group: 'laut-hiasan', ratio: 1,
      svg: sq(`<defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2c66a"/><stop offset="1" stop-color="#a87422"/></linearGradient></defs>
        <circle cx="50" cy="50" r="44" fill="url(#b)" stroke="${K}" stroke-width="3.5"/>
        <circle cx="50" cy="50" r="35" fill="#f6e7c3" stroke="${K}" stroke-width="2.5"/>
        <g stroke="${K}" stroke-width="1.6">${Array.from({ length: 16 }, (_, i) => {
          const a = (i * Math.PI) / 8;
          const r0 = i % 2 ? 31 : 29;
          return `<path d="M${f1(50 + Math.cos(a) * r0)} ${f1(50 + Math.sin(a) * r0)}L${f1(50 + Math.cos(a) * 34)} ${f1(50 + Math.sin(a) * 34)}"/>`;
        }).join('')}</g>
        <g stroke="${K}" stroke-width="1.6" stroke-linejoin="round">
          <path d="M50 50L62 38L54 50L62 62Z M50 50L38 38L46 50L38 62Z" fill="#c9a56a"/>
          <path d="M50 20L55 50H45Z" fill="#b3261e"/>
          <path d="M50 80L55 50H45Z" fill="${K}"/>
          <path d="M80 50L50 55V45Z" fill="#6b4a2f"/>
          <path d="M20 50L50 55V45Z" fill="#6b4a2f"/>
        </g>
        <circle cx="50" cy="50" r="4" fill="${GOLD}" stroke="${K}" stroke-width="2"/>
        <text x="50" y="13.5" text-anchor="middle" ${SERIF} font-size="9" fill="#fff6c2">U</text>
        ${shine(30, 24, 7, 2.4, -40, 0.5)}`),
    },
    {
      id: 'anchor', name: 'Jangkar', group: 'laut-hiasan', ratio: 1,
      svg: sq(`<circle cx="50" cy="14" r="7" fill="none" stroke="${K}" stroke-width="8"/><circle cx="50" cy="14" r="7" fill="none" stroke="#8a9ab3" stroke-width="3.5"/>
        ${limb('M50 21V86', '#8a9ab3', 11)}
        ${limb('M33 31H67', '#8a9ab3', 10)}
        ${limb('M18 63Q22 87 50 89Q78 87 82 63', '#8a9ab3', 11)}
        <g fill="#8a9ab3" stroke="${K}" stroke-width="3" stroke-linejoin="round"><path d="M11 67L17 53L26 64Z"/><path d="M89 67L83 53L74 64Z"/></g>
        ${limb('M38 17Q19 40 45 50Q64 58 41 73', '#d9a441', 7)}
        ${shine(47, 44, 1.6, 8, 0, 0.6)}`),
    },
    {
      id: 'ship', name: 'Kapal', group: 'laut-hiasan', ratio: 1,
      svg: sq(`<defs>${PAPER}<linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9824a"/><stop offset="1" stop-color="#7a4a22"/></linearGradient></defs>
        <path d="M50 62V12" stroke="${K}" stroke-width="4"/>
        <g stroke="${K}" stroke-width="3" stroke-linejoin="round" fill="url(#pp)">
          <path d="M52 17C66 19 72 28 72 38C64 36 58 36 52 38Z"/>
          <path d="M52 41C68 43 76 52 76 60H52Z"/>
          <path d="M48 20L27 58H48Z"/>
        </g>
        <path d="M50 12H64L60 16L64 20H50Z" fill="#1f1f24" stroke="${K}" stroke-width="2" stroke-linejoin="round"/>
        <circle cx="56" cy="15.6" r="2" fill="#ffffff"/>
        <path d="M12 60H88L79 82H23Z" fill="url(#w)" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M15 66H85" stroke="${GOLD}" stroke-width="2.5"/>
        <g fill="#2b2b3a" stroke="${K}" stroke-width="1.6"><circle cx="32" cy="73" r="3"/><circle cx="50" cy="73" r="3"/><circle cx="68" cy="73" r="3"/></g>
        <path d="M2 84Q12 78 22 84T42 84T62 84T82 84T102 84V100H2Z" fill="#5fb7d9"/>
        <path d="M2 84Q12 78 22 84T42 84T62 84T82 84T102 84" stroke="${K}" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M14 92q4-3 8 0M56 94q4-3 8 0" stroke="#ffffff" stroke-width="2" fill="none" stroke-linecap="round"/>`),
    },
    {
      id: 'flag', name: 'Bendera tengkorak', group: 'laut-hiasan', ratio: 1,
      svg: sq(`<path d="M16 8V96" stroke="${K}" stroke-width="6" stroke-linecap="round"/><path d="M16 8V96" stroke="#8a5526" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="16" cy="7" r="4.5" fill="${GOLD}" stroke="${K}" stroke-width="2"/>
        <path d="M18 14C34 8 48 20 64 14C74 10 84 12 92 16V60C84 56 74 54 64 58C48 64 34 52 18 58Z" fill="#1f1f24" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
        <g stroke="#ffffff" stroke-width="5" stroke-linecap="round"><path d="M40 26L70 48M70 26L40 48"/></g>
        <g fill="#ffffff"><circle cx="38.5" cy="25" r="3"/><circle cx="41.5" cy="27.5" r="3"/><circle cx="71.5" cy="25" r="3"/><circle cx="68.5" cy="27.5" r="3"/><circle cx="38.5" cy="49" r="3"/><circle cx="41.5" cy="46.5" r="3"/><circle cx="71.5" cy="49" r="3"/><circle cx="68.5" cy="46.5" r="3"/></g>
        <path d="M44 34C44 24 66 24 66 34C66 39 63 41 62 42V46H48V42C47 41 44 39 44 34Z" fill="#ffffff"/>
        <circle cx="50.5" cy="34" r="3.4" fill="#1f1f24"/><circle cx="59.5" cy="34" r="3.4" fill="#1f1f24"/>
        <path d="M55 37.5L56.8 40.5H53.2Z" fill="#1f1f24"/>
        <path d="M51 44V46M55 44V46M59 44V46" stroke="#1f1f24" stroke-width="1.4"/>`),
    },
    {
      id: 'coins', name: 'Koin emas', group: 'laut-hiasan', ratio: 1,
      svg: sq(`${[0, 1, 2, 3, 4].map((i) => {
        const y = 82 - i * 9;
        return `<path d="M16 ${y}V${y + 6}A22 6.5 0 0 0 60 ${y + 6}V${y}" fill="#d99a1f" stroke="${K}" stroke-width="2.4"/><ellipse cx="38" cy="${y}" rx="22" ry="6.5" fill="${GOLD}" stroke="${K}" stroke-width="2.4"/>`;
      }).join('')}
        <circle cx="70" cy="62" r="19" fill="${GOLD}" stroke="${K}" stroke-width="3"/>
        <circle cx="70" cy="62" r="13" fill="none" stroke="#c98a00" stroke-width="2"/>
        <path d="M70 53L72.6 58.6L78.6 59.2L74.1 63.2L75.4 69.2L70 66.1L64.6 69.2L65.9 63.2L61.4 59.2L67.4 58.6Z" fill="#fff4b0" stroke="#c98a00" stroke-width="1.2" stroke-linejoin="round"/>
        ${shine(62, 52, 4.5, 2, -35, 0.7)}${twinkle(84, 36, 6)}${twinkle(22, 30, 5)}`),
    },
    {
      id: 'poster', name: 'Poster buronan', group: 'laut-hiasan', ratio: 1.3,
      svg: svg('0 0 100 130', 300, 390, `<defs>${PAPER}</defs>
        <path d="M4 5L96 3L97 126L3 127Z M15 30H85V96H15Z" fill="url(#pp)" fill-rule="evenodd" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="12" cy="118" r="5" fill="#c9a56a" opacity=".35"/><circle cx="88" cy="12" r="4" fill="#c9a56a" opacity=".35"/>
        <rect x="15" y="30" width="70" height="66" fill="none" stroke="${K}" stroke-width="2"/>
        <text x="50" y="24" text-anchor="middle" ${POSTER} font-size="20" textLength="74" lengthAdjust="spacingAndGlyphs" fill="${K}">WANTED</text>
        <text x="50" y="107" text-anchor="middle" ${POSTER} font-size="8" textLength="62" lengthAdjust="spacingAndGlyphs" fill="${K}">DEAD OR ALIVE</text>
        ${coin(21, 117.5, 4.5)}
        <text x="56" y="121.5" text-anchor="middle" ${POSTER} font-size="11" textLength="50" lengthAdjust="spacingAndGlyphs" fill="${K}">1.000.000</text>`),
    },

    /* ---------- Kata-kata bajak laut ---------- */
    { id: 'ahoy', name: 'AHOY!', group: 'laut-teks', ratio: 70 / 160, svg: ribbon('AHOY!', 82, 30) },
    { id: 'yoho', name: 'YO HO HO!', group: 'laut-teks', ratio: 70 / 160, svg: ribbon('YO HO HO!', 100, 26) },
    { id: 'treasure', name: 'HARTA KARUN!', group: 'laut-teks', ratio: 70 / 160, svg: ribbon('HARTA KARUN!', 104, 22) },
    {
      id: 'stamp', name: 'BURONAN!', group: 'laut-teks', ratio: 70 / 160,
      svg: svg('0 0 160 70', 480, 210, `<g transform="rotate(-6 80 35)">
          <rect x="8" y="10" width="144" height="50" rx="6" fill="none" stroke="#b3261e" stroke-width="5"/>
          <rect x="15" y="17" width="130" height="36" rx="3" fill="none" stroke="#b3261e" stroke-width="2"/>
          <text x="80" y="45" text-anchor="middle" ${POSTER} font-size="27" textLength="112" lengthAdjust="spacingAndGlyphs" fill="#b3261e">BURONAN!</text>
        </g>`),
    },
  ];

  Stickers.register(GROUPS, LIST);
})();

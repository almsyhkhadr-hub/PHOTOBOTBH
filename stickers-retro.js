/* =========================================================
   Stiker tema retro: Piringan Hitam, Loker Sekolah, Papan Kliping,
   Struk & Jins, Desktop Jadul, Rol Film.
   Semua digambar sendiri (SVG) — tanpa logo, merek, atau karakter resmi.
   Banyak stiker juga dipakai template kartu lewat api.art(id).
   ========================================================= */
(function () {
  'use strict';

  const { svg, sq } = Stickers.art;
  const K = '#141414';
  const f = (n) => Math.round(n * 10) / 10;
  const BOLD = `font-family="'Arial Black', Arial, Helvetica, sans-serif" font-weight="900"`;
  const SANS = 'font-family="Arial, Helvetica, sans-serif"';
  const HAND = `font-family="'Segoe Print', 'Comic Sans MS', 'Bradley Hand', cursive" font-weight="700"`;

  // Tepi putih ala stiker yang digunting dari majalah
  const CUT = (r = 3) => `<filter id="cut" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="${r}" result="d"/><feFlood flood-color="#ffffff"/><feComposite in2="d" operator="in" result="w"/><feMerge><feMergeNode in="w"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
  const cut = (body, defs = '', r = 3) => `<defs>${CUT(r)}${defs}</defs><g filter="url(#cut)">${body}</g>`;
  // Titik halftone ala foto koran
  const HT = (id, color = '#1a1a1a', s = 3, r = 0.95) =>
    `<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="${s / 2}" cy="${s / 2}" r="${r}" fill="${color}"/></pattern>`;
  const CHROME = '<linearGradient id="cr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".28" stop-color="#8f98a3"/><stop offset=".5" stop-color="#f6f8fa"/><stop offset=".74" stop-color="#5f6873"/><stop offset="1" stop-color="#e6eaef"/></linearGradient>';

  function starPts(cx, cy, R, inner = 0.48, rot = 0, n = 5) {
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const r = i % 2 ? R * inner : R;
      const a = rot - Math.PI / 2 + (i * Math.PI) / n;
      pts.push(`${f(cx + Math.cos(a) * r)},${f(cy + Math.sin(a) * r)}`);
    }
    return pts.join(' ');
  }
  const sparkPath = (cx, cy, R, k = 0.16) =>
    `M${cx} ${cy - R}Q${f(cx + R * k)} ${f(cy - R * k)} ${cx + R} ${cy}Q${f(cx + R * k)} ${f(cy + R * k)} ${cx} ${cy + R}Q${f(cx - R * k)} ${f(cy + R * k)} ${cx - R} ${cy}Q${f(cx - R * k)} ${f(cy - R * k)} ${cx} ${cy - R}Z`;
  function spiralPath(cx, cy, R, turns = 3) {
    let d = '';
    const end = turns * Math.PI * 2;
    for (let t = 0; t <= end; t += 0.25) {
      const r = (t / end) * R;
      d += `${d ? 'L' : 'M'}${f(cx + Math.cos(t) * r)} ${f(cy + Math.sin(t) * r)}`;
    }
    return d;
  }
  const shine = (x, y, rx, ry, rot, op = 0.75) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${op}" transform="rotate(${rot} ${x} ${y})"/>`;

  // Label teks tebal
  const word = (txt, len, fill, stroke, extra = '') =>
    svg('0 0 200 90', 400, 180, `${extra}<text x="100" y="62" text-anchor="middle" ${BOLD} font-size="50" textLength="${len}" lengthAdjust="spacingAndGlyphs" fill="${fill}" stroke="${stroke}" stroke-width="11" stroke-linejoin="round" paint-order="stroke">${txt}</text>`);

  // Piksel dari peta karakter (untuk ikon desktop)
  function pixels(rows, colors, size) {
    let out = '';
    rows.forEach((row, y) => {
      [...row].forEach((ch, x) => {
        if (colors[ch]) out += `<rect x="${x * size}" y="${y * size}" width="${size + 0.15}" height="${size + 0.15}" fill="${colors[ch]}"/>`;
      });
    });
    return out;
  }

  const GROUPS = [
    { id: 'rt-mading', name: 'Mading sekolah', theme: ['loker', 'kliping'] },
    { id: 'rt-jajan', name: 'Jajan & mainan', theme: ['struk', 'filmstrip'] },
    { id: 'rt-desktop', name: 'Desktop jadul', theme: ['desktop'] },
    { id: 'rt-musik', name: 'Musik', theme: ['vinyl', 'loker', 'struk', 'desktop', 'filmstrip'] },
    { id: 'rt-kilau', name: 'Kilau & tempelan', theme: ['vinyl', 'loker', 'kliping', 'struk', 'desktop', 'filmstrip'] },
    { id: 'rt-teks', name: 'Kata-kata', theme: ['vinyl', 'loker', 'kliping', 'struk', 'desktop', 'filmstrip'] },
  ];

  const LIST = [
    /* ---------- Musik ---------- */
    {
      id: 'rt-vinyl', name: 'Piringan hitam', group: 'rt-musik', ratio: 1,
      svg: sq(`<defs><radialGradient id="v"><stop offset=".3" stop-color="#2b2b2b"/><stop offset="1" stop-color="#0a0a0a"/></radialGradient></defs>
        <circle cx="50" cy="50" r="45" fill="url(#v)" stroke="#000" stroke-width="1.2"/>
        <g fill="none" stroke="#3b3b3b" stroke-width=".55">${[42, 39, 36, 33, 30, 27, 24, 21, 18.5].map((r) => `<circle cx="50" cy="50" r="${r}"/>`).join('')}</g>
        <path d="M50 5A45 45 0 0 1 89 27.5L64 42A16 16 0 0 0 50 34Z" fill="#fff" opacity=".13"/>
        <path d="M50 95A45 45 0 0 1 11 72.5L36 58A16 16 0 0 0 50 66Z" fill="#fff" opacity=".09"/>
        <circle cx="50" cy="50" r="15.5" fill="#efe7da"/>
        <text x="50" y="46" text-anchor="middle" ${SANS} font-weight="700" font-size="4.4" fill="#222">SIDE A</text>
        <path d="M38 50H62" stroke="#222" stroke-width=".5"/>
        <text x="50" y="56.5" text-anchor="middle" ${SANS} font-size="3.6" fill="#222">33⅓ RPM</text>
        <circle cx="50" cy="50" r="1.6" fill="#111"/>`),
    },
    {
      id: 'rt-cassette', name: 'Kaset', group: 'rt-musik', ratio: 100 / 160,
      svg: svg('0 0 160 100', 320, 200, cut(`
        <rect x="8" y="9" width="144" height="83" rx="7" fill="#2a2a2a" stroke="#0d0d0d" stroke-width="2"/>
        <rect x="17" y="16" width="126" height="49" rx="4" fill="#f4efe4"/>
        <rect x="17" y="16" width="126" height="11" fill="#e84a3c"/>
        <text x="80" y="24.5" text-anchor="middle" ${SANS} font-weight="900" font-size="7.5" fill="#fff" letter-spacing=".6">MIXTAPE · VOL. 1</text>
        <text x="25" y="36" ${HAND} font-size="8" fill="#1d3f8f">lagu kita ♥</text>
        <rect x="40" y="39" width="80" height="22" rx="11" fill="#2a2a2a"/>
        <circle cx="54" cy="50" r="8" fill="#f4efe4"/><circle cx="106" cy="50" r="8" fill="#f4efe4"/>
        <circle cx="54" cy="50" r="5" fill="none" stroke="#2a2a2a" stroke-width="2.4" stroke-dasharray="1.6 1.6"/>
        <circle cx="106" cy="50" r="5" fill="none" stroke="#2a2a2a" stroke-width="2.4" stroke-dasharray="1.6 1.6"/>
        <rect x="67" y="45" width="26" height="10" fill="#6b4a33"/>
        <path d="M36 92L44 72H116L124 92Z" fill="#3a3a3a" stroke="#0d0d0d" stroke-width="1.5" stroke-linejoin="round"/>
        <circle cx="58" cy="83" r="3" fill="#0d0d0d"/><circle cx="102" cy="83" r="3" fill="#0d0d0d"/>
        <g fill="#8d8d8d">${[[14, 15], [146, 15], [14, 86], [146, 86]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2"/>`).join('')}</g>`, '', 2.4)),
    },
    {
      id: 'rt-note', name: 'Not lagu', group: 'rt-musik', ratio: 1,
      svg: sq(cut(`
        <path d="M34 24L80 12V66" fill="none" stroke="${K}" stroke-width="9" stroke-linejoin="round"/>
        <path d="M34 24V76" stroke="${K}" stroke-width="9"/>
        <path d="M34 24L80 12V66" fill="none" stroke="#ff5fa2" stroke-width="4.5" stroke-linejoin="round"/>
        <path d="M34 24V76" stroke="#ff5fa2" stroke-width="4.5"/>
        <path d="M30 20L84 6V26L30 40Z" fill="#ff5fa2" stroke="${K}" stroke-width="3" stroke-linejoin="round"/>
        <ellipse cx="24" cy="78" rx="14" ry="10.5" transform="rotate(-22 24 78)" fill="#ff5fa2" stroke="${K}" stroke-width="3"/>
        <ellipse cx="70" cy="68" rx="14" ry="10.5" transform="rotate(-22 70 68)" fill="#ff5fa2" stroke="${K}" stroke-width="3"/>
        ${shine(19, 74, 5, 2.6, -22, 0.8)}${shine(65, 64, 5, 2.6, -22, 0.8)}`)),
    },
    {
      id: 'rt-headphones', name: 'Headphone', group: 'rt-musik', ratio: 1,
      svg: sq(cut(`
        <path d="M19 62V48C19 27 32 13 50 13C68 13 81 27 81 48V62" fill="none" stroke="${K}" stroke-width="10" stroke-linecap="round"/>
        <path d="M19 62V48C19 27 32 13 50 13C68 13 81 27 81 48V62" fill="none" stroke="#cfd5dc" stroke-width="4.5" stroke-linecap="round"/>
        <rect x="8" y="51" width="23" height="36" rx="10" fill="#ff8a1f" stroke="${K}" stroke-width="3"/>
        <rect x="69" y="51" width="23" height="36" rx="10" fill="#ff8a1f" stroke="${K}" stroke-width="3"/>
        <rect x="25" y="56" width="10" height="26" rx="4" fill="#2b2b2b"/>
        <rect x="65" y="56" width="10" height="26" rx="4" fill="#2b2b2b"/>
        ${shine(15, 60, 3, 7, 0, 0.6)}${shine(76, 60, 3, 7, 0, 0.6)}`)),
    },
    {
      id: 'rt-cd', name: 'CD', group: 'rt-musik', ratio: 1,
      svg: sq(`<defs><linearGradient id="r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e6f3ff"/><stop offset=".22" stop-color="#ffc9ec"/><stop offset=".42" stop-color="#d2ffe6"/><stop offset=".6" stop-color="#c4d4ff"/><stop offset=".8" stop-color="#fff0b8"/><stop offset="1" stop-color="#d7dbe4"/></linearGradient></defs>
        <path fill-rule="evenodd" d="M6 50a44 44 0 1 0 88 0a44 44 0 1 0 -88 0ZM45 50a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z" fill="url(#r)" stroke="#8e97a3" stroke-width="1.4"/>
        <path d="M50 6L60 50L50 94L40 50Z" fill="#fff" opacity=".45"/>
        <path d="M6 50L50 44L94 50L50 56Z" fill="#fff" opacity=".25"/>
        <path fill-rule="evenodd" d="M35 50a15 15 0 1 0 30 0a15 15 0 1 0 -30 0ZM45 50a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z" fill="#eef1f5" stroke="#8e97a3" stroke-width="1"/>`),
    },

    /* ---------- Kilau & tempelan ---------- */
    {
      id: 'rt-chrome-star', name: 'Bintang krom', group: 'rt-kilau', ratio: 1,
      svg: sq(`<defs>${CHROME}</defs>
        <polygon points="${starPts(50, 53, 40, 0.5)}" fill="#59626d" stroke="#59626d" stroke-width="13" stroke-linejoin="round"/>
        <polygon points="${starPts(50, 53, 40, 0.5)}" fill="url(#cr)" stroke="url(#cr)" stroke-width="9" stroke-linejoin="round"/>
        <g stroke="#6f7883" stroke-width="1.4" opacity=".7">${[0, 1, 2, 3, 4].map((i) => {
          const a = -Math.PI / 2 + Math.PI / 5 + (i * 2 * Math.PI) / 5;
          return `<path d="M50 53L${f(50 + Math.cos(a) * 20)} ${f(53 + Math.sin(a) * 20)}"/>`;
        }).join('')}</g>
        <path d="M50 18L54 40" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M20 44L38 46" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>
        ${shine(60, 62, 6, 2.5, 35, 0.8)}`),
    },
    {
      id: 'rt-sparkle', name: 'Kilau krom', group: 'rt-kilau', ratio: 1,
      svg: sq(`<defs>${CHROME}</defs>
        <path d="${sparkPath(60, 42, 36)}" fill="url(#cr)" stroke="#59626d" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="${sparkPath(24, 76, 19)}" fill="url(#cr)" stroke="#59626d" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M60 10L62 36" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M30 42L56 42" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".85"/>
        <path d="M24 60L25 72" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>`),
    },
    {
      id: 'rt-denim-star', name: 'Bintang jins', group: 'rt-kilau', ratio: 1,
      svg: sq(`<defs><pattern id="dn" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="3.2" height="3.2" fill="#3f66ad"/><rect width="1.4" height="3.2" fill="#6a90d2"/></pattern></defs>
        <polygon points="${starPts(50, 53, 45, 0.5, 0.08)}" fill="#2a4a85" stroke="#2a4a85" stroke-width="4" stroke-linejoin="round"/>
        <polygon points="${starPts(50, 53, 44, 0.5, 0.08)}" fill="url(#dn)"/>
        <polygon points="${starPts(50, 53, 35, 0.5, 0.08)}" fill="none" stroke="#e9f0ff" stroke-width="1.8" stroke-dasharray="3 2.4" stroke-linejoin="round"/>
        <polygon points="${starPts(50, 53, 44, 0.5, 0.08)}" fill="none" stroke="#c9d7f2" stroke-width="1" stroke-dasharray="1 1.5" opacity=".8"/>`),
    },
    {
      id: 'rt-disco', name: 'Bola disko', group: 'rt-kilau', ratio: 1,
      svg: sq((() => {
        let tiles = '';
        let i = 0;
        for (let y = 16; y < 92; y += 6.5) {
          for (let x = 12; x < 90; x += 6.5) {
            i++;
            const v = (i * 37) % 11;
            if (v < 3) tiles += `<rect x="${f(x)}" y="${f(y)}" width="5.6" height="5.6" fill="#fff" opacity="${(0.35 + v * 0.2).toFixed(2)}"/>`;
            else if (v > 8) tiles += `<rect x="${f(x)}" y="${f(y)}" width="5.6" height="5.6" fill="#2d333a" opacity=".45"/>`;
          }
        }
        const lon = [0.25, 0.5, 0.72, 0.9, 1].map((k) => `<ellipse cx="50" cy="54" rx="${f(40 * k)}" ry="40"/>`).join('');
        return `<defs><radialGradient id="g" cx=".36" cy=".32" r=".8"><stop offset="0" stop-color="#ffffff"/><stop offset=".45" stop-color="#b9c0c9"/><stop offset="1" stop-color="#3b4149"/></radialGradient><clipPath id="c"><circle cx="50" cy="54" r="40"/></clipPath></defs>
          <rect x="47" y="4" width="6" height="11" rx="1.5" fill="#8b929b" stroke="#4b5159" stroke-width="1"/>
          <circle cx="50" cy="54" r="40" fill="url(#g)"/>
          <g clip-path="url(#c)">${tiles}
            <g fill="none" stroke="#5b626b" stroke-width=".9">${lon}${[22, 28.5, 35, 41.5, 48, 54.5, 61, 67.5, 74, 80.5, 87].map((y) => `<path d="M8 ${y}H92"/>`).join('')}</g>
          </g>
          <circle cx="50" cy="54" r="40" fill="none" stroke="#454b53" stroke-width="1.6"/>
          <path d="${sparkPath(32, 34, 12, 0.12)}" fill="#fff"/>`;
      })()),
    },
    {
      id: 'rt-googly', name: 'Mata goyang', group: 'rt-kilau', ratio: 75 / 120,
      svg: svg('0 0 120 75', 240, 150, `<defs><radialGradient id="w" cx=".45" cy=".4" r=".62"><stop offset=".72" stop-color="#ffffff"/><stop offset="1" stop-color="#c9ced5"/></radialGradient></defs>
        <circle cx="34" cy="39" r="28" fill="url(#w)" stroke="#9aa1a9" stroke-width="2"/>
        <circle cx="41" cy="48" r="15" fill="#111"/>${shine(36, 42, 4.5, 3, -30, 0.85)}
        <circle cx="88" cy="35" r="26" fill="url(#w)" stroke="#9aa1a9" stroke-width="2"/>
        <circle cx="95" cy="43" r="14" fill="#111"/>${shine(90, 37, 4.2, 2.8, -30, 0.85)}
        ${shine(24, 22, 8, 4, -35, 0.9)}${shine(78, 19, 7, 3.6, -35, 0.9)}`),
    },
    {
      id: 'rt-gold-star', name: 'Bintang glitter', group: 'rt-kilau', ratio: 1,
      svg: sq(`<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#d9b65a"/><stop offset="1" stop-color="#a5822f"/></linearGradient>
        <pattern id="gl" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".75" fill="#fffbe6"/><circle cx="3" cy="2.8" r=".6" fill="#8a6a1e"/></pattern></defs>
        <polygon points="${starPts(50, 53, 44, 0.5, -0.12)}" fill="url(#g)" stroke="#8a6a1e" stroke-width="2.4" stroke-linejoin="round"/>
        <polygon points="${starPts(50, 53, 44, 0.5, -0.12)}" fill="url(#gl)" opacity=".75"/>`),
    },
    {
      id: 'rt-starburst', name: 'Ledakan kuning', group: 'rt-kilau', ratio: 1,
      svg: sq(`<polygon points="${starPts(50, 50, 46, 0.55, 0.1, 12)}" fill="#ffd21f" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/>
        <polygon points="${starPts(50, 50, 30, 0.6, 0.35, 12)}" fill="#fff3a0" opacity=".8"/>`),
    },

    /* ---------- Mading sekolah ---------- */
    {
      id: 'rt-megaphone', name: 'Toa halftone', group: 'rt-mading', ratio: 100 / 130,
      svg: svg('0 0 130 100', 390, 300, cut(`
        <path d="M44 66L4 84L10 97L52 80Z" fill="#e4e4e4"/><path d="M44 66L4 84L10 97L52 80Z" fill="url(#ht)" opacity=".5"/>
        <path d="M30 40L84 14V86L30 60Z" fill="url(#mg)" stroke="#1f1f1f" stroke-width="2" stroke-linejoin="round"/>
        <path d="M30 40L84 14V86L30 60Z" fill="url(#ht)" opacity=".38"/>
        <rect x="20" y="39" width="13" height="22" rx="3" fill="#2a2a2a" stroke="#1f1f1f" stroke-width="2"/>
        <ellipse cx="85" cy="50" rx="8" ry="36" fill="#d9d9d9" stroke="#1f1f1f" stroke-width="2"/>
        <ellipse cx="87" cy="50" rx="4.5" ry="29" fill="#2a2a2a"/>
        <path d="M50 58L50 76H60L62 62Z" fill="#3a3a3a" stroke="#1f1f1f" stroke-width="1.6" stroke-linejoin="round"/>
        <rect x="40" y="66" width="26" height="21" rx="9" fill="#efefef" stroke="#1f1f1f" stroke-width="1.8"/>
        <rect x="40" y="66" width="26" height="21" rx="9" fill="url(#ht)" opacity=".4"/>
        <path d="M43 72H63M43 77.5H63M43 83H61" stroke="#1f1f1f" stroke-width="1.1" opacity=".7"/>
        <g stroke-linecap="round">
          <path d="M100 30L119 18M103 50H125M100 70L119 82" stroke="#1f1f1f" stroke-width="7.5"/>
          <path d="M100 30L119 18M103 50H125M100 70L119 82" stroke="#ffd23f" stroke-width="4.2"/>
        </g>`, `${HT('ht')}<linearGradient id="mg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f4f4"/><stop offset=".55" stop-color="#8e8e8e"/><stop offset="1" stop-color="#d6d6d6"/></linearGradient>`)),
    },
    {
      id: 'rt-speech', name: 'Balon "..."', group: 'rt-mading', ratio: 90 / 120,
      svg: svg('0 0 120 90', 360, 270, `<path d="M60 8C90 8 113 22 113 40C113 58 92 70 64 70C56 70 49 69 43 67L14 84L26 62C14 56 7 48 7 40C7 22 30 8 60 8Z" fill="#f3f3f1" stroke="#2b2b2b" stroke-width="3" stroke-linejoin="round"/>
        <path d="M18 42C18 28 34 18 56 16" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".9"/>
        <circle cx="44" cy="40" r="5" fill="#1b1b1b"/><circle cx="60" cy="40" r="5" fill="#1b1b1b"/><circle cx="76" cy="40" r="5" fill="#1b1b1b"/>`),
    },
    {
      id: 'rt-exclaim', name: 'Tanda seru', group: 'rt-mading', ratio: 100 / 60,
      svg: svg('0 0 60 100', 150, 250, cut(`<g transform="rotate(-10 30 50)">
        <path d="M14 8L46 6L38 66L22 67Z" fill="#c8191e"/><path d="M14 8L46 6L44 20L15 21Z" fill="#e0353a" opacity=".7"/>
        <path d="M22 74L38 73L41 89L30 96L19 88Z" fill="#c8191e"/></g>`, '', 4)),
    },
    {
      id: 'rt-question', name: 'Tanda tanya', group: 'rt-mading', ratio: 100 / 80,
      svg: svg('0 0 80 100', 200, 250, cut(`<g transform="rotate(8 40 50)">
        <path d="M20 34C20 18 31 9 43 9C57 9 66 19 66 30C66 43 55 47 47 53C43 56 42 60 42 67" fill="none" stroke="#f08896" stroke-width="16" stroke-linejoin="round"/>
        <path d="M26 30C27 21 34 16 42 16" fill="none" stroke="#f7b3bc" stroke-width="5" stroke-linecap="round"/>
        <rect x="33" y="76" width="18" height="17" rx="2" fill="#f08896"/></g>`, '', 4)),
    },
    {
      id: 'rt-slr', name: 'Kamera film', group: 'rt-mading', ratio: 90 / 120,
      svg: svg('0 0 120 90', 360, 270, cut(`
        <path d="M44 22L50 10H74L80 22Z" fill="#cfd3d8" stroke="#1d1d1d" stroke-width="2" stroke-linejoin="round"/>
        <rect x="10" y="22" width="100" height="56" rx="6" fill="#1f1f1f" stroke="#111" stroke-width="2"/>
        <rect x="10" y="22" width="100" height="16" rx="5" fill="#d9dde2" stroke="#1d1d1d" stroke-width="2"/>
        <rect x="16" y="14" width="16" height="9" rx="2" fill="#2a2a2a"/><rect x="88" y="15" width="14" height="8" rx="2" fill="#2a2a2a"/>
        <g fill="#2b2b2b" opacity=".6">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="14" y="${42 + i * 4}" width="92" height="1.4"/>`).join('')}</g>
        <circle cx="60" cy="54" r="22" fill="#cfd3d8" stroke="#1d1d1d" stroke-width="2"/>
        <circle cx="60" cy="54" r="16" fill="#151515"/>
        <circle cx="60" cy="54" r="10" fill="#2e3a40"/>
        ${shine(55, 49, 4, 2.4, -35, 0.85)}
        <text x="60" y="34" text-anchor="middle" ${SANS} font-weight="700" font-size="7" fill="#1d1d1d" letter-spacing="1">AM-1</text>`, '', 2.6)),
    },
    {
      id: 'rt-laptop', name: 'Laptop halftone', group: 'rt-mading', ratio: 100 / 120,
      svg: svg('0 0 120 100', 360, 300, cut(`
        <path d="M24 10H96L100 62H20Z" fill="#2b2b2b" stroke="#111" stroke-width="2" stroke-linejoin="round"/>
        <path d="M29 15H91L94 57H26Z" fill="#4a4a4a"/><path d="M29 15H91L94 57H26Z" fill="url(#hw)" opacity=".35"/>
        <path d="M8 66H112L104 92H16Z" fill="#cfcfcf" stroke="#111" stroke-width="2" stroke-linejoin="round"/>
        <path d="M8 66H112L104 92H16Z" fill="url(#ht)" opacity=".45"/>
        <g fill="#3a3a3a">${[0, 1, 2].map((r) => [0, 1, 2, 3, 4, 5, 6, 7, 8].map((c) => `<rect x="${f(22 + c * 8.6 - r * 0.6)}" y="${70 + r * 6}" width="6.6" height="4" rx="1"/>`).join('')).join('')}</g>
        <path d="M30 86C26 76 34 70 44 72L52 80L48 90Z" fill="#e9e9e9" stroke="#111" stroke-width="1.6"/>
        <path d="M90 86C94 76 86 70 76 72L68 80L72 90Z" fill="#e9e9e9" stroke="#111" stroke-width="1.6"/>
        <path d="M30 86C26 76 34 70 44 72L52 80L48 90Z" fill="url(#ht)" opacity=".4"/>
        <path d="M90 86C94 76 86 70 76 72L68 80L72 90Z" fill="url(#ht)" opacity=".4"/>`, `${HT('ht')}${HT('hw', '#ffffff', 3.4, 0.9)}`, 2.6)),
    },
    {
      id: 'rt-binder', name: 'Penjepit kertas', group: 'rt-mading', ratio: 70 / 120,
      svg: svg('0 0 120 70', 360, 210, `<defs><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a5f9b"/><stop offset="1" stop-color="#1b335f"/></linearGradient><linearGradient id="w" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9aa3ad"/><stop offset=".5" stop-color="#f4f6f8"/><stop offset="1" stop-color="#7d8691"/></linearGradient></defs>
        <path d="M34 32L42 6H78L86 32" fill="none" stroke="#3b4048" stroke-width="5.5" stroke-linejoin="round"/>
        <path d="M34 32L42 6H78L86 32" fill="none" stroke="url(#w)" stroke-width="3" stroke-linejoin="round"/>
        <path d="M8 64L20 30H100L112 64Z" fill="url(#b)" stroke="#132544" stroke-width="2" stroke-linejoin="round"/>
        <path d="M20 30H100L103 38H17Z" fill="#5d84c4" opacity=".7"/>
        <rect x="10" y="60" width="100" height="6" rx="2" fill="#132544"/>
        <circle cx="60" cy="46" r="4" fill="#132544" opacity=".6"/>`),
    },
    {
      id: 'rt-pin', name: 'Peniti', group: 'rt-mading', ratio: 50 / 120,
      svg: svg('0 0 120 50', 360, 150, `<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6f8fa"/><stop offset=".5" stop-color="#8f98a3"/><stop offset="1" stop-color="#dfe3e8"/></linearGradient></defs>
        <g fill="none" stroke-linecap="round">
          <path d="M18 18L96 30M18 32L100 30" stroke="#4b5159" stroke-width="4.5"/>
          <path d="M18 18L96 30M18 32L100 30" stroke="url(#s)" stroke-width="2.4"/>
          <circle cx="16" cy="25" r="8.5" stroke="#4b5159" stroke-width="4.5"/>
          <circle cx="16" cy="25" r="8.5" stroke="url(#s)" stroke-width="2.4"/>
        </g>
        <path d="M92 22H112C115 22 116 24 116 26V34C116 36 115 38 112 38H92Z" fill="url(#s)" stroke="#4b5159" stroke-width="1.8"/>`),
    },

    /* ---------- Jajan & mainan ---------- */
    {
      id: 'rt-lollipop', name: 'Permen loli', group: 'rt-jajan', ratio: 120 / 80,
      svg: svg('0 0 80 120', 200, 300, `<rect x="37" y="62" width="6" height="54" rx="3" fill="#fbfbfb" stroke="#c9c9c9" stroke-width="1.2"/>
        <circle cx="40" cy="38" r="32" fill="#ff4f8b" stroke="#b81f57" stroke-width="2"/>
        <path d="${spiralPath(40, 38, 29, 3)}" fill="none" stroke="#fff3f8" stroke-width="5.5" stroke-linecap="round"/>
        <path d="${spiralPath(40, 38, 29, 3)}" fill="none" stroke="#6fd0ff" stroke-width="2" stroke-linecap="round" stroke-dasharray="7 9"/>
        ${shine(28, 22, 9, 4.5, -35, 0.7)}`),
    },
    {
      id: 'rt-cupcake', name: 'Kue mangkuk', group: 'rt-jajan', ratio: 1,
      svg: sq(`<path d="M20 56L28 94H72L80 56Z" fill="#f59cc4" stroke="#b94d80" stroke-width="2" stroke-linejoin="round"/>
        <g stroke="#d96fa0" stroke-width="1.6">${[30, 38, 46, 54, 62, 70].map((x) => `<path d="M${x} 58L${f(x + (x - 50) * 0.08)} 92"/>`).join('')}</g>
        <path d="M14 58C10 46 22 40 28 42C26 30 40 26 46 32C48 20 66 22 66 32C76 28 86 38 80 46C90 50 86 62 78 60Z" fill="#fff6e6" stroke="#d9c3a5" stroke-width="2" stroke-linejoin="round"/>
        <path d="M24 50C34 46 44 52 54 48C62 45 70 50 76 48" fill="none" stroke="#ead9bf" stroke-width="2" stroke-linecap="round"/>
        <g>${[[30, 46, '#ff5f8a'], [44, 40, '#57c5ff'], [58, 44, '#ffd23f'], [66, 52, '#7be08a'], [38, 54, '#b48cff'], [52, 34, '#ff8a3d']].map(([x, y, c], i) => `<rect x="${x}" y="${y}" width="6" height="2.4" rx="1.2" fill="${c}" transform="rotate(${i * 37} ${x + 3} ${y + 1})"/>`).join('')}</g>
        <circle cx="56" cy="20" r="8" fill="#e5203f" stroke="#9c1029" stroke-width="1.6"/>${shine(53, 17, 2.6, 1.6, -30, 0.85)}
        <path d="M56 12C57 7 61 5 64 4" fill="none" stroke="#5a3b1f" stroke-width="1.8" stroke-linecap="round"/>`),
    },
    {
      id: 'rt-blueberry', name: 'Blueberry', group: 'rt-jajan', ratio: 1,
      svg: sq(`<defs><radialGradient id="b" cx=".38" cy=".34" r=".72"><stop offset="0" stop-color="#8aa3d8"/><stop offset=".5" stop-color="#3c5597"/><stop offset="1" stop-color="#1b2850"/></radialGradient></defs>
        <circle cx="50" cy="52" r="42" fill="url(#b)"/>
        <circle cx="50" cy="52" r="42" fill="#c9d6f0" opacity=".18"/>
        <polygon points="${starPts(50, 26, 10, 0.45, 0.2)}" fill="#22305c" stroke="#121a35" stroke-width="1.5" stroke-linejoin="round"/>
        <circle cx="50" cy="26" r="3" fill="#121a35"/>
        ${shine(34, 42, 9, 5, -30, 0.35)}`),
    },
    {
      id: 'rt-icecream', name: 'Es krim', group: 'rt-jajan', ratio: 120 / 80,
      svg: svg('0 0 80 120', 200, 300, `<defs><clipPath id="c"><path d="M18 58L40 116L62 58Z"/></clipPath></defs>
        <path d="M18 58L40 116L62 58Z" fill="#d9a35f" stroke="#9c6a2f" stroke-width="2" stroke-linejoin="round"/>
        <g clip-path="url(#c)" stroke="#b07a3c" stroke-width="1.6">${[-20, -8, 4, 16, 28, 40, 52, 64].map((o) => `<path d="M${o} 58L${o + 50} 120M${o + 50} 58L${o} 120"/>`).join('')}</g>
        <path d="M12 60C8 52 16 46 22 48C20 40 30 36 36 40C38 34 50 34 52 40C60 38 68 46 62 52C70 54 70 62 64 62Z" fill="#fffaf0" stroke="#d8cbb3" stroke-width="2" stroke-linejoin="round"/>
        <path d="M18 44C16 36 26 30 32 33C34 25 48 25 50 32C58 30 64 38 58 44Z" fill="#fffaf0" stroke="#d8cbb3" stroke-width="2" stroke-linejoin="round"/>
        <path d="M26 30C26 22 34 18 40 20C44 12 54 16 52 24C56 26 54 32 50 32Z" fill="#fffaf0" stroke="#d8cbb3" stroke-width="2" stroke-linejoin="round"/>
        <path d="M44 18C46 12 50 8 56 8" fill="none" stroke="#d8cbb3" stroke-width="5" stroke-linecap="round"/>
        <path d="M44 18C46 12 50 8 56 8" fill="none" stroke="#fffaf0" stroke-width="2.6" stroke-linecap="round"/>
        ${shine(26, 44, 5, 2.4, -20, 0.9)}`),
    },
    {
      id: 'rt-mushroom', name: 'Jamur merah', group: 'rt-jajan', ratio: 1,
      svg: sq(`<defs><radialGradient id="r" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#ff6a5a"/><stop offset=".6" stop-color="#e0261f"/><stop offset="1" stop-color="#9c120f"/></radialGradient></defs>
        <path d="M34 56C34 78 36 90 50 92C64 90 66 78 66 56Z" fill="#f7ead2" stroke="#b89b6e" stroke-width="2"/>
        <path d="M8 58C8 30 26 10 50 10C74 10 92 30 92 58C78 64 22 64 8 58Z" fill="url(#r)" stroke="#8a100d" stroke-width="2" stroke-linejoin="round"/>
        <g fill="#fffaf0">${[[30, 30, 8], [56, 22, 7], [74, 40, 8.5], [46, 46, 6], [20, 50, 5]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.85}"/>`).join('')}</g>
        ${shine(36, 20, 8, 3.5, -30, 0.5)}`),
    },
    {
      id: 'rt-apple', name: 'Apel hati', group: 'rt-jajan', ratio: 1,
      svg: sq(`<defs><radialGradient id="a" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="#ff6b6b"/><stop offset=".6" stop-color="#d0171f"/><stop offset="1" stop-color="#7d0a10"/></radialGradient></defs>
        <path d="M50 26C40 18 14 18 12 46C10 74 30 94 44 92C48 91 52 91 56 92C70 94 90 74 88 46C86 18 60 18 50 26Z" fill="url(#a)" stroke="#6b080c" stroke-width="2"/>
        <path d="M60 68C46 58 50 44 60 46C64 40 76 42 74 54C72 62 64 66 60 68Z" fill="#fff1d6" stroke="#d9b98a" stroke-width="2.2"/>
        <path d="M50 26C50 18 52 12 56 8" fill="none" stroke="#5a3b1f" stroke-width="3" stroke-linecap="round"/>
        <path d="M54 16C60 6 72 6 76 10C70 18 60 20 54 16Z" fill="#4cbf3a" stroke="#2a7a20" stroke-width="1.6"/>
        ${shine(26, 40, 7, 3.4, -45, 0.6)}`),
    },
    {
      id: 'rt-eightball', name: 'Bola 8', group: 'rt-jajan', ratio: 1,
      svg: sq(`<defs><radialGradient id="b" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#5a5a5a"/><stop offset=".45" stop-color="#141414"/><stop offset="1" stop-color="#000"/></radialGradient></defs>
        <circle cx="50" cy="50" r="44" fill="url(#b)"/>
        <circle cx="46" cy="44" r="18" fill="#fafafa"/>
        <text x="46" y="53" text-anchor="middle" ${BOLD} font-size="26" fill="#111">8</text>
        ${shine(30, 24, 10, 5, -35, 0.45)}`),
    },
    {
      id: 'rt-heart', name: 'Hati kilap', group: 'rt-jajan', ratio: 1,
      svg: sq(`<defs><radialGradient id="h" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#ff7d8f"/><stop offset=".55" stop-color="#e2122f"/><stop offset="1" stop-color="#8e0819"/></radialGradient></defs>
        <path d="M50 90C20 68 5 52 5 33C5 18 16 8 30 8C39 8 46 13 50 21C54 13 61 8 70 8C84 8 95 18 95 33C95 52 80 68 50 90Z" fill="url(#h)" stroke="#6e0614" stroke-width="2"/>
        <path d="${spiralPath(52, 42, 18, 2.6)}" fill="none" stroke="#ffd7dd" stroke-width="2.4" stroke-linecap="round" opacity=".75"/>
        ${shine(24, 24, 9, 4.6, -40, 0.75)}`),
    },
    {
      id: 'rt-flower', name: 'Bunga jahit', group: 'rt-jajan', ratio: 1,
      svg: sq(`<defs><pattern id="fe" width="3" height="3" patternUnits="userSpaceOnUse"><rect width="3" height="3" fill="#3d82d6"/><circle cx="1.5" cy="1.5" r=".6" fill="#5c9ae6"/></pattern></defs>
        <g transform="translate(50 50)">${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="-25" rx="17" ry="23" fill="url(#fe)" stroke="#1f5fae" stroke-width="2" transform="rotate(${a})"/>`).join('')}
        ${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="0" cy="-25" rx="12" ry="17" fill="none" stroke="#e8f2ff" stroke-width="1.5" stroke-dasharray="2.6 2.2" transform="rotate(${a})"/>`).join('')}
        <circle r="12" fill="#3d82d6" stroke="#1f5fae" stroke-width="2"/><circle r="8" fill="none" stroke="#e8f2ff" stroke-width="1.5" stroke-dasharray="2.4 2"/></g>`),
    },
    {
      id: 'rt-crochet', name: 'Dompet rajut', group: 'rt-jajan', ratio: 70 / 140,
      svg: svg('0 0 140 70', 420, 210, `<defs><pattern id="kn" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 0L2.5 4L5 0" fill="none" stroke="#d6c49a" stroke-width="1"/></pattern></defs>
        <rect x="6" y="8" width="128" height="54" rx="10" fill="#f6ebc8" stroke="#c9b27a" stroke-width="2"/>
        <rect x="6" y="8" width="128" height="54" rx="10" fill="url(#kn)"/>
        <rect x="6" y="8" width="128" height="9" rx="4" fill="#f2b8cf" stroke="#d98aab" stroke-width="1.4"/>
        <polygon points="${starPts(44, 39, 18, 0.48)}" fill="#f0619a" stroke="#c43c75" stroke-width="1.6" stroke-linejoin="round"/>
        <polygon points="${starPts(96, 39, 18, 0.48)}" fill="#f0619a" stroke="#c43c75" stroke-width="1.6" stroke-linejoin="round"/>`),
    },
    {
      id: 'rt-kacang', name: 'Kacang Cilik', group: 'rt-jajan', ratio: 1,
      svg: sq(`<defs><radialGradient id="p" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#f1d3a6"/><stop offset="1" stop-color="#c79a63"/></radialGradient></defs>
        <ellipse cx="38" cy="92" rx="8" ry="5" fill="#7a4a24"/><ellipse cx="62" cy="92" rx="8" ry="5" fill="#7a4a24"/>
        <path d="M50 22C70 22 78 36 74 50C72 56 72 60 76 68C80 80 68 92 50 92C32 92 20 80 24 68C28 60 28 56 26 50C22 36 30 22 50 22Z" fill="url(#p)" stroke="#8c6236" stroke-width="2"/>
        <g fill="#b98a55" opacity=".55">${[[36, 66], [62, 72], [48, 80], [66, 58], [32, 78]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2"/>`).join('')}</g>
        <path d="M76 64C84 62 88 66 86 70" fill="none" stroke="#8c6236" stroke-width="3" stroke-linecap="round"/>
        <circle cx="86" cy="72" r="5.5" fill="#ff8a3d" stroke="#c4561a" stroke-width="1.4"/>
        <ellipse cx="50" cy="44" rx="18" ry="17" fill="#ffe3cf" stroke="#d1a283" stroke-width="1.6"/>
        <path d="M33 40C34 30 42 27 50 27C58 27 66 30 67 40C60 36 56 38 50 35C44 38 40 36 33 40Z" fill="#2b2420"/>
        <ellipse cx="43" cy="47" rx="2.6" ry="3.2" fill="#1b1b1b"/><ellipse cx="57" cy="47" rx="2.6" ry="3.2" fill="#1b1b1b"/>
        <circle cx="42.2" cy="45.8" r=".9" fill="#fff"/><circle cx="56.2" cy="45.8" r=".9" fill="#fff"/>
        <ellipse cx="39" cy="53" rx="3.6" ry="2" fill="#ff9aa8" opacity=".65"/><ellipse cx="61" cy="53" rx="3.6" ry="2" fill="#ff9aa8" opacity=".65"/>
        <path d="M48 54Q50 55.5 52 54" stroke="#9c5a45" stroke-width="1.4" fill="none" stroke-linecap="round"/>
        <path d="M28 26C28 14 38 8 50 8C62 8 72 14 72 26Z" fill="#8a5a2e" stroke="#5c3a1a" stroke-width="2"/>
        <path d="M24 26H78C80 26 80 31 76 31H26C22 31 22 26 24 26Z" fill="#6e4522" stroke="#5c3a1a" stroke-width="1.6"/>
        ${shine(40, 14, 6, 2.4, -20, 0.4)}`),
    },
    {
      id: 'rt-instacam', name: 'Kamera instan', group: 'rt-jajan', ratio: 100 / 120,
      svg: svg('0 0 120 100', 360, 300, `<defs><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e4e4e2"/></linearGradient><radialGradient id="l" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#3f8f86"/><stop offset=".5" stop-color="#16302d"/><stop offset="1" stop-color="#050505"/></radialGradient></defs>
        <rect x="8" y="8" width="104" height="58" rx="10" fill="url(#w)" stroke="#9a9a98" stroke-width="1.6"/>
        <path d="M8 58H112V82C112 88 108 92 102 92H18C12 92 8 88 8 82Z" fill="#222" stroke="#111" stroke-width="1.6"/>
        <rect x="26" y="76" width="68" height="6" rx="3" fill="#0b0b0b"/>
        <rect x="16" y="15" width="20" height="24" rx="3" fill="#e9e9e9" stroke="#9a9a98" stroke-width="1.4"/>
        <g stroke="#bdbdbd" stroke-width="1">${[19, 22, 25, 28, 31, 34].map((y) => `<path d="M18 ${y}H34"/>`).join('')}</g>
        <circle cx="62" cy="36" r="22" fill="#1d1d1d" stroke="#0b0b0b" stroke-width="1.6"/>
        <circle cx="62" cy="36" r="15" fill="url(#l)"/>
        ${shine(57, 31, 4, 2.4, -35, 0.85)}
        <rect x="88" y="14" width="18" height="16" rx="3" fill="#1d1d1d"/><rect x="92" y="18" width="10" height="8" rx="1.5" fill="#56676a"/>
        <circle cx="22" cy="50" r="7" fill="#e5322d" stroke="#9c1a16" stroke-width="1.4"/>${shine(20, 48, 2.2, 1.3, -30, 0.8)}
        <rect x="88" y="40" width="16" height="6" rx="3" fill="#ffc21a" stroke="#b78300" stroke-width="1"/>
        <text x="60" y="70" text-anchor="middle" ${SANS} font-weight="700" font-size="6.5" fill="#f2f2f2" letter-spacing="1.2">★ ALMSYH-CAM</text>`),
    },
    {
      id: 'rt-phone', name: 'Gagang telepon', group: 'rt-jajan', ratio: 120 / 60,
      svg: svg('0 0 60 120', 150, 300, `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a3a3a"/><stop offset=".35" stop-color="#151515"/><stop offset="1" stop-color="#050505"/></linearGradient></defs>
        <path d="M22 24C12 44 12 76 22 96" fill="none" stroke="#050505" stroke-width="15" stroke-linecap="round"/>
        <path d="M22 24C12 44 12 76 22 96" fill="none" stroke="url(#g)" stroke-width="11" stroke-linecap="round"/>
        <path d="M10 8C26 4 48 8 52 20C54 28 46 34 36 34C24 34 14 30 10 22Z" fill="url(#g)" stroke="#050505" stroke-width="1.6"/>
        <path d="M10 112C26 116 48 112 52 100C54 92 46 86 36 86C24 86 14 90 10 98Z" fill="url(#g)" stroke="#050505" stroke-width="1.6"/>
        <g fill="#3a3a3a">${[[34, 18], [40, 22], [28, 22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6"/>`).join('')}${[[34, 102], [40, 98], [28, 98]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6"/>`).join('')}</g>
        ${shine(18, 60, 2, 16, 4, 0.25)}`),
    },

    /* ---------- Desktop jadul ---------- */
    {
      id: 'rt-cursor', name: 'Kursor', group: 'rt-desktop', ratio: 100 / 70,
      svg: svg('0 0 70 100', 175, 250, `<defs><linearGradient id="c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".6" stop-color="#eef1f5"/><stop offset="1" stop-color="#c9d0d8"/></linearGradient></defs>
        <path d="M10 6V80L28 63L40 92L53 86L41 58H64Z" fill="url(#c)" stroke="#111" stroke-width="4.5" stroke-linejoin="miter"/>`),
    },
    {
      id: 'rt-hourglass', name: 'Jam pasir', group: 'rt-desktop', ratio: 100 / 70,
      svg: svg('0 0 70 100', 175, 250, `<rect x="8" y="6" width="54" height="10" rx="2" fill="#a0662f" stroke="#3b2414" stroke-width="2"/>
        <rect x="8" y="84" width="54" height="10" rx="2" fill="#a0662f" stroke="#3b2414" stroke-width="2"/>
        <path d="M16 16H54C54 34 42 42 38 50C42 58 54 66 54 84H16C16 66 28 58 32 50C28 42 16 34 16 16Z" fill="#dff3ff" stroke="#3b6b8f" stroke-width="2"/>
        <path d="M22 24H48C46 32 38 38 35 44C32 38 24 32 22 24Z" fill="#f2c14e"/>
        <path d="M35 52V74M20 82C22 72 30 70 35 70C40 70 48 72 50 82Z" fill="#f2c14e" stroke="#f2c14e" stroke-width="1.6"/>
        ${shine(22, 30, 2, 8, 0, 0.8)}`),
    },
    {
      id: 'rt-folder', name: 'Folder', group: 'rt-desktop', ratio: 80 / 100,
      svg: svg('0 0 100 80', 250, 200, `<path d="M6 14C6 11 8 9 11 9H38L46 17H89C92 17 94 19 94 22V68C94 71 92 73 89 73H11C8 73 6 71 6 68Z" fill="#e9b52d" stroke="#8a6200" stroke-width="2"/>
        <rect x="16" y="20" width="56" height="34" fill="#ffffff" stroke="#9aa1a9" stroke-width="1.2" transform="rotate(-4 44 37)"/>
        <g stroke="#9aa1a9" stroke-width="1.2">${[27, 33, 39].map((y) => `<path d="M22 ${y}H62" transform="rotate(-4 44 37)"/>`).join('')}</g>
        <path d="M4 30C4 27 6 25 9 25H91C94 25 96 27 95 30L91 69C91 71 89 73 86 73H14C11 73 9 71 9 69Z" fill="#ffd35c" stroke="#8a6200" stroke-width="2"/>
        <path d="M10 31H90" stroke="#fff3c4" stroke-width="2"/>`),
    },
    {
      id: 'rt-floppy', name: 'Disket', group: 'rt-desktop', ratio: 1,
      svg: sq(`<path d="M10 14C10 11 12 9 15 9H78L90 21V85C90 88 88 90 85 90H15C12 90 10 88 10 85Z" fill="#2d4f9e" stroke="#16295a" stroke-width="2.2"/>
        <rect x="28" y="9" width="40" height="26" fill="#c9cfd6" stroke="#6c747d" stroke-width="1.6"/>
        <rect x="54" y="13" width="9" height="18" fill="#2d4f9e"/>
        <rect x="20" y="48" width="60" height="38" rx="2" fill="#fffdf5" stroke="#9aa1a9" stroke-width="1.2"/>
        <path d="M20 54H80" stroke="#e8505b" stroke-width="2.2"/>
        <text x="50" y="72" text-anchor="middle" ${HAND} font-size="10" fill="#1d3f8f">foto kita</text>`),
    },
    {
      id: 'rt-mail', name: 'Surat masuk', group: 'rt-desktop', ratio: 80 / 100,
      svg: svg('0 0 100 80', 250, 200, `<rect x="8" y="14" width="84" height="56" rx="4" fill="#fffdf5" stroke="#2b2b2b" stroke-width="2.4"/>
        <path d="M8 18L50 48L92 18" fill="none" stroke="#2b2b2b" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M8 66L38 40M92 66L62 40" stroke="#2b2b2b" stroke-width="1.6"/>
        <path d="M50 58C40 50 38 44 42 40C45 37 49 39 50 42C51 39 55 37 58 40C62 44 60 50 50 58Z" fill="#e5203f" stroke="#9c1029" stroke-width="1.4"/>`),
    },
    {
      id: 'rt-pixel-heart', name: 'Hati piksel', group: 'rt-desktop', ratio: 1,
      svg: sq('<g transform="translate(0 4)">' + pixels([
        '..KK...KK..',
        '.KRRK.KRRK.',
        'KRWRRKRRRRK',
        'KRWRRRRRRRK',
        'KRRRRRRRRRK',
        '.KRRRRRRRK.',
        '..KRRRRRK..',
        '...KRRRK...',
        '....KRK....',
        '.....K.....',
      ], { K: '#1b1b1b', R: '#ff3d6e', W: '#ffd1dc' }, 100 / 11) + '</g>'),
    },
    {
      id: 'rt-error', name: 'Jendela peringatan', group: 'rt-desktop', ratio: 100 / 160,
      svg: svg('0 0 160 100', 400, 250, `<defs><linearGradient id="t" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0a246a"/><stop offset="1" stop-color="#a6caf0"/></linearGradient></defs>
        <rect x="4" y="4" width="152" height="92" fill="#d4d0c8" stroke="#404040" stroke-width="2"/>
        <path d="M6 94V6H154" fill="none" stroke="#ffffff" stroke-width="2"/>
        <rect x="8" y="8" width="144" height="18" fill="url(#t)"/>
        <text x="13" y="21" ${SANS} font-weight="700" font-size="10" fill="#fff">Peringatan</text>
        <rect x="136" y="11" width="13" height="12" fill="#d4d0c8" stroke="#404040" stroke-width="1"/>
        <path d="M139.5 14L145.5 20M145.5 14L139.5 20" stroke="#111" stroke-width="1.8"/>
        <path d="M28 36L44 64H12Z" fill="#ffd21f" stroke="#111" stroke-width="1.8" stroke-linejoin="round"/>
        <text x="28" y="60" text-anchor="middle" ${BOLD} font-size="15" fill="#111">!</text>
        <text x="54" y="46" ${SANS} font-size="10" fill="#111">Kamu terlalu imut.</text>
        <text x="54" y="59" ${SANS} font-size="10" fill="#111">Lanjutkan?</text>
        <rect x="60" y="70" width="40" height="18" fill="#d4d0c8" stroke="#404040" stroke-width="1.4"/>
        <path d="M61 87V71H99" fill="none" stroke="#fff" stroke-width="1.4"/>
        <text x="80" y="83" text-anchor="middle" ${SANS} font-size="10" fill="#111">OK</text>`),
    },
    {
      id: 'rt-loading', name: 'Memuat...', group: 'rt-desktop', ratio: 70 / 200,
      svg: svg('0 0 200 70', 400, 140, `<rect x="4" y="4" width="192" height="62" fill="#d4d0c8" stroke="#404040" stroke-width="2"/>
        <path d="M6 64V6H194" fill="none" stroke="#ffffff" stroke-width="2"/>
        <text x="14" y="25" ${SANS} font-size="12" fill="#111">Memuat kenangan…</text>
        <rect x="14" y="34" width="172" height="22" fill="#ffffff" stroke="#808080" stroke-width="1.6"/>
        <g fill="#0a246a">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => `<rect x="${18 + i * 12}" y="38" width="9" height="14"/>`).join('')}</g>`),
    },
    {
      id: 'rt-smiley', name: 'Senyum', group: 'rt-desktop', ratio: 1,
      svg: sq(`<circle cx="50" cy="50" r="43" fill="#ffd21f" stroke="${K}" stroke-width="4"/>
        <ellipse cx="36" cy="40" rx="5" ry="9" fill="${K}"/><ellipse cx="64" cy="40" rx="5" ry="9" fill="${K}"/>
        <path d="M27 58C32 72 42 78 50 78C58 78 68 72 73 58" fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round"/>
        ${shine(30, 22, 10, 4.5, -30, 0.55)}`),
    },
    {
      id: 'rt-404', name: 'Error 404', group: 'rt-desktop', ratio: 0.45,
      svg: word('ERROR 404', 186, '#0a246a', '#ffffff'),
    },

    /* ---------- Kata-kata ---------- */
    {
      id: 'rt-onrepeat', name: 'On repeat', group: 'rt-teks', ratio: 70 / 200,
      svg: svg('0 0 200 70', 400, 140, `<rect x="6" y="8" width="188" height="54" rx="27" fill="${K}"/>
        <path d="M30 22L48 35L30 48Z" fill="#fff"/>
        <text x="122" y="45" text-anchor="middle" ${BOLD} font-size="24" textLength="124" lengthAdjust="spacingAndGlyphs" fill="#fff">ON REPEAT</text>`),
    },
    {
      id: 'rt-omg', name: 'OMG!', group: 'rt-teks', ratio: 0.45,
      svg: svg('0 0 200 90', 400, 180, `<defs>${CHROME}</defs><text x="100" y="66" text-anchor="middle" ${BOLD} font-size="60" textLength="160" lengthAdjust="spacingAndGlyphs" fill="url(#cr)" stroke="#3b4048" stroke-width="5" stroke-linejoin="round" paint-order="stroke">OMG!</text>`),
    },
    { id: 'rt-bestie', name: 'Bestie', group: 'rt-teks', ratio: 0.45, svg: word('BESTIE', 172, '#ff5fa2', '#ffffff') },
    { id: 'rt-ciee', name: 'Ciee~', group: 'rt-teks', ratio: 0.45, svg: word('CIEEE~', 176, '#ffd21f', K) },
    { id: 'rt-thanks', name: 'Terima kasih', group: 'rt-teks', ratio: 0.45, svg: word('MAKASIH!', 184, '#ffffff', '#2b3a67') },
  ];

  Stickers.register(GROUPS, LIST);
})();

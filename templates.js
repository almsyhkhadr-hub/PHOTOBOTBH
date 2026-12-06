/* =========================================================
   Template kartu per tema (kanvas 1080 x 1920, format story 9:16)
   Hanya gaya & tata letak (kotak-kotak, jins, kertas kusut, kolase,
   perkamen). Semua karakter memakai stiker orisinal dari stickers*.js.

   Urutan lapisan (lihat drawCard di app.js):
     background → behind* → paper → under* → foto → photos → footer
     → caption → over*        (* = ikut tombol hiasan di tab Frame)
   Lapisan background..under digambar sekali lalu disimpan (cache).
   ========================================================= */
(function () {
  'use strict';

  const TAU = Math.PI * 2;
  const rad = (d) => (d * Math.PI) / 180;

  // ---------- Bentuk dasar ----------
  function star(ctx, x, y, R, rot = 0, inner = 0.48) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? R * inner : R;
      const a = rot - Math.PI / 2 + (i * Math.PI) / 5;
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    ctx.closePath();
  }

  function heart(ctx, x, y, s) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.55);
    ctx.bezierCurveTo(x - s * 1.1, y - s * 0.1, x - s * 0.55, y - s * 0.95, x, y - s * 0.38);
    ctx.bezierCurveTo(x + s * 0.55, y - s * 0.95, x + s * 1.1, y - s * 0.1, x, y + s * 0.55);
    ctx.closePath();
  }

  function shadow(ctx, api, blur, dy, color = 'rgba(15,10,35,.32)') {
    ctx.shadowColor = color;
    ctx.shadowBlur = blur * api.scale();
    ctx.shadowOffsetY = dy * api.scale();
  }

  // ---------- Cache kanvas kecil (kertas, tekstur) ----------
  const cache = new Map();
  function cached(key, w, h, draw) {
    if (cache.has(key)) return cache.get(key);
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    draw(c.getContext('2d'), w, h);
    cache.set(key, c);
    if (cache.size > 16) cache.delete(cache.keys().next().value);
    return c;
  }

  /** Efek kertas kusut: segitiga terang/gelap + garis lipatan */
  function crumple(ctx, w, h, rand, strength = 1) {
    const cols = 7, rows = 12;
    const pts = [];
    for (let r = 0; r <= rows; r++) {
      const row = [];
      for (let c = 0; c <= cols; c++) {
        const ex = c === 0 || c === cols;
        const ey = r === 0 || r === rows;
        row.push([
          (c / cols) * w + (ex ? 0 : (rand() - 0.5) * (w / cols) * 0.8),
          (r / rows) * h + (ey ? 0 : (rand() - 0.5) * (h / rows) * 0.8),
        ]);
      }
      pts.push(row);
    }
    const tri = (a, b, c) => {
      const s = rand() * 2 - 1;
      ctx.fillStyle = s > 0
        ? `rgba(255,255,255,${(s * 0.34 * strength).toFixed(3)})`
        : `rgba(40,40,55,${(-s * 0.11 * strength).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.lineTo(c[0], c[1]);
      ctx.closePath();
      ctx.fill();
    };
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const p = pts[r][c], q = pts[r][c + 1], s = pts[r + 1][c], t = pts[r + 1][c + 1];
        if (rand() < 0.5) { tri(p, q, t); tri(p, t, s); } else { tri(p, q, s); tri(q, t, s); }
      }
    }
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 28; i++) {
      const r = 1 + Math.floor(rand() * (rows - 1));
      const c = 1 + Math.floor(rand() * (cols - 1));
      const a = pts[r][c];
      const d = Math.floor(rand() * 4);
      const b = d === 0 ? pts[r][c + 1] : d === 1 ? pts[r + 1][c] : d === 2 ? pts[r + 1][c + 1] : pts[r - 1][c + 1];
      ctx.strokeStyle = `rgba(255,255,255,${0.55 * strength})`;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      ctx.strokeStyle = `rgba(40,40,55,${0.13 * strength})`;
      ctx.beginPath(); ctx.moveTo(a[0] + 1.5, a[1] + 1.5); ctx.lineTo(b[0] + 1.5, b[1] + 1.5); ctx.stroke();
    }
  }

  /** Kertas kotak-kotak kusut */
  function gridPaper(api, w, h, base, line, seed) {
    return cached(`grid|${w}|${h}|${base}|${line}|${seed}`, w, h, (ctx) => {
      ctx.fillStyle = base;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = line;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let x = 18; x < w; x += 36) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
      for (let y = 18; y < h; y += 36) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
      ctx.stroke();
      crumple(ctx, w, h, api.rng(seed));
    });
  }

  /** Perkamen dengan tepi sobek & gosong */
  function parchment(api, w, h, seed) {
    return cached(`parch|${w}|${h}|${seed}`, w, h, (ctx) => {
      const rand = api.rng(seed);
      const m = 30;
      const pts = [];
      const edge = (x0, y0, x1, y1, nx, ny) => {
        const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 22);
        for (let i = 0; i < n; i++) {
          const t = i / n;
          const d = rand() * 18 + (rand() < 0.12 ? 20 : 0);
          pts.push([x0 + (x1 - x0) * t + nx * d, y0 + (y1 - y0) * t + ny * d]);
        }
      };
      edge(m, m, w - m, m, 0, 1);
      edge(w - m, m, w - m, h - m, -1, 0);
      edge(w - m, h - m, m, h - m, 0, -1);
      edge(m, h - m, m, m, 1, 0);
      const path = new Path2D();
      path.moveTo(pts[0][0], pts[0][1]);
      pts.slice(1).forEach((p) => path.lineTo(p[0], p[1]));
      path.closePath();

      ctx.save();
      ctx.clip(path);
      const g = ctx.createRadialGradient(w * 0.45, h * 0.42, Math.min(w, h) * 0.12, w / 2, h / 2, Math.max(w, h) * 0.62);
      g.addColorStop(0, '#f4e2b8');
      g.addColorStop(0.6, '#e3c28c');
      g.addColorStop(1, '#b37d47');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 46; i++) {
        const x = rand() * w, y = rand() * h, r = 20 + rand() * 90;
        const gg = ctx.createRadialGradient(x, y, 0, x, y, r);
        gg.addColorStop(0, 'rgba(140,90,40,.17)');
        gg.addColorStop(1, 'rgba(140,90,40,0)');
        ctx.fillStyle = gg;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      crumple(ctx, w, h, rand, 0.55);
      ctx.shadowColor = 'rgba(90,45,10,.95)';
      ctx.shadowBlur = 34;
      ctx.lineWidth = 26;
      ctx.strokeStyle = 'rgba(120,65,20,.55)';
      ctx.stroke(path);
      ctx.restore();
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(90,50,20,.85)';
      ctx.stroke(path);
    });
  }

  function placePaper(ctx, api, img, x, y, w, h) {
    ctx.save();
    shadow(ctx, api, 26, 10, 'rgba(10,10,30,.38)');
    ctx.drawImage(img, x, y, w, h);
    ctx.restore();
  }

  /** Pola kain jins (tile kecil yang diulang) */
  function denim(api, ctx, color) {
    const tile = cached(`denim|${color}`, 64, 64, (c, w, h) => {
      c.fillStyle = color;
      c.fillRect(0, 0, w, h);
      c.lineWidth = 1.4;
      for (let i = -64; i < 64; i += 4) {
        c.strokeStyle = i % 8 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,30,.12)';
        c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 64, 64); c.stroke();
      }
      const rand = api.rng(9);
      for (let i = 0; i < 280; i++) {
        c.fillStyle = rand() < 0.55 ? 'rgba(255,255,255,.24)' : 'rgba(0,0,30,.2)';
        c.fillRect(rand() * w, rand() * h, 1.6, 1.6);
      }
    });
    return ctx.createPattern(tile, 'repeat');
  }

  /** Selotip kertas di sudut foto */
  function tape(ctx, api, x, y, w, h, rot, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    shadow(ctx, api, 4, 2, 'rgba(0,0,0,.18)');
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-w / 2, -h / 2);
    ctx.lineTo(w / 2, -h / 2);
    for (let i = 1; i <= 4; i++) ctx.lineTo(w / 2 - (i % 2 ? 5 : 0), -h / 2 + (h * i) / 4);
    ctx.lineTo(-w / 2, h / 2);
    for (let i = 3; i >= 0; i--) ctx.lineTo(-w / 2 + (i % 2 ? 5 : 0), -h / 2 + (h * i) / 4);
    ctx.closePath();
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = 'rgba(255,255,255,.22)';
    ctx.fillRect(-w / 2 + 6, -h / 2 + 4, w - 12, h * 0.28);
    ctx.restore();
  }

  function tapes(ctx, fr, api, slots) {
    slots.forEach((s, i) => {
      const k = slots.length === 1 ? 1.4 : 1;
      tape(ctx, api, s.x + 16, s.y + 10, 130 * k, 36 * k, -0.62 + (i % 2) * 0.1, fr.tape);
      tape(ctx, api, s.x + s.w - 16, s.y + 10, 130 * k, 36 * k, 0.62 - (i % 2) * 0.1, fr.tape);
    });
  }

  // ======================================================
  // Tema MAINAN: kotak-kotak, bingkai jins, kertas kotak-kotak
  // ======================================================
  function gingham(ctx, api, cx, cy, size, rotDeg, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rad(rotDeg));
    shadow(ctx, api, 14, 6, 'rgba(0,0,0,.25)');
    ctx.fillStyle = '#fffdf5';
    ctx.fillRect(-size / 2, -size / 2, size, size);
    ctx.shadowColor = 'transparent';
    const step = size / 10;
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.5;
    for (let i = 0; i < 10; i += 2) {
      ctx.fillRect(-size / 2 + i * step, -size / 2, step, size);
      ctx.fillRect(-size / 2, -size / 2 + i * step, size, step);
    }
    ctx.globalAlpha = 1;
    const g = ctx.createLinearGradient(-size / 2, -size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(255,255,255,.25)');
    g.addColorStop(0.5, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,.14)');
    ctx.fillStyle = g;
    ctx.fillRect(-size / 2, -size / 2, size, size);
    ctx.restore();
  }

  function feltStar(ctx, api, x, y, R, rot) {
    ctx.save();
    shadow(ctx, api, 8, 4, 'rgba(0,0,0,.3)');
    star(ctx, x, y, R, rot);
    ctx.fillStyle = '#c8102e';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(255,215,215,.85)';
    star(ctx, x, y, R * 0.82, rot);
    ctx.stroke();
    ctx.restore();
  }

  function spiral(ctx, api, x, y, R) {
    ctx.save();
    shadow(ctx, api, 6, 3, 'rgba(0,0,0,.28)');
    ctx.beginPath();
    const end = 3 * TAU;
    for (let t = 0; t <= end; t += 0.12) {
      const r = (t / end) * R;
      ctx.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r);
    }
    ctx.lineWidth = 13;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#c8102e';
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.setLineDash([1, 9]);
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255,205,205,.65)';
    ctx.stroke();
    ctx.restore();
  }

  const toy = {
    background(ctx, fr, api) {
      const { CARD } = api;
      const [a, b] = fr.checker;
      const s = 180;
      for (let y = 0; y < CARD.h; y += s) {
        for (let x = 0; x < CARD.w; x += s) {
          ctx.fillStyle = (x / s + y / s) % 2 ? b : a;
          ctx.fillRect(x, y, s + 1, s + 1);
        }
      }
      const r = { x: 70, y: 146, w: 940, h: 1730 };
      ctx.save();
      shadow(ctx, api, 22, 8, 'rgba(10,20,50,.4)');
      api.roundRect(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.fillStyle = denim(api, ctx, fr.rim);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.setLineDash([18, 12]);
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = 'rgba(255,205,110,.9)';
      api.roundRect(ctx, r.x + 16, r.y + 16, r.w - 32, r.h - 32, 6);
      ctx.stroke();
      ctx.restore();
    },
    behind(ctx, fr, api) {
      // karakter mengintip dari balik kertas
      api.art(ctx, 'dino', 300, 206, 230, -6);
      api.art(ctx, 'teddy', 548, 196, 200, 3);
      api.art(ctx, 'duck', 792, 212, 196, 6);
    },
    paper(ctx, fr, api) {
      const P = api.CARD.paper;
      placePaper(ctx, api, gridPaper(api, P.w, P.h, '#f5f4ef', 'rgba(95,95,125,.3)', 11), P.x, P.y, P.w, P.h);
    },
    photos: tapes,
    over(ctx, fr, api) {
      gingham(ctx, api, 168, 1772, 300, -14, '#f5c518');
      api.art(ctx, 'planet', 95, 250, 150, -10);
      api.art(ctx, 'jack', 80, 700, 150, -6);
      api.art(ctx, 'block', 1004, 800, 120, 6);
      api.art(ctx, 'block', 998, 916, 114, -5);
      api.art(ctx, 'block', 1006, 1028, 110, 4);
      feltStar(ctx, api, 962, 1592, 62, 0.25);
      spiral(ctx, api, 968, 1740, 54);
      api.art(ctx, 'catstro', 240, 1772, 230, -8);
      api.art(ctx, 'mouse', 520, 1838, 190, 2);
      api.art(ctx, 'robot', 790, 1800, 220, 8);
    },
  };

  // ======================================================
  // Tema KOMIK: kolase koran & panel komik, jaring besar
  // ======================================================
  const WORDS = ['WOW!', 'BAM!', 'KOTA', 'BERITA', 'HAI!', 'DUDE', 'POW', 'SERU!', 'ZAP', 'EKSTRA!'];

  function fitText(ctx, text, family, size, maxW) {
    ctx.font = `400 ${size}px ${family}`;
    while (ctx.measureText(text).width > maxW && size > 14) {
      size -= 3;
      ctx.font = `400 ${size}px ${family}`;
    }
    return size;
  }

  function clipping(ctx, rand, C, w, h) {
    const kind = Math.floor(rand() * 6);
    if (kind === 0) {
      // potongan koran
      ctx.fillStyle = C[2];
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.fillStyle = C[1];
      ctx.fillRect(-w / 2 + 12, -h / 2 + 12, w - 24, h * 0.14);
      ctx.fillStyle = 'rgba(30,30,40,.45)';
      for (let y = -h / 2 + h * 0.24; y < h / 2 - 12; y += 11) {
        const cw = ((w - 24) * (0.55 + rand() * 0.45)) / 2 - 6;
        ctx.fillRect(-w / 2 + 12, y, cw, 4);
        ctx.fillRect(4, y, cw, 4);
      }
    } else if (kind === 1) {
      // panel halftone
      ctx.fillStyle = C[Math.floor(rand() * C.length)];
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.fillStyle = 'rgba(0,0,0,.22)';
      for (let y = -h / 2 + 6; y < h / 2; y += 12) {
        for (let x = -w / 2 + 6; x < w / 2; x += 12) {
          ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fill();
        }
      }
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#14141f';
      ctx.strokeRect(-w / 2, -h / 2, w, h);
    } else if (kind === 2) {
      // kata besar
      ctx.fillStyle = C[0];
      ctx.fillRect(-w / 2, -h / 2, w, h);
      const word = WORDS[Math.floor(rand() * WORDS.length)];
      const size = fitText(ctx, word, '"Bangers", Impact, sans-serif', Math.round(h * 0.5), w * 0.85);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.lineWidth = size * 0.14;
      ctx.strokeStyle = '#14141f';
      ctx.strokeText(word, 0, 0);
      ctx.fillStyle = C[2];
      ctx.fillText(word, 0, 0);
    } else if (kind === 3) {
      // kertas + hati
      ctx.fillStyle = C[3];
      ctx.fillRect(-w / 2, -h / 2, w, h);
      heart(ctx, 0, 0, Math.min(w, h) * 0.36);
      ctx.fillStyle = C[0];
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#14141f';
      ctx.stroke();
    } else if (kind === 4) {
      // garis miring
      ctx.save();
      ctx.beginPath();
      ctx.rect(-w / 2, -h / 2, w, h);
      ctx.clip();
      ctx.fillStyle = C[1];
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.strokeStyle = C[0];
      ctx.lineWidth = 16;
      for (let i = -w - h; i < w + h; i += 40) {
        ctx.beginPath(); ctx.moveTo(-w / 2 + i, -h / 2); ctx.lineTo(-w / 2 + i + h, h / 2); ctx.stroke();
      }
      ctx.restore();
    } else {
      // kertas + bintang
      ctx.fillStyle = C[2];
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.fillStyle = C[0];
      for (let i = 0; i < 3; i++) {
        star(ctx, (rand() - 0.5) * w * 0.6, (rand() - 0.5) * h * 0.6, 16 + rand() * 14, rand());
        ctx.fill();
      }
    }
  }

  function webFull(ctx, cx, cy, R, color) {
    const n = 12;
    const ang = (i) => (i / n) * TAU + 0.12;
    const path = new Path2D();
    for (let i = 0; i < n; i++) {
      path.moveTo(cx, cy);
      path.lineTo(cx + Math.cos(ang(i)) * R * 1.05, cy + Math.sin(ang(i)) * R * 1.05);
    }
    [0.2, 0.36, 0.52, 0.68, 0.84, 1].forEach((k) => {
      const r = R * k;
      path.moveTo(cx + Math.cos(ang(0)) * r, cy + Math.sin(ang(0)) * r);
      for (let i = 0; i < n; i++) {
        const am = (ang(i) + ang(i + 1)) / 2;
        path.quadraticCurveTo(cx + Math.cos(am) * r * 0.84, cy + Math.sin(am) * r * 0.84, cx + Math.cos(ang(i + 1)) * r, cy + Math.sin(ang(i + 1)) * r);
      }
    });
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#14141f';
    ctx.lineWidth = 11;
    ctx.stroke(path);
    ctx.strokeStyle = color;
    ctx.lineWidth = 5.5;
    ctx.stroke(path);
    ctx.restore();
  }

  const comic = {
    background(ctx, fr, api) {
      const { CARD } = api;
      const pal = fr.collage;
      const rand = api.rng(4242);
      ctx.fillStyle = pal.bg;
      ctx.fillRect(0, 0, CARD.w, CARD.h);
      for (let i = 0; i < 120; i++) {
        const w = 150 + rand() * 230;
        const h = 130 + rand() * 260;
        let x = rand() * CARD.w;
        let y = rand() * CARD.h;
        // bagian tengah tertutup kertas, jadi geser ke tepi
        if (x > 260 && x < 820 && y > 420 && y < 1540) {
          if (rand() < 0.5) x = rand() < 0.5 ? rand() * 200 : CARD.w - rand() * 200;
          else y = rand() < 0.5 ? rand() * 260 : CARD.h - rand() * 230;
        }
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((rand() - 0.5) * 0.6);
        shadow(ctx, api, 10, 4, 'rgba(0,0,0,.35)');
        ctx.fillStyle = '#000';
        ctx.fillRect(-w / 2, -h / 2, w, h);
        ctx.shadowColor = 'transparent';
        clipping(ctx, rand, pal.colors, w, h);
        ctx.restore();
      }
    },
    paper(ctx, fr, api) {
      const P = api.CARD.paper;
      placePaper(ctx, api, gridPaper(api, P.w, P.h, '#efefed', 'rgba(85,90,110,.32)', 23), P.x, P.y, P.w, P.h);
    },
    under(ctx, fr) {
      webFull(ctx, 982, 1792, 250, fr.web);
    },
    photos: tapes,
    over(ctx, fr, api) {
      ctx.save();
      ctx.strokeStyle = '#14141f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(82, 0);
      ctx.lineTo(82, 362);
      ctx.stroke();
      ctx.restore();
      api.art(ctx, 'spider-cute', 82, 420, 150, 0);
      api.art(ctx, 'hero-cat', 175, 170, 170, -8);
      api.art(ctx, 'pow', 920, 186, 240, 8);
      api.art(ctx, 'camera', 1002, 640, 140, 10);
      api.art(ctx, 'hero-dog', 1010, 1160, 170, -12);
      api.art(ctx, 'hero-kid', 175, 1786, 260, -6);
    },
  };

  // ======================================================
  // Tema BAJAK LAUT: perkamen sobek, papan kayu, properti kapal
  // ======================================================
  const PAPER_INK = '#4a2f1b';
  const BOUNTIES = ['3.000.000', '1.500.000', '980.000', '5.200.000'];
  const PIRATE_PAPER = { x: 28, y: 282, w: 1024, h: 1452 };

  function wantedPoster(ctx, api, s) {
    const { x, y, w, h, r, idx } = s;
    const top = Math.round(h * 0.17);
    const bottom = Math.round(h * 0.22);
    const side = Math.round(w * 0.05);
    const ix = x + side, iy = y + top, iw = w - side * 2, ih = h - top - bottom;
    const family = '"Rye", Georgia, serif';
    ctx.save();
    api.roundRect(ctx, x, y, w, h, r);
    ctx.clip();
    const g = ctx.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#f8ebcb');
    g.addColorStop(1, '#dcc08a');
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.rect(ix, iy, iw, ih);
    ctx.fillStyle = g;
    ctx.fill('evenodd');
    const rand = api.rng(77 + idx * 13);
    ctx.fillStyle = 'rgba(150,100,45,.14)';
    for (let i = 0; i < 5; i++) {
      const sx = x + rand() * w;
      const sy = rand() < 0.5 ? y + rand() * top : y + h - rand() * bottom;
      ctx.beginPath();
      ctx.arc(sx, sy, 10 + rand() * 26, 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = PAPER_INK;
    ctx.lineWidth = 4;
    ctx.strokeRect(ix, iy, iw, ih);
    ctx.fillStyle = PAPER_INK;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    fitText(ctx, 'WANTED', family, Math.round(top * 0.7), iw * 0.92);
    ctx.fillText('WANTED', x + w / 2, y + top * 0.55);
    fitText(ctx, 'DEAD OR ALIVE', family, Math.round(bottom * 0.21), iw * 0.8);
    ctx.fillText('DEAD OR ALIVE', x + w / 2, y + h - bottom * 0.7);
    const amount = BOUNTIES[idx % BOUNTIES.length];
    const size = fitText(ctx, amount, family, Math.round(bottom * 0.3), iw * 0.7);
    const tw = ctx.measureText(amount).width;
    const cr = size * 0.36;
    const start = x + w / 2 - (tw + cr * 2 + 12) / 2;
    const by = y + h - bottom * 0.3;
    ctx.fillStyle = '#f2b632';
    ctx.strokeStyle = PAPER_INK;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(start + cr, by, cr, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(start + cr, by, cr * 0.6, 0, TAU); ctx.stroke();
    ctx.fillStyle = PAPER_INK;
    ctx.textAlign = 'left';
    ctx.fillText(amount, start + cr * 2 + 12, by + size * 0.04);
    ctx.restore();
  }

  function plank(ctx, api, x, y, w, h) {
    ctx.save();
    shadow(ctx, api, 16, 7, 'rgba(40,20,5,.45)');
    api.roundRect(ctx, x, y, w, h, 14);
    ctx.fillStyle = '#a8864e';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#4a3318';
    ctx.stroke();
    const ix = x + 16, iy = y + 16, iw = w - 32, ih = h - 32;
    const n = 3;
    const bh = ih / n;
    for (let i = 0; i < n; i++) {
      const by = iy + bh * i;
      const g = ctx.createLinearGradient(0, by, 0, by + bh);
      g.addColorStop(0, '#dcae7c');
      g.addColorStop(1, '#b98652');
      ctx.fillStyle = g;
      ctx.fillRect(ix, by, iw, bh);
      ctx.strokeStyle = 'rgba(90,50,20,.4)';
      ctx.lineWidth = 2;
      ctx.strokeRect(ix, by, iw, bh);
      const rand = api.rng(300 + i);
      ctx.strokeStyle = 'rgba(110,65,25,.22)';
      ctx.lineWidth = 1.5;
      for (let k = 0; k < 5; k++) {
        const yy = by + 8 + rand() * (bh - 16);
        ctx.beginPath();
        ctx.moveTo(ix, yy);
        ctx.bezierCurveTo(ix + iw * 0.3, yy + (rand() - 0.5) * 8, ix + iw * 0.7, yy + (rand() - 0.5) * 8, ix + iw, yy);
        ctx.stroke();
      }
    }
    const rivet = (px, py) => {
      ctx.fillStyle = '#5a4524';
      ctx.beginPath(); ctx.arc(px, py, 4, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,240,200,.6)';
      ctx.beginPath(); ctx.arc(px - 1.2, py - 1.2, 1.4, 0, TAU); ctx.fill();
    };
    for (let px = x + 10; px <= x + w - 10; px += 50) { rivet(px, y + 8); rivet(px, y + h - 8); }
    for (let py = y + 50; py <= y + h - 50; py += 50) { rivet(x + 8, py); rivet(x + w - 8, py); }
    ctx.restore();
  }

  function tricorn(ctx, api, cx, cy, w, rotDeg) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rad(rotDeg));
    const s = w / 100;
    ctx.scale(s, s);
    ctx.translate(-50, -40);
    shadow(ctx, api, 10, 5, 'rgba(0,0,0,.35)');
    ctx.lineJoin = 'round';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#14141f';
    ctx.fillStyle = '#fffdf5';
    ctx.beginPath();
    ctx.moveTo(58, 30);
    ctx.bezierCurveTo(78, 6, 98, 2, 108, -2);
    ctx.bezierCurveTo(100, 16, 82, 28, 64, 36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#2b2b3a';
    ctx.beginPath();
    ctx.moveTo(22, 52);
    ctx.bezierCurveTo(24, 22, 40, 10, 50, 10);
    ctx.bezierCurveTo(60, 10, 76, 22, 78, 52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#23232e';
    ctx.beginPath();
    ctx.moveTo(0, 52);
    ctx.bezierCurveTo(14, 36, 34, 50, 50, 44);
    ctx.bezierCurveTo(66, 50, 86, 36, 100, 52);
    ctx.bezierCurveTo(90, 66, 66, 62, 50, 60);
    ctx.bezierCurveTo(34, 62, 10, 66, 0, 52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#f2b632';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(6, 52);
    ctx.bezierCurveTo(18, 42, 34, 54, 50, 48);
    ctx.bezierCurveTo(66, 54, 82, 42, 94, 52);
    ctx.stroke();
    ctx.restore();
  }

  function scroll(ctx, api, cx, cy, w, h, rotDeg) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rad(rotDeg));
    shadow(ctx, api, 10, 5, 'rgba(40,20,5,.35)');
    const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0);
    g.addColorStop(0, '#d9bf8c');
    g.addColorStop(0.45, '#f6e7c3');
    g.addColorStop(1, '#c9a56a');
    ctx.fillStyle = g;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#6b4a2f';
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    [-h / 2, h / 2].forEach((yy) => {
      ctx.fillStyle = '#e8d3a4';
      ctx.beginPath(); ctx.ellipse(0, yy, w / 2 + 6, 12, 0, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c9a56a';
      ctx.beginPath(); ctx.ellipse(0, yy, w / 4, 6, 0, 0, TAU); ctx.fill();
    });
    ctx.strokeStyle = '#b3261e';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.stroke();
    ctx.fillStyle = '#b3261e';
    ctx.beginPath(); ctx.arc(0, 0, 15, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath(); ctx.arc(-4, -4, 5, 0, TAU); ctx.fill();
    ctx.restore();
  }

  function spyglass(ctx, api, cx, cy, len, rotDeg) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rad(rotDeg));
    shadow(ctx, api, 8, 4, 'rgba(0,0,0,.3)');
    const seg = [[0, 0.42, 34, '#d9a441'], [0.42, 0.74, 28, '#7a4a22'], [0.74, 1, 22, '#e0b24f']];
    seg.forEach(([a, b, t, col]) => {
      ctx.fillStyle = col;
      ctx.fillRect(-len / 2 + a * len, -t / 2, (b - a) * len, t);
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#3b2414';
      ctx.strokeRect(-len / 2 + a * len, -t / 2, (b - a) * len, t);
    });
    ctx.fillStyle = '#5fb7d9';
    ctx.beginPath(); ctx.ellipse(-len / 2, 0, 6, 17, 0, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function shipWheel(ctx, api, cx, cy, R) {
    ctx.save();
    ctx.translate(cx, cy);
    shadow(ctx, api, 12, 6, 'rgba(30,15,5,.4)');
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8;
      const ex = Math.cos(a) * R * 1.28, ey = Math.sin(a) * R * 1.28;
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#3b2414';
      ctx.lineWidth = 17;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.strokeStyle = '#a0662f';
      ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.fillStyle = '#a0662f';
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#3b2414';
      ctx.beginPath(); ctx.arc(ex, ey, 11, 0, TAU); ctx.fill(); ctx.stroke();
    }
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#3b2414';
    ctx.lineWidth = 28;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#b9824a';
    ctx.lineWidth = 20;
    ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,230,190,.35)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, R - 4, Math.PI * 1.05, Math.PI * 1.6); ctx.stroke();
    ctx.fillStyle = '#d9a441';
    ctx.strokeStyle = '#3b2414';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, R * 0.24, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#3b2414';
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, TAU); ctx.fill();
    ctx.restore();
  }

  const pirate = {
    background(ctx, fr, api) {
      const { CARD } = api;
      const g = ctx.createLinearGradient(0, 0, CARD.w, CARD.h);
      fr.stops.forEach(([o, c]) => g.addColorStop(o, c));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, CARD.w, CARD.h);
      const rand = api.rng(1720);
      for (let i = 0; i < 30; i++) {
        const x = rand() * CARD.w, y = rand() * CARD.h, r = 60 + rand() * 180;
        const gg = ctx.createRadialGradient(x, y, 0, x, y, r);
        gg.addColorStop(0, 'rgba(120,80,35,.12)');
        gg.addColorStop(1, 'rgba(120,80,35,0)');
        ctx.fillStyle = gg;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      ctx.save();
      ctx.strokeStyle = fr.deco;
      ctx.lineWidth = 3;
      for (let i = 0; i < 7; i++) {
        const y = 120 + i * 280 + rand() * 60;
        ctx.beginPath();
        ctx.moveTo(-20, y);
        ctx.bezierCurveTo(300, y - 80 + rand() * 60, 700, y + 80 - rand() * 60, CARD.w + 20, y - 20);
        ctx.stroke();
      }
      ctx.restore();
    },
    paper(ctx, fr, api) {
      const P = PIRATE_PAPER;
      placePaper(ctx, api, parchment(api, P.w, P.h, 31), P.x, P.y, P.w, P.h);
    },
    photos(ctx, fr, api, slots, deco) {
      if (deco) slots.forEach((s) => wantedPoster(ctx, api, s));
    },
    footer(ctx, fr, api) {
      plank(ctx, api, 180, 1408, 720, 196);
    },
    over(ctx, fr, api) {
      ctx.save();
      shadow(ctx, api, 14, 6, 'rgba(40,20,5,.35)');
      ctx.beginPath();
      ctx.arc(135, 175, 150, 0, TAU);
      ctx.fillStyle = '#f5c518';
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#3b2414';
      ctx.stroke();
      ctx.restore();
      api.art(ctx, 'pirate-cat', 62, 112, 100, -10);
      api.art(ctx, 'parrot', 222, 98, 96, 8);
      api.art(ctx, 'octopus', 228, 248, 100, 6);
      api.art(ctx, 'crab', 52, 250, 100, -6);
      api.art(ctx, 'captain', 135, 172, 160, 0);
      tricorn(ctx, api, 952, 236, 230, 12);
      scroll(ctx, api, 1012, 800, 76, 300, -6);
      api.art(ctx, 'compass', 88, 1478, 140, -8);
      spyglass(ctx, api, 990, 1478, 190, -40);
      shipWheel(ctx, api, 986, 1792, 116);
      api.art(ctx, 'ship', 200, 1812, 300, -4);
    },
  };

  window.Templates = { toy, comic, pirate };
  // Alat gambar bersama untuk template tema lain (templates-retro.js)
  window.TemplateKit = { TAU, rad, star, heart, shadow, cached, crumple, gridPaper, placePaper, denim, tape, fitText };
})();

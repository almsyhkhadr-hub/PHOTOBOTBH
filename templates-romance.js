/* =========================================================
   Template kartu 3 tema romance (kanvas 1080 x 1920)
     surat  Surat Cinta  — surat krem bertepi sobek keluar dari amplop,
                           sudut foto emas, cap pos, bunga kering
     manis  Manis Pink   — gingham, kertas renda bergelombang, pita di
                           atas foto, pita bertulisan untuk caption
     neon   Neon Cinta   — dinding bata malam, bingkai foto lampu neon,
                           papan neon hati "love"
   ========================================================= */
(function () {
  'use strict';

  const { TAU, shadow, cached, placePaper } = TemplateKit;
  const NEON_FONT = '"Pacifico", "Brush Script MT", cursive';

  function heartPath(x, y, s) {
    const p = new Path2D();
    p.moveTo(x, y + s * 0.55);
    p.bezierCurveTo(x - s * 1.1, y - s * 0.1, x - s * 0.55, y - s * 0.95, x, y - s * 0.38);
    p.bezierCurveTo(x + s * 0.55, y - s * 0.95, x + s * 1.1, y - s * 0.1, x, y + s * 0.55);
    p.closePath();
    return p;
  }

  const rrPath = (x, y, w, h, r) => {
    const p = new Path2D();
    if (p.roundRect) p.roundRect(x, y, w, h, r);
    else p.rect(x, y, w, h);
    return p;
  };

  function scatterHearts(ctx, api, seed, n, color, minS, maxS, avoid) {
    const rand = api.rng(seed);
    ctx.save();
    ctx.fillStyle = color;
    for (let i = 0; i < n; i++) {
      const x = rand() * api.CARD.w;
      const y = rand() * api.CARD.h;
      if (avoid && x > avoid.x && x < avoid.x + avoid.w && y > avoid.y && y < avoid.y + avoid.h) continue;
      const s = minS + rand() * (maxS - minS);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((rand() - 0.5) * 0.8);
      ctx.fill(heartPath(0, 0, s));
      ctx.restore();
    }
    ctx.restore();
  }

  // ======================================================
  // SURAT CINTA (vintage)
  // ======================================================
  const LETTER = { x: 110, y: 236, w: 860, h: 1500 };

  /** Kertas surat krem: tepi sobek halus, serat, noda teh, garis tulis */
  function letterPaper(api, w, h, fr, seed) {
    return cached(`surat|${w}|${h}|${fr.paper}|${fr.rule}|${seed}`, w, h, (ctx) => {
      const rand = api.rng(seed);
      const pts = [];
      const m = 10;
      const edge = (x0, y0, x1, y1, nx, ny) => {
        const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 9);
        for (let i = 0; i < n; i++) {
          const t = i / n;
          const d = rand() * 7;
          pts.push([x0 + (x1 - x0) * t + nx * d, y0 + (y1 - y0) * t + ny * d]);
        }
      };
      edge(m, m, w - m, m, 0, 1);
      edge(w - m, m, w - m, h - m, -1, 0);
      edge(w - m, h - m, m, h - m, 0, -1);
      edge(m, h - m, m, m, 1, 0);
      const p = new Path2D();
      p.moveTo(pts[0][0], pts[0][1]);
      pts.slice(1).forEach(([x, y]) => p.lineTo(x, y));
      p.closePath();
      ctx.save();
      ctx.clip(p);
      const g = ctx.createRadialGradient(w * 0.5, h * 0.45, 100, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
      g.addColorStop(0, fr.paper);
      g.addColorStop(1, fr.paperEdge);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(120,90,60,.07)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 260; i++) {
        const x = rand() * w, y = rand() * h, l = 6 + rand() * 18, a = rand() * Math.PI;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
        ctx.stroke();
      }
      for (let i = 0; i < 8; i++) {
        const x = rand() * w, y = rand() * h, r = 60 + rand() * 140;
        const gg = ctx.createRadialGradient(x, y, 0, x, y, r);
        gg.addColorStop(0, 'rgba(170,120,70,.08)');
        gg.addColorStop(1, 'rgba(170,120,70,0)');
        ctx.fillStyle = gg;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      ctx.strokeStyle = fr.rule;
      ctx.lineWidth = 1.4;
      for (let y = 70; y < h - 40; y += 46) {
        ctx.beginPath();
        ctx.moveTo(40, y);
        ctx.lineTo(w - 40, y);
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = 'rgba(150,110,70,.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke(p);
    });
  }

  function goldCorners(ctx, s, size, fr) {
    const c = (x, y, dx, dy) => {
      ctx.beginPath();
      ctx.moveTo(x - dx * 5, y - dy * 5);
      ctx.lineTo(x + dx * size, y - dy * 5);
      ctx.lineTo(x - dx * 5, y + dy * size);
      ctx.closePath();
      const g = ctx.createLinearGradient(x - dx * 5, y - dy * 5, x + dx * size * 0.6, y + dy * size * 0.6);
      g.addColorStop(0, fr.corner[0]);
      g.addColorStop(1, fr.corner[1]);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(80,50,10,.45)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.5)';
      ctx.beginPath();
      ctx.moveTo(x + dx * size * 0.15, y + dy * size * 0.48);
      ctx.lineTo(x + dx * size * 0.48, y + dy * size * 0.15);
      ctx.stroke();
    };
    ctx.save();
    c(s.x, s.y, 1, 1);
    c(s.x + s.w, s.y, -1, 1);
    c(s.x, s.y + s.h, 1, -1);
    c(s.x + s.w, s.y + s.h, -1, -1);
    ctx.restore();
  }

  function postmark(ctx, x, y, r, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke();
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x, y, r * 0.72, 0, TAU); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `700 ${Math.round(r * 0.26)}px Georgia, serif`;
    ctx.fillText('POS CINTA', x, y - r * 0.2);
    ctx.font = `700 ${Math.round(r * 0.32)}px Georgia, serif`;
    ctx.fillText('14·02', x, y + r * 0.22);
    ctx.lineWidth = 2.4;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      for (let k = 0; k <= 12; k++) {
        const px = x - r * 2.6 + k * 10;
        const py = y + i * 14 + Math.sin(k * 0.9) * 4;
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  const surat = {
    layout: { slotW: 366, slotH: 513, gapX: 36, gapY: 36 },
    background(ctx, fr, api) {
      const { CARD } = api;
      ctx.fillStyle = fr.bg;
      ctx.fillRect(0, 0, CARD.w, CARD.h);
      ctx.strokeStyle = 'rgba(255,255,255,.05)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let y = 0; y < CARD.h; y += 4) { ctx.moveTo(0, y); ctx.lineTo(CARD.w, y); }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,.04)';
      ctx.beginPath();
      for (let x = 0; x < CARD.w; x += 4) { ctx.moveTo(x, 0); ctx.lineTo(x, CARD.h); }
      ctx.stroke();
      const rand = api.rng(1402);
      ctx.fillStyle = fr.petal;
      for (let i = 0; i < 46; i++) {
        const x = rand() * CARD.w, y = rand() * CARD.h;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rand() * TAU);
        ctx.globalAlpha = 0.45 + rand() * 0.4;
        ctx.beginPath();
        ctx.ellipse(0, 0, 9 + rand() * 9, 5 + rand() * 4, 0, 0, TAU);
        ctx.fill();
        ctx.restore();
      }
      const v = ctx.createRadialGradient(CARD.w / 2, CARD.h / 2, 300, CARD.w / 2, CARD.h / 2, CARD.h * 0.75);
      v.addColorStop(0, 'rgba(0,0,0,0)');
      v.addColorStop(1, 'rgba(40,10,10,.3)');
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, CARD.w, CARD.h);
    },
    behind(ctx, fr, api) {
      // amplop terbuka di belakang surat
      const x = 60, y = 290, w = 960, h = 1520;
      ctx.save();
      shadow(ctx, api, 24, 10, 'rgba(60,30,20,.35)');
      ctx.fillStyle = fr.env;
      ctx.fillRect(x, y, w, h);
      ctx.restore();
      const flap = new Path2D();
      flap.moveTo(x, y + 4);
      flap.lineTo(x + w / 2, 40);
      flap.lineTo(x + w, y + 4);
      flap.closePath();
      ctx.save();
      shadow(ctx, api, 10, 4, 'rgba(60,30,20,.25)');
      ctx.fillStyle = fr.envDark;
      ctx.fill(flap);
      ctx.restore();
      const liner = new Path2D();
      liner.moveTo(x + 44, y);
      liner.lineTo(x + w / 2, 84);
      liner.lineTo(x + w - 44, y);
      liner.closePath();
      ctx.save();
      ctx.clip(liner);
      ctx.fillStyle = fr.liner;
      ctx.fillRect(x, 0, w, y);
      ctx.fillStyle = fr.linerDot;
      for (let yy = 100; yy < y; yy += 44) {
        for (let xx = x + ((yy / 44) % 2) * 30; xx < x + w; xx += 60) ctx.fill(heartPath(xx, yy, 9));
      }
      ctx.restore();
      ctx.strokeStyle = 'rgba(0,0,0,.08)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x, y + h);
      ctx.lineTo(x + w / 2, y + h * 0.55);
      ctx.lineTo(x + w, y + h);
      ctx.stroke();
    },
    paper(ctx, fr, api) {
      const P = LETTER;
      placePaper(ctx, api, letterPaper(api, P.w, P.h, fr, 214), P.x, P.y, P.w, P.h);
    },
    photos(ctx, fr, api, slots) {
      slots.forEach((s) => goldCorners(ctx, s, slots.length === 1 ? 78 : 54, fr));
    },
    footer(ctx, fr) {
      // hiasan garis tanda tangan di bawah caption
      ctx.save();
      ctx.strokeStyle = fr.ink;
      ctx.fillStyle = fr.ink;
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(320, 1586);
      ctx.bezierCurveTo(410, 1564, 470, 1606, 520, 1586);
      ctx.moveTo(560, 1586);
      ctx.bezierCurveTo(610, 1566, 670, 1606, 760, 1586);
      ctx.stroke();
      ctx.fill(heartPath(540, 1588, 11));
      ctx.restore();
    },
    over(ctx, fr, api) {
      api.art(ctx, 'rc-seal', 540, 226, 140, 0);
      api.art(ctx, 'rc-stamp', 992, 330, 110, 8);
      postmark(ctx, 986, 470, 50, fr.post);
      api.art(ctx, 'rc-key', 64, 1000, 150, -78);
      api.art(ctx, 'rc-bouquet', 150, 1764, 230, -20);
      api.art(ctx, 'rc-rose', 966, 1750, 128, 18);
    },
  };

  // ======================================================
  // MANIS PINK (imut)
  // ======================================================
  const DOILY = { x: 96, y: 232, w: 888, h: 1510 };

  /** Kertas renda: tepi bergelombang + lubang kecil (eyelet) */
  function doily(api, w, h, fr) {
    return cached(`manis|${w}|${h}|${fr.paper}|${fr.accent}`, w, h, (ctx) => {
      const r = 24;
      const x0 = r, y0 = r, x1 = w - r, y1 = h - r;
      const nx = Math.round((x1 - x0) / (r * 2)), ny = Math.round((y1 - y0) / (r * 2));
      const sx = (x1 - x0) / nx, sy = (y1 - y0) / ny;
      const p = new Path2D();
      p.moveTo(x0, y0);
      for (let i = 0; i < nx; i++) p.arc(x0 + sx * (i + 0.5), y0, sx / 2, Math.PI, 0);
      for (let j = 0; j < ny; j++) p.arc(x1, y0 + sy * (j + 0.5), sy / 2, -Math.PI / 2, Math.PI / 2);
      for (let i = 0; i < nx; i++) p.arc(x1 - sx * (i + 0.5), y1, sx / 2, 0, Math.PI);
      for (let j = 0; j < ny; j++) p.arc(x0, y1 - sy * (j + 0.5), sy / 2, Math.PI / 2, Math.PI * 1.5);
      p.closePath();
      ctx.fillStyle = fr.paper;
      ctx.fill(p);
      // lubang renda
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < nx; i++) {
        ctx.beginPath(); ctx.arc(x0 + sx * (i + 0.5), y0 + 8, 5, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(x0 + sx * (i + 0.5), y1 - 8, 5, 0, TAU); ctx.fill();
      }
      for (let j = 0; j < ny; j++) {
        ctx.beginPath(); ctx.arc(x0 + 8, y0 + sy * (j + 0.5), 5, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(x1 - 8, y0 + sy * (j + 0.5), 5, 0, TAU); ctx.fill();
      }
      ctx.restore();
      ctx.save();
      ctx.setLineDash([10, 8]);
      ctx.strokeStyle = fr.accent;
      ctx.lineWidth = 3;
      ctx.strokeRect(x0 + 30, y0 + 30, x1 - x0 - 60, y1 - y0 - 60);
      ctx.restore();
      ctx.fillStyle = fr.accent;
      ctx.globalAlpha = 0.35;
      for (let i = 0; i < nx; i++) ctx.fill(heartPath(x0 + sx * (i + 0.5), y0 + 54, 6));
      for (let i = 0; i < nx; i++) ctx.fill(heartPath(x0 + sx * (i + 0.5), y1 - 50, 6));
    });
  }

  const manis = {
    layout: { slotW: 360, slotH: 502, gapX: 48, gapY: 58, r: 16 },
    background(ctx, fr, api) {
      const { CARD } = api;
      const s = 56;
      ctx.fillStyle = fr.bg;
      ctx.fillRect(0, 0, CARD.w, CARD.h);
      ctx.fillStyle = fr.check;
      for (let x = 0; x < CARD.w; x += s * 2) ctx.fillRect(x, 0, s, CARD.h);
      for (let y = 0; y < CARD.h; y += s * 2) ctx.fillRect(0, y, CARD.w, s);
      scatterHearts(ctx, api, 77, 70, fr.heart, 10, 22);
      const rand = api.rng(78);
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 40; i++) {
        const x = rand() * CARD.w, y = rand() * CARD.h, k = 5 + rand() * 7;
        ctx.beginPath();
        ctx.moveTo(x, y - k);
        ctx.quadraticCurveTo(x, y, x + k, y);
        ctx.quadraticCurveTo(x, y, x, y + k);
        ctx.quadraticCurveTo(x, y, x - k, y);
        ctx.quadraticCurveTo(x, y, x, y - k);
        ctx.fill();
      }
    },
    paper(ctx, fr, api) {
      const P = DOILY;
      placePaper(ctx, api, doily(api, P.w, P.h, fr), P.x, P.y, P.w, P.h);
    },
    photos(ctx, fr, api, slots, deco) {
      const single = slots.length === 1;
      const m = single ? 16 : 12;
      slots.forEach((s) => {
        const ring = rrPath(s.x - m, s.y - m, s.w + m * 2, s.h + m * 2, 26);
        ring.rect(s.x, s.y, s.w, s.h);
        ctx.save();
        shadow(ctx, api, 14, 5, 'rgba(160,40,90,.25)');
        ctx.fillStyle = fr.frame;
        ctx.fill(ring, 'evenodd');
        ctx.restore();
        ctx.save();
        ctx.setLineDash([6, 6]);
        ctx.strokeStyle = 'rgba(255,255,255,.9)';
        ctx.lineWidth = 2;
        ctx.stroke(rrPath(s.x - m / 2, s.y - m / 2, s.w + m, s.h + m, 20));
        ctx.restore();
        if (deco) api.art(ctx, 'rc-bow', s.x + s.w / 2, s.y - m + 4, Math.min(single ? 220 : 150, s.w * 0.46), 0);
      });
    },
    footer(ctx, fr, api) {
      // pita bertulisan tempat caption
      const y = 1446, h = 124;
      ctx.save();
      ctx.fillStyle = fr.ribbonDark;
      ctx.beginPath();
      ctx.moveTo(120, y + 26); ctx.lineTo(230, y + 26); ctx.lineTo(230, y + h + 26); ctx.lineTo(120, y + h + 26); ctx.lineTo(156, y + h / 2 + 26);
      ctx.closePath();
      ctx.moveTo(960, y + 26); ctx.lineTo(850, y + 26); ctx.lineTo(850, y + h + 26); ctx.lineTo(960, y + h + 26); ctx.lineTo(924, y + h / 2 + 26);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.18)';
      ctx.beginPath();
      ctx.moveTo(190, y + h); ctx.lineTo(230, y + h + 26); ctx.lineTo(230, y + h);
      ctx.moveTo(890, y + h); ctx.lineTo(850, y + h + 26); ctx.lineTo(850, y + h);
      ctx.fill();
      shadow(ctx, api, 12, 5, 'rgba(160,40,90,.3)');
      ctx.fillStyle = fr.ribbon;
      ctx.fillRect(190, y, 700, h);
      ctx.restore();
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,.22)';
      ctx.fillRect(190, y + 6, 700, 18);
      ctx.setLineDash([9, 7]);
      ctx.strokeStyle = 'rgba(255,255,255,.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(200, y + 10); ctx.lineTo(880, y + 10);
      ctx.moveTo(200, y + h - 10); ctx.lineTo(880, y + h - 10);
      ctx.stroke();
      ctx.restore();
    },
    over(ctx, fr, api) {
      api.art(ctx, 'rc-balloon', 96, 250, 150, -8);
      api.art(ctx, 'rc-letter', 980, 244, 160, 10);
      api.art(ctx, 'rc-strawberry', 66, 1110, 104, -12);
      api.art(ctx, 'rc-candy', 1014, 1040, 104, 12);
      api.art(ctx, 'rc-bear', 170, 1790, 230, -6);
      api.art(ctx, 'rc-bunny', 910, 1790, 230, 6);
    },
  };

  // ======================================================
  // NEON CINTA (malam)
  // ======================================================
  function neonStroke(ctx, api, path, color, w) {
    const k = api.scale();
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.lineWidth = w;
    ctx.shadowBlur = 36 * k;
    ctx.stroke(path);
    ctx.shadowBlur = 14 * k;
    ctx.stroke(path);
    ctx.shadowBlur = 0;
    ctx.lineWidth = w * 0.38;
    ctx.strokeStyle = 'rgba(255,255,255,.88)';
    ctx.stroke(path);
    ctx.restore();
  }

  function neonText(ctx, api, text, x, y, size, color) {
    const k = api.scale();
    ctx.save();
    ctx.font = `400 ${size}px ${NEON_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = color;
    ctx.shadowColor = color;
    ctx.lineWidth = size * 0.09;
    ctx.shadowBlur = 30 * k;
    ctx.strokeText(text, x, y);
    ctx.shadowBlur = 12 * k;
    ctx.strokeText(text, x, y);
    ctx.shadowBlur = 0;
    ctx.lineWidth = size * 0.035;
    ctx.strokeStyle = 'rgba(255,255,255,.9)';
    ctx.strokeText(text, x, y);
    ctx.restore();
  }

  const sparkle = (x, y, r) => {
    const p = new Path2D();
    p.moveTo(x, y - r);
    p.quadraticCurveTo(x, y, x + r, y);
    p.quadraticCurveTo(x, y, x, y + r);
    p.quadraticCurveTo(x, y, x - r, y);
    p.quadraticCurveTo(x, y, x, y - r);
    return p;
  };

  const neon = {
    layout: { slotW: 362, slotH: 509, gapX: 44, gapY: 44, r: 14 },
    background(ctx, fr, api) {
      const { CARD } = api;
      ctx.fillStyle = fr.mortar;
      ctx.fillRect(0, 0, CARD.w, CARD.h);
      const bh = 56, bw = 150, rand = api.rng(808);
      for (let r = 0, y = 0; y < CARD.h; r++, y += bh) {
        const off = r % 2 ? -bw / 2 : 0;
        for (let x = off; x < CARD.w; x += bw) {
          ctx.fillStyle = fr.brick[Math.floor(rand() * fr.brick.length)];
          ctx.fillRect(x + 3, y + 3, bw - 6, bh - 6);
          ctx.fillStyle = 'rgba(255,255,255,.035)';
          ctx.fillRect(x + 3, y + 3, bw - 6, 4);
        }
      }
      [[CARD.w / 2, 170, 760, fr.glowA], [CARD.w / 2, 1520, 640, fr.glowB]].forEach(([x, y, r, c]) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, c);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, CARD.w, CARD.h);
      });
      const v = ctx.createRadialGradient(CARD.w / 2, CARD.h / 2, 300, CARD.w / 2, CARD.h / 2, CARD.h * 0.72);
      v.addColorStop(0, 'rgba(0,0,0,0)');
      v.addColorStop(1, 'rgba(0,0,0,.55)');
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, CARD.w, CARD.h);
    },
    behind(ctx, fr, api) {
      // papan neon: hati besar bertulisan "love"
      neonStroke(ctx, api, heartPath(540, 172, 150), fr.neon, 10);
      neonText(ctx, api, 'love', 540, 150, 76, fr.neon2);
      neonStroke(ctx, api, sparkle(352, 96, 24), fr.neon2, 4);
      neonStroke(ctx, api, sparkle(730, 86, 18), fr.neon2, 4);
    },
    paper() {},
    photos(ctx, fr, api, slots) {
      const m = slots.length === 1 ? 18 : 14;
      slots.forEach((s, i) => neonStroke(ctx, api, rrPath(s.x - m, s.y - m, s.w + m * 2, s.h + m * 2, 22), i % 2 ? fr.neon2 : fr.neon, 7));
    },
    over(ctx, fr, api) {
      api.art(ctx, 'rc-nxo', 170, 176, 210, -8);
      api.art(ctx, 'rc-nstar', 930, 164, 124, 10);
      api.art(ctx, 'rc-nheart', 1012, 1010, 104, 12);
      api.art(ctx, 'rc-nmoon', 120, 1790, 170, -8);
      api.art(ctx, 'rc-nlips', 950, 1796, 190, 6);
    },
  };

  Object.assign(window.Templates, { surat, manis, neon });
})();

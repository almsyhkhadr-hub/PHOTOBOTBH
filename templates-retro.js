/* =========================================================
   Template kartu tema retro (kanvas 1080 x 1920)
     vinyl     Piringan Hitam  — piringan hitam + foto instan
     loker     Loker Sekolah   — dinding loker, sinar matahari, toa
     kliping   Papan Kliping   — kertas kusut, penjepit, kolase koran
     struk     Struk & Jins    — loker abu, tambalan jins, struk kasir
     desktop   Desktop Jadul   — jendela aplikasi lukis & pop-up lawas
     filmstrip Rol Film        — kamera instan, rol film, latar jins
   Semua properti digambar sendiri (tanpa logo/merek asli).
   `layout` menimpa posisi foto & caption (lihat BASE_LAYOUT di app.js).
   ========================================================= */
(function () {
  'use strict';

  const { TAU, rad, shadow, cached, gridPaper, placePaper, denim, tape, fitText } = TemplateKit;
  const MONO = '"Special Elite", "Courier New", monospace';
  const UI = 'Tahoma, Verdana, "Segoe UI", Arial, sans-serif';
  const MARKER = '"Permanent Marker", "Comic Sans MS", cursive';

  // ---------- Helper umum ----------
  function withRot(ctx, s, fn) {
    ctx.save();
    if (s.rot) {
      const cx = s.x + s.w / 2, cy = s.y + s.h / 2;
      ctx.translate(cx, cy);
      ctx.rotate(rad(s.rot));
      ctx.translate(-cx, -cy);
    }
    fn();
    ctx.restore();
  }

  function art(ctx, api, id, x, y, w, rot = 0, flip = false) {
    if (!flip) return api.art(ctx, id, x, y, w, rot);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(-1, 1);
    api.art(ctx, id, 0, 0, w, rot);
    ctx.restore();
  }

  /** Bingkai kertas di sekeliling foto. Foto tidak ikut tertutup (clip evenodd). */
  function photoMat(ctx, api, s, m, bottom, color, blur = 22) {
    const ox = s.x - m, oy = s.y - m, ow = s.w + m * 2, oh = s.h + m + bottom;
    const p = new Path2D();
    p.rect(ox - 90, oy - 90, ow + 180, oh + 180);
    p.rect(s.x, s.y, s.w, s.h);
    ctx.save();
    ctx.clip(p, 'evenodd');
    if (blur) shadow(ctx, api, blur, 9, 'rgba(0,0,0,.3)');
    ctx.fillStyle = color;
    ctx.fillRect(ox, oy, ow, oh);
    ctx.restore();
  }

  function rotated(ctx, cx, cy, deg, fn) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rad(deg));
    fn();
    ctx.restore();
  }

  /** Kertas sobek: persegi dengan tepi bergerigi acak */
  function tornPath(rand, w, h, jag = 9) {
    const p = new Path2D();
    const pts = [];
    const edge = (x0, y0, x1, y1, nx, ny) => {
      const n = Math.max(4, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 16));
      for (let i = 0; i < n; i++) {
        const t = i / n;
        const d = (rand() - 0.5) * jag;
        pts.push([x0 + (x1 - x0) * t + nx * d, y0 + (y1 - y0) * t + ny * d]);
      }
    };
    edge(-w / 2, -h / 2, w / 2, -h / 2, 0, 1);
    edge(w / 2, -h / 2, w / 2, h / 2, 1, 0);
    edge(w / 2, h / 2, -w / 2, h / 2, 0, 1);
    edge(-w / 2, h / 2, -w / 2, -h / 2, 1, 0);
    p.moveTo(pts[0][0], pts[0][1]);
    pts.slice(1).forEach(([x, y]) => p.lineTo(x, y));
    p.closePath();
    return p;
  }

  function tornPaper(ctx, api, cx, cy, w, h, deg, color, seed, jag = 10) {
    rotated(ctx, cx, cy, deg, () => {
      const p = tornPath(api.rng(seed), w, h, jag);
      ctx.save();
      shadow(ctx, api, 16, 6, 'rgba(0,0,0,.35)');
      ctx.fillStyle = color;
      ctx.fill(p);
      ctx.restore();
      ctx.save();
      ctx.clip(p);
      const g = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
      g.addColorStop(0, 'rgba(255,255,255,.12)');
      g.addColorStop(1, 'rgba(0,0,0,.12)');
      ctx.fillStyle = g;
      ctx.fillRect(-w / 2 - 20, -h / 2 - 20, w + 40, h + 40);
      ctx.restore();
    });
  }

  /** Potongan koran: judul + baris teks abu-abu + foto halftone */
  function newsPiece(ctx, api, cx, cy, w, h, deg, seed, headline) {
    rotated(ctx, cx, cy, deg, () => {
      const rand = api.rng(seed);
      const p = tornPath(rand, w, h, 7);
      ctx.save();
      shadow(ctx, api, 12, 5, 'rgba(0,0,0,.3)');
      ctx.fillStyle = '#efe9dc';
      ctx.fill(p);
      ctx.restore();
      ctx.save();
      ctx.clip(p);
      const x0 = -w / 2 + 16, x1 = w / 2 - 16;
      ctx.fillStyle = '#1d1d1d';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      const size = fitText(ctx, headline, 'Georgia, "Times New Roman", serif', Math.min(64, h * 0.22), x1 - x0);
      ctx.font = `700 ${size}px Georgia, "Times New Roman", serif`;
      ctx.fillText(headline, x0, -h / 2 + 12);
      let y = -h / 2 + 22 + size;
      const photoW = (x1 - x0) * 0.38;
      const hasPhoto = h > 220 && rand() < 0.7;
      if (hasPhoto) {
        ctx.fillStyle = '#bdb6a6';
        ctx.fillRect(x1 - photoW, y + 4, photoW, Math.min(150, h * 0.4));
        ctx.fillStyle = 'rgba(30,30,30,.35)';
        for (let yy = y + 8; yy < y + Math.min(150, h * 0.4); yy += 6) {
          for (let xx = x1 - photoW + 4; xx < x1; xx += 6) {
            ctx.beginPath(); ctx.arc(xx, yy, 1.4 + rand() * 1.2, 0, TAU); ctx.fill();
          }
        }
      }
      ctx.fillStyle = 'rgba(40,40,40,.5)';
      while (y < h / 2 - 14) {
        const right = hasPhoto && y < -h / 2 + 22 + size + Math.min(150, h * 0.4) + 6 ? x1 - photoW - 10 : x1;
        ctx.fillRect(x0, y + 4, (right - x0) * (0.7 + rand() * 0.3), 4);
        y += 11;
      }
      ctx.restore();
    });
  }

  /** Dinding loker. o: { color, light, dark, seam, colW, x0, split, style, numbers, numColor } */
  function lockers(ctx, api, o) {
    const { CARD } = api;
    ctx.fillStyle = o.seam;
    ctx.fillRect(0, 0, CARD.w, CARD.h);
    let col = 0;
    for (let x = o.x0; x < CARD.w; x += o.colW, col++) {
      [[0, o.split, 0], [o.split + 16, CARD.h + 20, 1]].forEach(([y0, y1, part]) => {
        const dx = x + 8, dw = o.colW - 16, dy = y0 + 8, dh = y1 - y0 - 16;
        const g = ctx.createLinearGradient(dx, 0, dx + dw, 0);
        g.addColorStop(0, o.light);
        g.addColorStop(0.18, o.color);
        g.addColorStop(0.85, o.color);
        g.addColorStop(1, o.dark);
        ctx.fillStyle = g;
        ctx.fillRect(dx, dy, dw, dh);
        ctx.fillStyle = 'rgba(255,255,255,.35)';
        ctx.fillRect(dx, dy, dw, 3);
        ctx.fillRect(dx, dy, 3, dh);
        ctx.fillStyle = 'rgba(0,0,0,.18)';
        ctx.fillRect(dx + dw - 3, dy, 3, dh);
        ctx.fillRect(dx, dy + dh - 3, dw, 3);

        if (o.style === 'louver') {
          const vents = (top, n) => {
            for (let i = 0; i < n; i++) {
              const vy = top + i * 30;
              ctx.fillStyle = o.dark;
              api.roundRect(ctx, dx + 50, vy, dw - 100, 13, 6);
              ctx.fill();
              ctx.fillStyle = 'rgba(255,255,255,.45)';
              ctx.fillRect(dx + 54, vy + 14, dw - 108, 3);
            }
          };
          if (part === 0) {
            vents(dy + 50, 6);
            vents(dy + dh - 300, 6);
            // gagang
            const hx = dx + dw - 70, hy = dy + dh * 0.44;
            const hg = ctx.createLinearGradient(hx, 0, hx + 26, 0);
            hg.addColorStop(0, '#f4f6f8');
            hg.addColorStop(0.5, '#9aa3ad');
            hg.addColorStop(1, '#e3e7eb');
            ctx.save();
            shadow(ctx, api, 6, 3, 'rgba(0,0,0,.25)');
            ctx.fillStyle = hg;
            api.roundRect(ctx, hx, hy, 26, 120, 6);
            ctx.fill();
            ctx.restore();
            ctx.fillStyle = 'rgba(0,0,0,.35)';
            ctx.fillRect(hx + 9, hy + 22, 8, 30);
          } else {
            vents(dy + 190, 6);
            const plate = o.numbers && o.numbers[col % o.numbers.length];
            if (plate) {
              ctx.save();
              shadow(ctx, api, 4, 2, 'rgba(0,0,0,.25)');
              const pg = ctx.createLinearGradient(0, dy + 70, 0, dy + 130);
              pg.addColorStop(0, '#e9edf1');
              pg.addColorStop(1, '#8f98a3');
              ctx.fillStyle = pg;
              api.roundRect(ctx, dx + dw / 2 - 60, dy + 70, 120, 56, 8);
              ctx.fill();
              ctx.restore();
              ctx.fillStyle = '#2b2f36';
              ctx.font = '700 36px Arial, Helvetica, sans-serif';
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(plate, dx + dw / 2, dy + 99);
            }
          }
        } else {
          // gaya loker abu: nomor biru besar + kisi "≡≡"
          const num = o.numbers[(col * 2 + part) % o.numbers.length];
          ctx.fillStyle = o.numColor;
          ctx.font = '700 118px Impact, "Arial Narrow", "Arial Black", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(num, dx + dw / 2, dy + 170);
          ctx.fillStyle = 'rgba(30,30,40,.55)';
          for (let i = 0; i < 3; i++) {
            ctx.fillRect(dx + dw - 120, dy + 60 + i * 13, 38, 6);
            ctx.fillRect(dx + dw - 74, dy + 60 + i * 13, 38, 6);
          }
          ctx.fillStyle = 'rgba(60,60,70,.35)';
          api.roundRect(ctx, dx + dw / 2 - 40, dy + dh * 0.62, 80, 22, 10);
          ctx.fill();
        }
      });
    }
  }

  /** Sinar matahari miring lewat jendela */
  function sunBeams(ctx, api, beams, alpha = 0.3) {
    ctx.save();
    if ('filter' in ctx) ctx.filter = 'blur(16px)';
    beams.forEach(([y, h, slope]) => {
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.beginPath();
      ctx.moveTo(-60, y);
      ctx.lineTo(api.CARD.w + 60, y - slope);
      ctx.lineTo(api.CARD.w + 60, y - slope + h);
      ctx.lineTo(-60, y + h);
      ctx.closePath();
      ctx.fill();
      // bayangan kusen jendela
      ctx.fillStyle = 'rgba(0,30,50,.1)';
      [0.3, 0.68].forEach((k) => {
        const yy = y + h * k;
        ctx.beginPath();
        ctx.moveTo(-60, yy);
        ctx.lineTo(api.CARD.w + 60, yy - slope);
        ctx.lineTo(api.CARD.w + 60, yy - slope + 14);
        ctx.lineTo(-60, yy + 14);
        ctx.closePath();
        ctx.fill();
      });
    });
    ctx.restore();
  }

  /** Pelat logam bersekrup (tempat caption) */
  function metalPlate(ctx, api, x, y, w, h) {
    ctx.save();
    shadow(ctx, api, 18, 8, 'rgba(0,0,0,.35)');
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, '#fbfcfd');
    g.addColorStop(0.45, '#c9d0d8');
    g.addColorStop(0.55, '#b3bcc6');
    g.addColorStop(1, '#eef1f4');
    ctx.fillStyle = g;
    api.roundRect(ctx, x, y, w, h, 22);
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.strokeStyle = 'rgba(70,80,90,.55)';
    ctx.lineWidth = 3;
    api.roundRect(ctx, x + 10, y + 10, w - 20, h - 20, 14);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 30, y + 22);
    ctx.lineTo(x + w - 30, y + 22);
    ctx.stroke();
    [[x + 30, y + 30], [x + w - 30, y + 30], [x + 30, y + h - 30], [x + w - 30, y + h - 30]].forEach(([sx, sy]) => {
      const sg = ctx.createRadialGradient(sx - 3, sy - 3, 1, sx, sy, 11);
      sg.addColorStop(0, '#ffffff');
      sg.addColorStop(1, '#7d8691');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(sx, sy, 10, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#4b5159';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(sx - 6, sy - 6); ctx.lineTo(sx + 6, sy + 6); ctx.stroke();
    });
    ctx.restore();
  }

  // ======================================================
  // PIRINGAN HITAM: foto instan di atas piringan hitam
  // ======================================================
  const NOTES = ['side A ♪', 'track 02', 'on repeat', 'side B ♥', 'bonus track', 'encore ★'];

  function vinylRecord(ctx, api, cx, cy, R, label, opts = {}) {
    ctx.save();
    shadow(ctx, api, 34, 14, 'rgba(0,0,0,.38)');
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    ctx.fillStyle = '#0d0d0d';
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    ctx.clip();
    const rand = api.rng(808 + Math.round(R));
    ctx.lineWidth = 1;
    for (let r = R * 0.36; r < R * 0.985; r += 2.4) {
      ctx.strokeStyle = `rgba(255,255,255,${(0.025 + rand() * 0.05).toFixed(3)})`;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
    }
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(0,0,0,.85)';
    [0.5, 0.63, 0.77, 0.9].forEach((k) => { ctx.beginPath(); ctx.arc(cx, cy, R * k, 0, TAU); ctx.stroke(); });
    if (ctx.createConicGradient) {
      const g = ctx.createConicGradient(-0.9, cx, cy);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.07, 'rgba(255,255,255,.17)');
      g.addColorStop(0.15, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, 'rgba(255,255,255,0)');
      g.addColorStop(0.57, 'rgba(255,255,255,.12)');
      g.addColorStop(0.65, 'rgba(255,255,255,0)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    }
    ctx.restore();

    ctx.strokeStyle = opts.rim || 'rgba(255,255,255,.12)';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, R - 1.5, 0, TAU); ctx.stroke();

    const lr = R * 0.34;
    ctx.fillStyle = label;
    ctx.beginPath(); ctx.arc(cx, cy, lr, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.18)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, lr * 0.93, 0, TAU); ctx.stroke();
    if (opts.text !== false) {
      const s = lr / 190;
      ctx.fillStyle = opts.labelInk || '#232323';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = `700 ${Math.round(30 * s)}px Arial, Helvetica, sans-serif`;
      ctx.fillText('SIDE A', cx + 22 * s, cy - 92 * s);
      ctx.font = `400 ${Math.round(27 * s)}px Arial, Helvetica, sans-serif`;
      ctx.fillText('33⅓ RPM', cx + 22 * s, cy - 4 * s);
      ctx.fillRect(cx + 170 * s, cy - 4 * s, 120 * s, 2);
      ctx.font = `700 ${Math.round(32 * s)}px Arial, Helvetica, sans-serif`;
      ctx.fillText('STEREO', cx + 22 * s, cy + 92 * s);
    }
    ctx.fillStyle = opts.hole || '#111';
    ctx.beginPath(); ctx.arc(cx, cy, Math.max(6, R * 0.024), 0, TAU); ctx.fill();
  }

  const vinyl = {
    layout: {
      gridX: 248, gridY: 262, slotW: 330, slotH: 460, gapX: 70, gapY: 124,
      r: 2, rot: [-3.5, 2.5, 2, -3], shadow: false,
      footerY: 1420, footerB: 1790, captionX: 610, captionW: 740,
    },
    background(ctx, fr, api) {
      const { CARD } = api;
      ctx.fillStyle = fr.bg;
      ctx.fillRect(0, 0, CARD.w, CARD.h);
      const rand = api.rng(2024);
      ctx.fillStyle = fr.grain;
      for (let i = 0; i < 2600; i++) ctx.fillRect(rand() * CARD.w, rand() * CARD.h, 1.6, 1.6);
      const g = ctx.createRadialGradient(CARD.w * 0.6, CARD.h * 0.4, 100, CARD.w * 0.6, CARD.h * 0.5, CARD.h * 0.8);
      g.addColorStop(0, 'rgba(255,255,255,.08)');
      g.addColorStop(1, 'rgba(0,0,0,.14)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, CARD.w, CARD.h);
    },
    behind(ctx, fr, api) {
      vinylRecord(ctx, api, 1040, 1850, 230, fr.label2, { text: false, rim: fr.rim, hole: fr.bg });
    },
    paper(ctx, fr, api) {
      vinylRecord(ctx, api, 40, 840, 560, fr.label, { rim: fr.rim, hole: fr.bg });
    },
    photos(ctx, fr, api, slots, deco) {
      const single = slots.length === 1;
      const m = single ? 26 : 20, b = single ? 120 : 86;
      slots.forEach((s, i) => withRot(ctx, s, () => {
        photoMat(ctx, api, s, m, b, fr.paper);
        ctx.strokeStyle = 'rgba(0,0,0,.14)';
        ctx.lineWidth = 2;
        ctx.strokeRect(s.x, s.y, s.w, s.h);
        if (!deco) return;
        if (i === 0 || i === 3 || single) tape(ctx, api, s.x + s.w / 2, s.y - m + 4, 150, 40, (i ? 0.06 : -0.05), fr.tape);
        ctx.fillStyle = '#262626';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const note = single ? 'on repeat ♥' : NOTES[s.idx % NOTES.length];
        fitText(ctx, note, MARKER, single ? 56 : 40, s.w * 0.8);
        ctx.fillText(note, s.x + s.w / 2, s.y + s.h + b * 0.52);
      }));
    },
    over(ctx, fr, api) {
      art(ctx, api, 'rt-cassette', 200, 1820, 300, -8);
      art(ctx, api, 'rt-note', 1010, 1446, 110, 12);
      art(ctx, api, 'rt-sparkle', 1010, 150, 120, 0);
    },
  };

  // ======================================================
  // LOKER SEKOLAH: dinding loker, sinar matahari, toa halftone
  // ======================================================
  const loker = {
    layout: { gridX: 160, gridY: 292, slotW: 360, slotH: 502, gapX: 40, gapY: 40, rot: [-1.5, 1.2, 1, -1.4] },
    background(ctx, fr, api) {
      lockers(ctx, api, {
        color: fr.locker, light: fr.light, dark: fr.dark, seam: fr.seam,
        colW: 380, x0: -40, split: 1240, style: 'louver', numbers: ['107', '108', '109'],
      });
      sunBeams(ctx, api, [[560, 230, 260], [1180, 150, 260]], 0.3);
    },
    paper() {},
    photos(ctx, fr, api, slots, deco) {
      const single = slots.length === 1;
      slots.forEach((s, i) => withRot(ctx, s, () => {
        photoMat(ctx, api, s, single ? 22 : 14, single ? 22 : 14, '#fdfdfb');
        if (deco) {
          const k = single ? 1.4 : 1;
          tape(ctx, api, s.x + 14, s.y - 2, 120 * k, 34 * k, -0.62 + (i % 2) * 0.1, fr.tape);
          tape(ctx, api, s.x + s.w - 14, s.y - 2, 120 * k, 34 * k, 0.62 - (i % 2) * 0.1, fr.tape);
        }
      }));
    },
    footer(ctx, fr, api) {
      metalPlate(ctx, api, 165, 1395, 750, 300);
    },
    over(ctx, fr, api) {
      art(ctx, api, 'rt-megaphone', 150, 196, 300, -10);
      art(ctx, api, 'rt-chrome-star', 975, 196, 140, 12);
      art(ctx, api, 'rt-megaphone', 1062, 850, 240, 4, true);
      art(ctx, api, 'rt-denim-star', 1012, 1262, 140, -10);
      art(ctx, api, 'rt-cassette', 200, 1805, 300, -8);
      art(ctx, api, 'rt-sparkle', 940, 1790, 210, 0);
    },
  };

  // ======================================================
  // PAPAN KLIPING: kertas kusut dijepit, kolase koran
  // ======================================================
  const KLIPING_PAPER = { x: 64, y: 232, w: 952, h: 1538 };
  const HEADLINES = ['KABAR SEKOLAH', 'EDISI SPESIAL', 'BERITA HARI INI', 'LOKER 108', 'DICARI: SENYUM'];

  function photoCorners(ctx, s, size, color) {
    ctx.save();
    ctx.fillStyle = color;
    const c = (x, y, dx, dy) => {
      ctx.beginPath();
      ctx.moveTo(x - dx * 6, y - dy * 6);
      ctx.lineTo(x + dx * size, y - dy * 6);
      ctx.lineTo(x - dx * 6, y + dy * size);
      ctx.closePath();
      ctx.fill();
    };
    c(s.x, s.y, 1, 1);
    c(s.x + s.w, s.y, -1, 1);
    c(s.x, s.y + s.h, 1, -1);
    c(s.x + s.w, s.y + s.h, -1, -1);
    ctx.restore();
  }

  const kliping = {
    layout: { gridY: 330, footerY: 1392, footerB: 1730 },
    background(ctx, fr, api) {
      lockers(ctx, api, {
        color: fr.locker, light: fr.light, dark: fr.dark, seam: fr.seam,
        colW: 400, x0: -70, split: 1300, style: 'louver', numbers: ['204', '205', '206'],
      });
      sunBeams(ctx, api, [[300, 180, 200], [1500, 160, 200]], 0.18);
      newsPiece(ctx, api, 1050, 640, 230, 520, 3, 61, 'Hari Ini');
      newsPiece(ctx, api, 700, 1815, 640, 170, -2, 62, 'mimpi di bulan Juni');
    },
    behind(ctx, fr, api) {
      tornPaper(ctx, api, 556, 1000, 1010, 1640, -4, fr.navy, 71, 12);
      tornPaper(ctx, api, 860, 1700, 400, 260, 8, '#c8a878', 72, 8);
    },
    paper(ctx, fr, api) {
      const P = KLIPING_PAPER;
      placePaper(ctx, api, gridPaper(api, P.w, P.h, '#f7f7f4', 'rgba(0,0,0,0)', 37), P.x, P.y, P.w, P.h);
      art(ctx, api, 'rt-binder', 540, 212, 380, 0);
    },
    photos(ctx, fr, api, slots) {
      slots.forEach((s) => photoCorners(ctx, s, slots.length === 1 ? 70 : 48, '#1e1e1e'));
    },
    footer(ctx, fr) {
      // stabilo di belakang caption
      ctx.save();
      ctx.fillStyle = fr.hl;
      ctx.beginPath();
      ctx.moveTo(196, 1506);
      ctx.lineTo(884, 1496);
      ctx.lineTo(890, 1570);
      ctx.lineTo(190, 1578);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    },
    over(ctx, fr, api) {
      art(ctx, api, 'rt-megaphone', 160, 238, 290, -24);
      art(ctx, api, 'rt-slr', 958, 230, 200, 8);
      art(ctx, api, 'rt-speech', 92, 620, 170, -6);
      art(ctx, api, 'rt-exclaim', 74, 1190, 104, 0);
      art(ctx, api, 'rt-question', 1004, 700, 130, 0);
      art(ctx, api, 'rt-laptop', 176, 1806, 300, -8);
      art(ctx, api, 'rt-megaphone', 930, 1770, 290, -18, true);
    },
  };

  // ======================================================
  // STRUK & JINS: loker abu, tambalan jins bergerigi, struk kasir
  // ======================================================
  function zigzagPath(x, y, w, h, t) {
    const p = new Path2D();
    const nx = Math.round(w / t), ny = Math.round(h / t);
    const sx = w / nx, sy = h / ny;
    p.moveTo(x, y);
    for (let i = 0; i < nx; i++) { p.lineTo(x + sx * (i + 0.5), y - t * 0.5); p.lineTo(x + sx * (i + 1), y); }
    for (let i = 0; i < ny; i++) { p.lineTo(x + w + t * 0.5, y + sy * (i + 0.5)); p.lineTo(x + w, y + sy * (i + 1)); }
    for (let i = nx; i > 0; i--) { p.lineTo(x + sx * (i - 0.5), y + h + t * 0.5); p.lineTo(x + sx * (i - 1), y + h); }
    for (let i = ny; i > 0; i--) { p.lineTo(x - t * 0.5, y + sy * (i - 0.5)); p.lineTo(x, y + sy * (i - 1)); }
    p.closePath();
    return p;
  }

  /** Kertas struk termal dengan tepi atas/bawah bergerigi (digambar di 0,0) */
  function receiptPaper(ctx, api, w, h, seed) {
    const t = 14;
    const p = new Path2D();
    p.moveTo(0, 0);
    for (let x = 0; x < w; x += t) { p.lineTo(x + t / 2, -t / 2); p.lineTo(Math.min(w, x + t), 0); }
    p.lineTo(w, h);
    for (let x = w; x > 0; x -= t) { p.lineTo(x - t / 2, h + t / 2); p.lineTo(Math.max(0, x - t), h); }
    p.closePath();
    ctx.save();
    shadow(ctx, api, 18, 8, 'rgba(0,0,0,.28)');
    ctx.fillStyle = '#fbfbf8';
    ctx.fill(p);
    ctx.restore();
    ctx.save();
    ctx.clip(p);
    const g = ctx.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, 'rgba(0,0,0,.05)');
    g.addColorStop(0.5, 'rgba(255,255,255,0)');
    g.addColorStop(1, 'rgba(0,0,0,.06)');
    ctx.fillStyle = g;
    ctx.fillRect(-10, -20, w + 20, h + 40);
    const rand = api.rng(seed);
    ctx.strokeStyle = 'rgba(120,120,130,.12)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const y = rand() * h;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y + (rand() - 0.5) * 30); ctx.stroke();
    }
    ctx.restore();
  }

  function dashedRule(ctx, x0, x1, y) {
    ctx.save();
    ctx.setLineDash([8, 7]);
    ctx.strokeStyle = 'rgba(30,30,30,.55)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    ctx.restore();
  }

  function barcode(ctx, x, y, w, h, seed, api) {
    const rand = api.rng(seed);
    ctx.fillStyle = '#1b1b1b';
    let cx = x;
    while (cx < x + w) {
      const bw = 2 + Math.floor(rand() * 4) * 2;
      if (rand() > 0.35) ctx.fillRect(cx, y, bw, h);
      cx += bw + 2 + Math.floor(rand() * 3);
    }
  }

  const PATCH = { x: 102, y: 252, w: 876, h: 1154 };
  const struk = {
    layout: { footerY: 1440, footerB: 1700, captionW: 520 },
    background(ctx, fr, api) {
      lockers(ctx, api, {
        color: fr.locker, light: '#f4f5f7', dark: '#b9bcc2', seam: '#9a9ea6',
        colW: 360, x0: -110, split: 1000, style: 'grey', numbers: ['171', '172', '149', '150', '152', '153', '160', '161'], numColor: fr.num,
      });
      // struk atas (sebagian tertutup tambalan jins)
      rotated(ctx, 690, 300, 7, () => {
        ctx.translate(-270, -230);
        receiptPaper(ctx, api, 540, 460, 5);
        ctx.fillStyle = '#1b1b1b';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = `700 46px ${MONO}`;
        ctx.fillText('STRUK KENANGAN', 270, 58);
        ctx.font = `400 24px ${MONO}`;
        ctx.fillText('TERAKHIR DIPUTAR', 270, 102);
        dashedRule(ctx, 30, 510, 130);
        ctx.textAlign = 'left';
        ['01  SENYUM DULU      3:14', '02  CEKREK!          2:58'].forEach((t, i) => ctx.fillText(t, 36, 162 + i * 34));
      });
    },
    paper(ctx, fr, api) {
      const P = PATCH;
      const z = zigzagPath(P.x, P.y, P.w, P.h, 26);
      ctx.save();
      shadow(ctx, api, 24, 10, 'rgba(10,15,30,.42)');
      ctx.fillStyle = denim(api, ctx, fr.denim);
      ctx.fill(z);
      ctx.restore();
      ctx.save();
      ctx.clip(z);
      const g = ctx.createLinearGradient(P.x, P.y, P.x + P.w, P.y + P.h);
      g.addColorStop(0, 'rgba(255,255,255,.12)');
      g.addColorStop(0.5, 'rgba(255,255,255,0)');
      g.addColorStop(1, 'rgba(0,0,20,.22)');
      ctx.fillStyle = g;
      ctx.fillRect(P.x - 20, P.y - 20, P.w + 40, P.h + 40);
      ctx.restore();
      // struk bawah: tempat caption
      rotated(ctx, 540, 1645, -2.5, () => {
        const w = 640, h = 470;
        ctx.translate(-w / 2, -h / 2);
        receiptPaper(ctx, api, w, h, 9);
        ctx.fillStyle = '#2a2a2a';
        ctx.font = `400 22px ${MONO}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`KARTU: **** **** **** ${new Date().getFullYear()}   PEMEGANG: ★`, w / 2, 26);
        dashedRule(ctx, 24, w - 24, 50);
        dashedRule(ctx, 24, w - 24, 338);
        barcode(ctx, 150, 352, 340, 70, 404, api);
        ctx.fillStyle = '#2a2a2a';
        ctx.font = `400 22px ${MONO}`;
        ctx.fillText('TERIMA KASIH SUDAH MAMPIR ★', w / 2, 446);
      });
    },
    photos(ctx, fr, api, slots) {
      ctx.save();
      ctx.setLineDash([12, 9]);
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = fr.stitch;
      slots.forEach((s) => ctx.strokeRect(s.x - 14, s.y - 14, s.w + 28, s.h + 28));
      ctx.restore();
    },
    over(ctx, fr, api) {
      art(ctx, api, 'rt-crochet', 420, 168, 300, -4);
      art(ctx, api, 'rt-pin', 720, 236, 230, -22);
      art(ctx, api, 'rt-disco', 110, 236, 200, 0);
      art(ctx, api, 'rt-gold-star', 92, 420, 110, -12);
      art(ctx, api, 'rt-googly', 1000, 1180, 150, 8);
      art(ctx, api, 'rt-starburst', 1012, 1360, 110, 0);
      art(ctx, api, 'rt-kacang', 112, 1430, 200, -6);
      art(ctx, api, 'rt-lollipop', 935, 1520, 120, 22);
      art(ctx, api, 'rt-cupcake', 150, 1640, 140, -8);
      art(ctx, api, 'rt-blueberry', 96, 1846, 150, 0);
    },
  };

  // ======================================================
  // DESKTOP JADUL: jendela aplikasi lukis, pop-up, bilah tugas
  // ======================================================
  const GRAY = '#d4d0c8';
  const WIN = { x: 118, y: 132, w: 928, h: 1366 };
  const CANVAS = { x: 222, y: 238, w: 814, h: 1140 };
  const DIALOG = { x: 300, y: 1530, w: 752, h: 300 };
  const PALETTE = ['#000000', '#808080', '#800000', '#808000', '#008000', '#008080', '#000080', '#800080', '#808040', '#004040', '#0080ff', '#004080', '#8000ff', '#804000',
    '#ffffff', '#c0c0c0', '#ff0000', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff', '#ffff80', '#00ff80', '#80ffff', '#8080ff', '#ff0080', '#ff8040'];

  function bevel(ctx, x, y, w, h, sunken = false) {
    const lt = sunken ? '#808080' : '#ffffff';
    const rb = sunken ? '#ffffff' : '#404040';
    const lt2 = sunken ? '#404040' : '#dfdfdf';
    const rb2 = sunken ? '#dfdfdf' : '#808080';
    ctx.fillStyle = lt; ctx.fillRect(x, y, w, 3); ctx.fillRect(x, y, 3, h);
    ctx.fillStyle = rb; ctx.fillRect(x, y + h - 3, w, 3); ctx.fillRect(x + w - 3, y, 3, h);
    ctx.fillStyle = lt2; ctx.fillRect(x + 3, y + 3, w - 6, 2); ctx.fillRect(x + 3, y + 3, 2, h - 6);
    ctx.fillStyle = rb2; ctx.fillRect(x + 3, y + h - 5, w - 6, 2); ctx.fillRect(x + w - 5, y + 3, 2, h - 6);
  }

  function box(ctx, x, y, w, h, fill = GRAY, sunken = false) {
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);
    bevel(ctx, x, y, w, h, sunken);
  }

  function titleBar(ctx, x, y, w, h, text, colors, buttons = 3) {
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, colors[0]);
    g.addColorStop(1, colors[1]);
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.font = `700 ${Math.round(h * 0.52)}px ${UI}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 14, y + h / 2 + 1);
    const bs = h - 10;
    for (let i = 0; i < buttons; i++) {
      const bx = x + w - 6 - (i + 1) * (bs + 4);
      box(ctx, bx, y + 5, bs, bs - 2);
      ctx.strokeStyle = '#111';
      ctx.fillStyle = '#111';
      ctx.lineWidth = 3;
      const cx = bx + bs / 2, cy = y + 5 + (bs - 2) / 2;
      if (i === 0) {
        ctx.beginPath(); ctx.moveTo(cx - 7, cy - 6); ctx.lineTo(cx + 7, cy + 6); ctx.moveTo(cx + 7, cy - 6); ctx.lineTo(cx - 7, cy + 6); ctx.stroke();
      } else if (i === 1) {
        ctx.lineWidth = 2;
        ctx.strokeRect(cx - 8, cy - 7, 16, 14);
        ctx.fillRect(cx - 8, cy - 7, 16, 3);
      } else {
        ctx.fillRect(cx - 7, cy + 4, 14, 3);
      }
    }
  }

  function toolGlyph(ctx, i, cx, cy) {
    ctx.save();
    ctx.strokeStyle = '#111';
    ctx.fillStyle = '#111';
    ctx.lineWidth = 2.4;
    ctx.lineCap = 'round';
    switch (i) {
      case 0: ctx.setLineDash([4, 3]); ctx.strokeRect(cx - 10, cy - 9, 20, 18); break;
      case 1: ctx.setLineDash([4, 3]); ctx.beginPath(); ctx.moveTo(cx, cy - 11); ctx.lineTo(cx + 11, cy + 9); ctx.lineTo(cx - 11, cy + 9); ctx.closePath(); ctx.stroke(); break;
      case 2: ctx.fillStyle = '#f2c9d8'; ctx.fillRect(cx - 11, cy - 4, 22, 10); ctx.strokeRect(cx - 11, cy - 4, 22, 10); break;
      case 3: ctx.beginPath(); ctx.moveTo(cx - 8, cy - 2); ctx.lineTo(cx + 2, cy - 10); ctx.lineTo(cx + 10, cy - 2); ctx.lineTo(cx, cy + 8); ctx.closePath(); ctx.stroke(); ctx.fillStyle = '#1d6fd8'; ctx.fillRect(cx + 6, cy + 2, 4, 8); break;
      case 4: ctx.beginPath(); ctx.moveTo(cx - 9, cy + 10); ctx.lineTo(cx + 6, cy - 5); ctx.stroke(); ctx.beginPath(); ctx.arc(cx + 7, cy - 7, 4, 0, TAU); ctx.fill(); break;
      case 5: ctx.beginPath(); ctx.arc(cx - 2, cy - 2, 7, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(cx + 3, cy + 3); ctx.lineTo(cx + 10, cy + 10); ctx.stroke(); break;
      case 6: ctx.beginPath(); ctx.moveTo(cx - 9, cy + 10); ctx.lineTo(cx + 9, cy - 10); ctx.stroke(); ctx.fillStyle = '#f2c14e'; ctx.fillRect(cx + 4, cy - 12, 6, 6); break;
      case 7: ctx.beginPath(); ctx.moveTo(cx - 8, cy + 10); ctx.quadraticCurveTo(cx, cy, cx + 8, cy - 10); ctx.lineWidth = 4; ctx.stroke(); break;
      case 8: for (let k = 0; k < 9; k++) ctx.fillRect(cx - 8 + ((k * 7) % 16), cy - 8 + ((k * 5) % 16), 2.4, 2.4); break;
      case 9: ctx.font = `700 24px ${UI}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('A', cx, cy + 1); break;
      case 10: ctx.beginPath(); ctx.moveTo(cx - 10, cy + 8); ctx.lineTo(cx + 10, cy - 8); ctx.stroke(); break;
      case 11: ctx.beginPath(); ctx.moveTo(cx - 10, cy + 8); ctx.bezierCurveTo(cx - 4, cy - 16, cx + 4, cy + 16, cx + 10, cy - 8); ctx.stroke(); break;
      case 12: ctx.strokeRect(cx - 10, cy - 8, 20, 16); break;
      case 13: ctx.beginPath(); ctx.moveTo(cx - 10, cy + 8); ctx.lineTo(cx - 4, cy - 9); ctx.lineTo(cx + 10, cy - 4); ctx.lineTo(cx + 4, cy + 9); ctx.closePath(); ctx.stroke(); break;
      case 14: ctx.beginPath(); ctx.ellipse(cx, cy, 11, 8, 0, 0, TAU); ctx.stroke(); break;
      default: ctx.beginPath(); ctx.roundRect ? ctx.roundRect(cx - 10, cy - 8, 20, 16, 5) : ctx.rect(cx - 10, cy - 8, 20, 16); ctx.stroke();
    }
    ctx.restore();
  }

  function desktopIcon(ctx, api, kind, x, y, label) {
    if (kind === 'monitor') {
      ctx.save();
      shadow(ctx, api, 4, 2, 'rgba(0,0,0,.35)');
      ctx.fillStyle = '#e8e4da';
      ctx.fillRect(x - 32, y - 30, 64, 48);
      ctx.restore();
      ctx.fillStyle = '#1d6fd8';
      ctx.fillRect(x - 25, y - 24, 50, 35);
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      ctx.fillRect(x - 25, y - 24, 50, 10);
      ctx.fillStyle = '#c9c4b8';
      ctx.fillRect(x - 18, y + 18, 36, 8);
      ctx.fillRect(x - 26, y + 26, 52, 6);
    } else if (kind === 'bin') {
      ctx.save();
      shadow(ctx, api, 4, 2, 'rgba(0,0,0,.35)');
      ctx.fillStyle = '#cfd6dd';
      ctx.beginPath();
      ctx.moveTo(x - 24, y - 22); ctx.lineTo(x + 24, y - 22); ctx.lineTo(x + 18, y + 30); ctx.lineTo(x - 18, y + 30); ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#6c747d';
      ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(x + i * 12, y - 16); ctx.lineTo(x + i * 9, y + 26); ctx.stroke(); }
      ctx.fillStyle = '#9aa3ad';
      ctx.fillRect(x - 28, y - 30, 56, 9);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(x - 12, y - 40, 22, 14);
    } else {
      api.art(ctx, kind, x, y, 66, 0);
    }
    ctx.save();
    ctx.font = `700 18px ${UI}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.shadowColor = 'rgba(0,0,0,.85)';
    ctx.shadowOffsetX = 1.5;
    ctx.shadowOffsetY = 1.5;
    ctx.fillStyle = '#ffffff';
    label.split('\n').forEach((t, i) => ctx.fillText(t, x, y + 42 + i * 21));
    ctx.restore();
  }

  function popup(ctx, x, y, w, h, title, colors) {
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.35)';
    ctx.shadowOffsetX = 6;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = GRAY;
    ctx.fillRect(x, y, w, h);
    ctx.restore();
    bevel(ctx, x, y, w, h);
    titleBar(ctx, x + 6, y + 6, w - 12, 42, title, colors, 1);
  }

  function warnIcon(ctx, x, y, s) {
    ctx.save();
    ctx.fillStyle = '#ffd21f';
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.55); ctx.lineTo(x + s * 0.55, y + s * 0.45); ctx.lineTo(x - s * 0.55, y + s * 0.45); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#111';
    ctx.font = `900 ${Math.round(s * 0.62)}px Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('!', x, y + s * 0.12);
    ctx.restore();
  }

  function uiButton(ctx, x, y, w, h, label) {
    box(ctx, x, y, w, h);
    ctx.fillStyle = '#111';
    ctx.font = `400 22px ${UI}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + w / 2, y + h / 2 + 1);
  }

  const desktop = {
    layout: { gridX: 233, gridY: 270, r: 0, footerY: 1586, footerB: 1830, captionX: 720, captionW: 560 },
    background(ctx, fr, api) {
      const { CARD } = api;
      const g = ctx.createLinearGradient(0, 0, 0, CARD.h);
      g.addColorStop(0, fr.sky[0]);
      g.addColorStop(0.5, fr.sky[1]);
      g.addColorStop(1, fr.sky[2]);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, CARD.w, CARD.h);
      const rand = api.rng(95);
      if (fr.stars) {
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        for (let i = 0; i < 160; i++) {
          const r = rand() * 2.4 + 0.6;
          ctx.beginPath(); ctx.arc(rand() * CARD.w, rand() * CARD.h * 0.6, r, 0, TAU); ctx.fill();
        }
      }
      if (fr.clouds) {
        ctx.save();
        if ('filter' in ctx) ctx.filter = 'blur(10px)';
        ctx.fillStyle = fr.clouds;
        for (let c = 0; c < 9; c++) {
          const cx = rand() * CARD.w, cy = 80 + rand() * 1000, s = 60 + rand() * 90;
          for (let k = 0; k < 6; k++) {
            ctx.beginPath();
            ctx.ellipse(cx + (k - 2.5) * s * 0.55, cy + Math.sin(k * 1.7) * s * 0.2, s * (0.6 + rand() * 0.3), s * (0.38 + rand() * 0.18), 0, 0, TAU);
            ctx.fill();
          }
        }
        ctx.restore();
      }
      if (fr.hill) {
        const hg = ctx.createLinearGradient(0, 1150, 0, CARD.h);
        hg.addColorStop(0, fr.hill[0]);
        hg.addColorStop(1, fr.hill[1]);
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.moveTo(0, 1330);
        ctx.bezierCurveTo(260, 1180, 620, 1160, 1080, 1300);
        ctx.lineTo(1080, CARD.h);
        ctx.lineTo(0, CARD.h);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.1)';
        ctx.beginPath();
        ctx.moveTo(0, 1330);
        ctx.bezierCurveTo(260, 1180, 620, 1160, 1080, 1300);
        ctx.lineTo(1080, 1360);
        ctx.bezierCurveTo(620, 1230, 260, 1250, 0, 1400);
        ctx.closePath();
        ctx.fill();
      }
      // bilah tugas
      const ty = CARD.h - 60;
      ctx.fillStyle = GRAY;
      ctx.fillRect(0, ty, CARD.w, 60);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, ty + 2, CARD.w, 2);
      box(ctx, 6, ty + 7, 150, 46);
      ctx.fillStyle = '#ffcc1f';
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 2;
      TemplateKit.star(ctx, 34, ty + 30, 14, 0);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#111';
      ctx.font = `700 26px ${UI}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('Mulai', 56, ty + 31);
      ctx.fillStyle = '#808080';
      ctx.fillRect(170, ty + 8, 2, 44);
      ['#1d6fd8', '#e9b52d', '#4cbf3a', '#e5322d'].forEach((c, i) => {
        ctx.fillStyle = c;
        ctx.fillRect(186 + i * 46, ty + 14, 32, 32);
        ctx.fillStyle = 'rgba(255,255,255,.45)';
        ctx.fillRect(186 + i * 46, ty + 14, 32, 8);
      });
      box(ctx, 880, ty + 7, 194, 46, GRAY, true);
      ctx.fillStyle = '#1d6fd8';
      ctx.fillRect(894, ty + 20, 18, 18);
      ctx.fillStyle = '#4cbf3a';
      ctx.fillRect(918, ty + 20, 18, 18);
    },
    behind(ctx, fr, api) {
      const icons = [['rt-folder', 'Dokumenku'], ['monitor', 'Komputerku'], ['bin', 'Tempat\nSampah'], ['rt-cd', 'Musik'], ['rt-mail', 'Surel'], ['rt-floppy', 'Disket']];
      icons.forEach(([k, label], i) => desktopIcon(ctx, api, k, 59, 190 + i * 170, label));
    },
    paper(ctx, fr, api) {
      const W = WIN;
      ctx.save();
      shadow(ctx, api, 20, 10, 'rgba(0,0,0,.4)');
      ctx.fillStyle = GRAY;
      ctx.fillRect(W.x, W.y, W.w, W.h);
      ctx.restore();
      bevel(ctx, W.x, W.y, W.w, W.h);
      titleBar(ctx, W.x + 6, W.y + 6, W.w - 12, 50, 'tanpa judul - Lukis', fr.title);
      ctx.fillStyle = '#111';
      ctx.font = `400 24px ${UI}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      let mx = W.x + 16;
      ['Berkas', 'Edit', 'Tampilan', 'Gambar', 'Opsi', 'Bantuan'].forEach((m) => {
        ctx.fillText(m, mx, W.y + 82);
        ctx.fillRect(mx, W.y + 94, ctx.measureText(m[0]).width, 2);
        mx += ctx.measureText(m).width + 30;
      });
      // kotak alat
      for (let i = 0; i < 16; i++) {
        const bx = W.x + 12 + (i % 2) * 44, by = CANVAS.y + 4 + Math.floor(i / 2) * 44;
        box(ctx, bx, by, 42, 42, i === 6 ? '#ece9e2' : GRAY, i === 6);
        toolGlyph(ctx, i, bx + 21, by + 21);
      }
      box(ctx, W.x + 12, CANVAS.y + 366, 86, 130, GRAY, true);
      // kanvas
      box(ctx, CANVAS.x, CANVAS.y, CANVAS.w, CANVAS.h, '#ffffff', true);
      ctx.fillStyle = fr.canvas;
      ctx.fillRect(CANVAS.x + 5, CANVAS.y + 5, CANVAS.w - 34, CANVAS.h - 34);
      // bilah gulir
      const sx = CANVAS.x + CANVAS.w - 29, sy = CANVAS.y + CANVAS.h - 29;
      ctx.fillStyle = '#e8e6e0';
      ctx.fillRect(sx, CANVAS.y + 5, 24, CANVAS.h - 34);
      ctx.fillRect(CANVAS.x + 5, sy, CANVAS.w - 34, 24);
      box(ctx, sx, CANVAS.y + 5, 24, 24);
      box(ctx, sx, sy - 24, 24, 24);
      box(ctx, sx, CANVAS.y + 60, 24, 140);
      box(ctx, CANVAS.x + 5, sy, 24, 24);
      box(ctx, sx - 24, sy, 24, 24);
      box(ctx, CANVAS.x + 60, sy, 200, 24);
      // palet warna
      const py = CANVAS.y + CANVAS.h + 8;
      box(ctx, W.x + 12, py, 64, 64, GRAY, true);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(W.x + 36, py + 24, 30, 30);
      ctx.fillStyle = '#000000'; ctx.fillRect(W.x + 22, py + 10, 30, 30);
      PALETTE.forEach((c, i) => {
        const cx = W.x + 86 + (i % 14) * 32, cy = py + Math.floor(i / 14) * 32;
        box(ctx, cx, cy, 30, 30, c, true);
      });
      // bilah status
      box(ctx, W.x + 8, W.y + W.h - 40, W.w - 16, 32, GRAY, true);
      ctx.fillStyle = '#111';
      ctx.font = `400 20px ${UI}`;
      ctx.textAlign = 'left';
      ctx.fillText('Untuk bantuan, klik Topik Bantuan di menu Bantuan.', W.x + 20, W.y + W.h - 23);
    },
    footer(ctx, fr, api) {
      const D = DIALOG;
      popup(ctx, D.x, D.y, D.w, D.h, 'Pengingat', fr.title);
      warnIcon(ctx, D.x + 62, D.y + 120, 70);
      // jam di bilah tugas = waktu foto dibuat
      const d = new Date();
      const hh = d.getHours(), mm = String(d.getMinutes()).padStart(2, '0');
      ctx.fillStyle = '#111';
      ctx.font = `400 24px ${UI}`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${hh % 12 || 12}:${mm} ${hh < 12 ? 'AM' : 'PM'}`, 1060, api.CARD.h - 29);
    },
    over(ctx, fr, api) {
      // pop-up surat masuk
      const P = { x: 560, y: 18, w: 500, h: 206 };
      popup(ctx, P.x, P.y, P.w, P.h, 'Kamu dapat surat', fr.title);
      api.art(ctx, 'rt-mail', P.x + 62, P.y + 102, 70, 0);
      ctx.fillStyle = '#111';
      ctx.font = `400 22px ${UI}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('Kita terbuat dari debu bintang ✦', P.x + 112, P.y + 100);
      ['Terima', 'Tolak', 'Abaikan'].forEach((t, i) => uiButton(ctx, P.x + 112 + i * 124, P.y + 140, 112, 44, t));
      // pemutar CD
      const C = { x: 14, y: 1530, w: 276, h: 300 };
      popup(ctx, C.x, C.y, C.w, C.h, 'Pemutar CD', fr.title);
      ctx.fillStyle = '#111';
      ctx.font = `400 20px ${UI}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('Artis:', C.x + 16, C.y + 82);
      ctx.fillText('Lagu:', C.x + 16, C.y + 126);
      box(ctx, C.x + 76, C.y + 64, 186, 36, '#ffffff', true);
      box(ctx, C.x + 76, C.y + 108, 186, 36, '#ffffff', true);
      ctx.fillStyle = '#111';
      ctx.fillText('almsyhbooth', C.x + 86, C.y + 83);
      ctx.fillText('Senyum Dulu', C.x + 86, C.y + 127);
      ctx.fillStyle = '#808080';
      ctx.fillRect(C.x + 20, C.y + 178, 236, 4);
      box(ctx, C.x + 70, C.y + 164, 18, 32);
      ['◀◀', '▶▶', '▶', '■'].forEach((t, i) => uiButton(ctx, C.x + 16 + i * 62, C.y + 222, 56, 40, t));
      api.art(ctx, 'rt-cursor', 1015, 1795, 48, -8);
    },
  };

  // ======================================================
  // ROL FILM: kamera instan mengeluarkan rol film di atas jins
  // ======================================================
  const STRIP = { x: 169, y: 380, w: 742, h: 1420 };

  function coilCord(ctx, pts, loops, amp) {
    const [p0, p1, p2, p3] = pts;
    const at = (t) => {
      const u = 1 - t;
      return [
        u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
        u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
      ];
    };
    const path = new Path2D();
    const N = loops * 14;
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const [x, y] = at(t);
      const [x2, y2] = at(Math.min(1, t + 0.002));
      const len = Math.hypot(x2 - x, y2 - y) || 1;
      const nx = -(y2 - y) / len, ny = (x2 - x) / len;
      const o = Math.sin(t * loops * TAU) * amp;
      const along = Math.cos(t * loops * TAU) * amp * 0.35;
      const px = x + nx * o + ((x2 - x) / len) * along;
      const py = y + ny * o + ((y2 - y) / len) * along;
      if (i === 0) path.moveTo(px, py); else path.lineTo(px, py);
    }
    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#050505';
    ctx.lineWidth = 8;
    ctx.stroke(path);
    ctx.strokeStyle = 'rgba(255,255,255,.22)';
    ctx.lineWidth = 2;
    ctx.stroke(path);
    ctx.restore();
  }

  const filmstrip = {
    layout: { gridX: 229, gridY: 470, slotW: 300, slotH: 418, gapX: 22, gapY: 30, r: 4, footerY: 1346, footerB: 1726, captionW: 580 },
    background(ctx, fr, api) {
      const { CARD } = api;
      ctx.fillStyle = denim(api, ctx, fr.denim);
      ctx.fillRect(0, 0, CARD.w, CARD.h);
      const g = ctx.createRadialGradient(CARD.w / 2, CARD.h * 0.45, 200, CARD.w / 2, CARD.h / 2, CARD.h * 0.75);
      g.addColorStop(0, 'rgba(255,255,255,.06)');
      g.addColorStop(1, 'rgba(0,0,20,.3)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, CARD.w, CARD.h);
    },
    behind(ctx, fr, api) {
      coilCord(ctx, [[280, 300], [150, 320], [40, 660], [92, 1098]], 30, 15);
      api.art(ctx, 'rt-phone', 88, 1210, 112, 4);
    },
    paper(ctx, fr, api) {
      const S = STRIP;
      ctx.save();
      shadow(ctx, api, 24, 10, 'rgba(0,0,0,.45)');
      ctx.fillStyle = fr.strip;
      ctx.beginPath();
      ctx.moveTo(S.x, S.y);
      ctx.lineTo(S.x + S.w, S.y);
      ctx.lineTo(S.x + S.w, S.y + S.h - 24);
      ctx.lineTo(S.x + S.w - 40, S.y + S.h);
      ctx.lineTo(S.x, S.y + S.h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      // lubang film (diisi pola jins yang sama dengan latar = tembus pandang)
      ctx.fillStyle = denim(api, ctx, fr.denim);
      for (let y = S.y + 16; y < S.y + S.h - 46; y += 62) {
        api.roundRect(ctx, S.x + 14, y, 24, 34, 5); ctx.fill();
        api.roundRect(ctx, S.x + S.w - 38, y, 24, 34, 5); ctx.fill();
      }
      // bingkai kosong tempat caption
      ctx.fillStyle = fr.blank;
      api.roundRect(ctx, 229, 1352, 622, 370, 6);
      ctx.fill();
      // angka tepi film
      ctx.save();
      ctx.fillStyle = fr.edge;
      ctx.font = `700 18px ${UI}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const labels = [['5', 600], ['5A', 760], ['6', 1050], ['6A', 1210], ['7', 1500]];
      labels.forEach(([t, y]) => {
        rotated(ctx, S.x + 49, y, -90, () => ctx.fillText(t, 0, 0));
        rotated(ctx, S.x + S.w - 49, y, 90, () => ctx.fillText(t, 0, 0));
      });
      rotated(ctx, S.x + S.w - 49, 1650, 90, () => ctx.fillText('ALMSYH 400  ▷', 0, 0));
      ctx.restore();
      // kamera instan (rol film keluar dari bawahnya)
      api.art(ctx, 'rt-instacam', 540, 232, 600, 0);
    },
    photos(ctx, fr, api, slots) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,.08)';
      ctx.lineWidth = 2;
      slots.forEach((s) => ctx.strokeRect(s.x - 8, s.y - 8, s.w + 16, s.h + 16));
      ctx.restore();
    },
    over(ctx, fr, api) {
      art(ctx, api, 'rt-googly', 120, 120, 190, -10);
      art(ctx, api, 'rt-mushroom', 965, 110, 160, 8);
      art(ctx, api, 'rt-icecream', 990, 470, 120, 22);
      art(ctx, api, 'rt-cursor', 386, 292, 80, -12);
      art(ctx, api, 'rt-flower', 82, 680, 130, 10);
      art(ctx, api, 'rt-heart', 990, 880, 140, 12);
      art(ctx, api, 'rt-eightball', 992, 1300, 150, 0);
      art(ctx, api, 'rt-lollipop', 965, 1700, 110, -28);
      art(ctx, api, 'rt-apple', 140, 1810, 160, -6);
    },
  };

  Object.assign(window.Templates, { vinyl, loker, kliping, struk, desktop, filmstrip });
})();

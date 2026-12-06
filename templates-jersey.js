/* =========================================================
   Template kartu tema kaus klub bola (fan-made, kanvas 1080 x 1920)
     barca   Barça       — garis blaugrana + bordir emas
     madrid  Real Madrid — kaus putih + bordir emas/navy
   Kaus rajut bergaris + bordir benang: bingkai foto bordir, tulisan
   bordir, tambalan bulat untuk caption. Tanpa lambang resmi klub &
   tanpa logo sponsor/apparel.
   Field frame: stripes = [warna, lebar] garis kaus, thread = benang bordir
   [terang, tengah, gelap], label = benang tulisan (opsional, default thread),
   patch = tambalan caption, lights = sorot lampu stadion.
   ========================================================= */
(function () {
  'use strict';

  const { TAU, shadow, cached } = TemplateKit;
  const SPORT = '"Bebas Neue", Impact, "Arial Narrow", sans-serif';

  // Tekstur rajutan kaus (jahitan V kecil)
  function knitTile(api) {
    return cached('barca-knit', 12, 12, (c) => {
      const v = (x, y, rot, color) => {
        c.save();
        c.translate(x, y);
        c.rotate(rot);
        c.fillStyle = color;
        c.beginPath();
        c.ellipse(0, 0, 1.3, 2.7, 0, 0, TAU);
        c.fill();
        c.restore();
      };
      for (let y = 3; y < 12; y += 6) {
        for (let x = 0; x < 12; x += 6) {
          v(x + 1.7, y, -0.5, 'rgba(255,255,255,.13)');
          v(x + 4.3, y, 0.5, 'rgba(255,255,255,.09)');
          c.fillStyle = 'rgba(0,0,10,.2)';
          c.fillRect(x, y + 2.6, 6, 0.8);
        }
      }
    });
  }

  const threadGrad = (ctx, x0, y0, x1, y1, t) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, t[0]);
    g.addColorStop(0.5, t[1]);
    g.addColorStop(1, t[2]);
    return g;
  };

  /** Garis jahitan satin miring (dipakai di dalam clip) */
  function satin(ctx, x, y, w, h, color, step = 4) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = -h; i < w + h; i += step) {
      ctx.moveTo(x + i, y + h);
      ctx.lineTo(x + i + h * 0.55, y);
    }
    ctx.stroke();
  }

  const rrPath = (p, x, y, w, h, r) => {
    if (p.roundRect) p.roundRect(x, y, w, h, r);
    else p.rect(x, y, w, h);
  };

  /** Tulisan bordir (disimpan di cache supaya tidak dibuat ulang tiap render) */
  function embroideredText(ctx, api, text, x, y, size, t) {
    ctx.save();
    ctx.font = `400 ${size}px ${SPORT}`;
    const w = Math.ceil(ctx.measureText(text).width) + 24;
    ctx.restore();
    const h = Math.ceil(size * 1.25);
    const img = cached(`barca-emb|${text}|${size}|${t.join()}`, w, h, (c) => {
      c.font = `400 ${size}px ${SPORT}`;
      c.textBaseline = 'middle';
      c.fillStyle = threadGrad(c, 0, 0, 0, h, t);
      c.fillText(text, 12, h / 2 + size * 0.04);
      c.globalCompositeOperation = 'source-atop';
      satin(c, 0, 0, w, h, 'rgba(60,35,0,.38)', 3);
      c.strokeStyle = 'rgba(255,255,255,.25)';
      c.lineWidth = 1;
      c.beginPath();
      for (let i = -h; i < w + h; i += 6) { c.moveTo(i + 1.5, h); c.lineTo(i + 1.5 + h * 0.55, 0); }
      c.stroke();
    });
    ctx.save();
    shadow(ctx, api, 6, 3, 'rgba(0,0,0,.5)');
    ctx.drawImage(img, x, y - h / 2);
    ctx.restore();
  }

  /** Buat template kaus. opts.label = tulisan bordir kiri atas, opts.arts = [id, x, y, lebar, rot] hiasan */
  const jersey = (opts) => ({
    layout: { r: 6 },
    background(ctx, fr, api) {
      const { CARD } = api;
      let x = 0;
      let i = 0;
      while (x < CARD.w) {
        const [col, w] = fr.stripes[i % fr.stripes.length];
        ctx.fillStyle = col;
        ctx.fillRect(x, 0, w + 1, CARD.h);
        const g = ctx.createLinearGradient(x, 0, x + w, 0);
        g.addColorStop(0, 'rgba(255,255,255,.07)');
        g.addColorStop(0.5, 'rgba(255,255,255,0)');
        g.addColorStop(1, 'rgba(0,0,20,.12)');
        ctx.fillStyle = g;
        ctx.fillRect(x, 0, w + 1, CARD.h);
        x += w;
        i++;
      }
      // kaus putih (fr.light): tekstur & bayangan tepi lebih tipis supaya tetap terlihat putih
      ctx.save();
      ctx.globalAlpha = fr.light ? 0.4 : 1;
      ctx.fillStyle = ctx.createPattern(knitTile(api), 'repeat');
      ctx.fillRect(0, 0, CARD.w, CARD.h);
      ctx.restore();
      if (fr.lights) {
        // lampu stadion dari kedua sudut atas
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        [[0, -40, 0.5], [CARD.w, -40, -0.5]].forEach(([lx, ly, dir]) => {
          const g2 = ctx.createRadialGradient(lx, ly, 20, lx, ly, 1500);
          g2.addColorStop(0, 'rgba(255,248,214,.55)');
          g2.addColorStop(0.35, 'rgba(255,248,214,.12)');
          g2.addColorStop(1, 'rgba(255,248,214,0)');
          ctx.fillStyle = g2;
          ctx.beginPath();
          ctx.moveTo(lx, ly);
          ctx.lineTo(lx + dir * 1600, CARD.h);
          ctx.lineTo(lx + dir * 300, CARD.h);
          ctx.closePath();
          ctx.fill();
        });
        ctx.restore();
      }
      const v = ctx.createRadialGradient(CARD.w / 2, CARD.h * 0.45, 300, CARD.w / 2, CARD.h / 2, CARD.h * 0.75);
      v.addColorStop(0, 'rgba(0,0,0,0)');
      v.addColorStop(1, fr.light ? 'rgba(19,41,92,.12)' : 'rgba(0,0,15,.35)');
      ctx.fillStyle = v;
      ctx.fillRect(0, 0, CARD.w, CARD.h);
    },
    paper() {},
    photos(ctx, fr, api, slots) {
      const m = slots.length === 1 ? 18 : 13;
      slots.forEach((s) => {
        const ring = new Path2D();
        rrPath(ring, s.x - m, s.y - m, s.w + m * 2, s.h + m * 2, 10);
        ring.rect(s.x, s.y, s.w, s.h);
        ctx.save();
        shadow(ctx, api, 12, 5, 'rgba(0,0,15,.45)');
        ctx.fillStyle = threadGrad(ctx, s.x, s.y - m, s.x + s.w, s.y + s.h + m, fr.thread);
        ctx.fill(ring, 'evenodd');
        ctx.restore();
        ctx.save();
        ctx.clip(ring, 'evenodd');
        satin(ctx, s.x - m, s.y - m, s.w + m * 2, s.h + m * 2, 'rgba(40,25,0,.3)', 4);
        ctx.restore();
        ctx.save();
        ctx.setLineDash([8, 5]);
        ctx.strokeStyle = fr.thread[2];
        ctx.lineWidth = 1.6;
        ctx.strokeRect(s.x - m / 2, s.y - m / 2, s.w + m, s.h + m);
        ctx.restore();
      });
    },
    footer(ctx, fr, api) {
      // tambalan bordir bulat panjang tempat caption
      const x = 150, y = 1398, w = 780, h = 292;
      const p = new Path2D();
      rrPath(p, x, y, w, h, h / 2);
      ctx.save();
      shadow(ctx, api, 22, 9, 'rgba(0,0,15,.5)');
      ctx.fillStyle = threadGrad(ctx, x, y, x, y + h, fr.patch);
      ctx.fill(p);
      ctx.restore();
      ctx.save();
      ctx.clip(p);
      ctx.fillStyle = ctx.createPattern(knitTile(api), 'repeat');
      ctx.fillRect(x, y, w, h);
      satin(ctx, x, y, w, h, 'rgba(50,30,0,.14)', 5);
      ctx.restore();
      const inner = new Path2D();
      rrPath(inner, x + 16, y + 16, w - 32, h - 32, (h - 32) / 2);
      ctx.save();
      ctx.setLineDash([10, 7]);
      ctx.strokeStyle = fr.patch[2];
      ctx.lineWidth = 2.4;
      ctx.stroke(inner);
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = 'rgba(0,0,0,.25)';
      ctx.lineWidth = 3;
      ctx.stroke(p);
      ctx.restore();
    },
    over(ctx, fr, api) {
      embroideredText(ctx, api, opts.label, 46, 166, 96, fr.label || fr.thread);
      opts.arts.forEach(([id, x, y, w, rot]) => api.art(ctx, id, x, y, w, rot));
    },
  });

  window.Templates.barca = jersey({
    label: '★ BLAUGRANA',
    arts: [
      ['bc-badge', 908, 166, 220, 0],
      ['bc-heart', 76, 780, 108, -10],
      ['bc-pennant', 1010, 1150, 104, 8],
      ['bc-ball', 130, 1800, 170, -10],
      ['bc-scarf', 540, 1806, 360, 0],
      ['bc-trophy', 952, 1790, 170, 6],
    ],
  });

  window.Templates.madrid = jersey({
    label: '★ HALA MADRID',
    arts: [
      ['rm-badge', 908, 166, 220, 0],
      ['rm-crown', 78, 760, 112, -12],
      ['rm-pennant', 1010, 1150, 104, 8],
      ['rm-ball', 130, 1800, 170, -10],
      ['rm-scarf', 540, 1806, 360, 0],
      ['rm-trophy', 952, 1790, 170, 6],
    ],
  });
})();

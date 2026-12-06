/* =========================================================
   Filter foto
   - Preview live  : dipakai sebagai CSS filter di <video>
   - Hasil akhir   : diproses per piksel (rumus sama dengan CSS)
     supaya hasil unduhan = yang terlihat di layar, di semua browser.
   ========================================================= */
(function () {
  'use strict';

  const SWATCH = 'linear-gradient(135deg,#ffd23f 0%,#ff6b6b 45%,#5db8f5 100%)';

  const FILTERS = [
    { id: 'none', name: 'Natural', ops: [] },
    { id: 'digicam', name: 'Digicam', ops: [['brightness', 1.1], ['contrast', 1.15], ['saturate', 1.25], ['sepia', 0.1]] },
    { id: 'chrome', name: 'Galaksi', ops: [['saturate', 0.5], ['contrast', 1.2], ['brightness', 1.08], ['sepia', 0.25], ['hue-rotate', 185]] },
    { id: 'bubblegum', name: 'Permen', ops: [['sepia', 0.3], ['hue-rotate', 295], ['saturate', 1.5], ['brightness', 1.08], ['contrast', 0.95]] },
    { id: 'holo', name: 'Mainan', ops: [['contrast', 1.08], ['saturate', 1.8], ['hue-rotate', -18], ['brightness', 1.04]] },
    { id: 'dreamy', name: 'Senja', ops: [['brightness', 1.12], ['contrast', 0.86], ['saturate', 1.15], ['sepia', 0.18], ['hue-rotate', 320]] },
    { id: 'mono', name: 'Mono', ops: [['grayscale', 1], ['contrast', 1.35], ['brightness', 1.1]] },
    { id: 'vintage', name: 'Koboi', ops: [['sepia', 0.55], ['contrast', 1.1], ['saturate', 1.2], ['brightness', 0.98]] },
  ];

  const byId = (id) => FILTERS.find((f) => f.id === id) || FILTERS[0];

  function css(id) {
    const f = byId(id);
    if (!f.ops.length) return 'none';
    return f.ops.map(([op, v]) => (op === 'hue-rotate' ? `hue-rotate(${v}deg)` : `${op}(${v})`)).join(' ');
  }

  // Matriks warna sesuai spesifikasi CSS Filter Effects
  function matrix(op, v) {
    if (op === 'grayscale') {
      const a = 1 - Math.min(1, v);
      return [
        0.2126 + 0.7874 * a, 0.7152 - 0.7152 * a, 0.0722 - 0.0722 * a,
        0.2126 - 0.2126 * a, 0.7152 + 0.2848 * a, 0.0722 - 0.0722 * a,
        0.2126 - 0.2126 * a, 0.7152 - 0.7152 * a, 0.0722 + 0.9278 * a,
      ];
    }
    if (op === 'sepia') {
      const a = 1 - Math.min(1, v);
      return [
        0.393 + 0.607 * a, 0.769 - 0.769 * a, 0.189 - 0.189 * a,
        0.349 - 0.349 * a, 0.686 + 0.314 * a, 0.168 - 0.168 * a,
        0.272 - 0.272 * a, 0.534 - 0.534 * a, 0.131 + 0.869 * a,
      ];
    }
    if (op === 'saturate') {
      const s = v;
      return [
        0.213 + 0.787 * s, 0.715 - 0.715 * s, 0.072 - 0.072 * s,
        0.213 - 0.213 * s, 0.715 + 0.285 * s, 0.072 - 0.072 * s,
        0.213 - 0.213 * s, 0.715 - 0.715 * s, 0.072 + 0.928 * s,
      ];
    }
    // hue-rotate
    const r = (v * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
    return [
      0.213 + c * 0.787 - s * 0.213, 0.715 - c * 0.715 - s * 0.715, 0.072 - c * 0.072 + s * 0.928,
      0.213 - c * 0.213 + s * 0.143, 0.715 + c * 0.285 + s * 0.14, 0.072 - c * 0.072 - s * 0.283,
      0.213 - c * 0.213 - s * 0.787, 0.715 - c * 0.715 + s * 0.715, 0.072 + c * 0.928 + s * 0.072,
    ];
  }

  function compile(ops) {
    return ops.map(([op, v]) => {
      if (op === 'brightness') return { lin: true, mul: v, add: 0 };
      if (op === 'contrast') return { lin: true, mul: v, add: 127.5 * (1 - v) };
      return { lin: false, m: matrix(op, v) };
    });
  }

  function applyToImageData(img, id) {
    const f = byId(id);
    if (!f.ops.length) return img;
    const steps = compile(f.ops);
    const d = img.data;
    for (let i = 0; i < d.length; i += 4) {
      let r = d[i], g = d[i + 1], b = d[i + 2];
      for (let k = 0; k < steps.length; k++) {
        const st = steps[k];
        if (st.lin) {
          r = r * st.mul + st.add;
          g = g * st.mul + st.add;
          b = b * st.mul + st.add;
        } else {
          const m = st.m;
          const nr = m[0] * r + m[1] * g + m[2] * b;
          const ng = m[3] * r + m[4] * g + m[5] * b;
          const nb = m[6] * r + m[7] * g + m[8] * b;
          r = nr; g = ng; b = nb;
        }
        r = r < 0 ? 0 : r > 255 ? 255 : r;
        g = g < 0 ? 0 : g > 255 ? 255 : g;
        b = b < 0 ? 0 : b > 255 ? 255 : b;
      }
      d[i] = r; d[i + 1] = g; d[i + 2] = b;
    }
    return img;
  }

  function applyToCanvas(src, id) {
    const out = document.createElement('canvas');
    out.width = src.width;
    out.height = src.height;
    const ctx = out.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(src, 0, 0);
    if (byId(id).ops.length) {
      const img = ctx.getImageData(0, 0, out.width, out.height);
      ctx.putImageData(applyToImageData(img, id), 0, 0);
    }
    return out;
  }

  window.Filters = { list: FILTERS, byId, css, applyToCanvas, swatch: SWATCH };
})();

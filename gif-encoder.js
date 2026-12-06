/* =========================================================
   Encoder GIF mini (tanpa library)
   - Palet global 256 warna (median cut)
   - Dithering Floyd–Steinberg ringan
   - Kompresi LZW standar GIF89a + loop tak hingga
   ========================================================= */
(function () {
  'use strict';

  const ch = (k, c) => (c === 0 ? (k >> 10) & 31 : c === 1 ? (k >> 5) & 31 : k & 31);

  function buildPalette(frames, maxColors) {
    const hist = new Uint32Array(32768);
    for (const fr of frames) {
      const d = fr.data;
      for (let i = 0; i < d.length; i += 8) {
        hist[((d[i] >> 3) << 10) | ((d[i + 1] >> 3) << 5) | (d[i + 2] >> 3)]++;
      }
    }
    const keys = [];
    for (let k = 0; k < 32768; k++) if (hist[k]) keys.push(k);

    const makeBox = (arr) => {
      const min = [31, 31, 31], max = [0, 0, 0];
      let count = 0;
      for (const k of arr) {
        for (let c = 0; c < 3; c++) {
          const v = ch(k, c);
          if (v < min[c]) min[c] = v;
          if (v > max[c]) max[c] = v;
        }
        count += hist[k];
      }
      const ranges = [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
      let axis = 0;
      if (ranges[1] > ranges[axis]) axis = 1;
      if (ranges[2] > ranges[axis]) axis = 2;
      return { keys: arr, count, axis, range: ranges[axis] };
    };

    const boxes = [makeBox(keys)];
    while (boxes.length < maxColors) {
      let best = -1, bestScore = 0;
      for (let i = 0; i < boxes.length; i++) {
        const b = boxes[i];
        if (b.keys.length < 2 || b.range === 0) continue;
        const score = b.range * b.count;
        if (score > bestScore) { bestScore = score; best = i; }
      }
      if (best < 0) break;
      const b = boxes[best];
      const axis = b.axis;
      b.keys.sort((a, c) => ch(a, axis) - ch(c, axis));
      const half = b.count / 2;
      let acc = 0, cut = 1;
      for (let i = 0; i < b.keys.length; i++) {
        acc += hist[b.keys[i]];
        if (acc >= half) { cut = i + 1; break; }
      }
      cut = Math.min(Math.max(cut, 1), b.keys.length - 1);
      boxes.splice(best, 1, makeBox(b.keys.slice(0, cut)), makeBox(b.keys.slice(cut)));
    }

    const pal = new Uint8Array(256 * 3);
    boxes.forEach((b, i) => {
      let r = 0, g = 0, bl = 0;
      for (const k of b.keys) {
        const w = hist[k];
        r += (ch(k, 0) * 8 + 4) * w;
        g += (ch(k, 1) * 8 + 4) * w;
        bl += (ch(k, 2) * 8 + 4) * w;
      }
      const n = b.count || 1;
      pal[i * 3] = Math.round(r / n);
      pal[i * 3 + 1] = Math.round(g / n);
      pal[i * 3 + 2] = Math.round(bl / n);
    });
    return { pal, size: Math.max(1, boxes.length) };
  }

  function mapFrame(img, pal, size, cache) {
    const { data, width: w, height: h } = img;
    const out = new Uint8Array(w * h);
    const buf = new Float32Array(w * h * 3);
    for (let i = 0, j = 0; i < data.length; i += 4, j += 3) {
      buf[j] = data[i]; buf[j + 1] = data[i + 1]; buf[j + 2] = data[i + 2];
    }
    const nearest = (key) => {
      const hit = cache[key];
      if (hit >= 0) return hit;
      const r = ((key >> 10) & 31) * 8 + 4, g = ((key >> 5) & 31) * 8 + 4, b = (key & 31) * 8 + 4;
      let best = 0, bd = Infinity;
      for (let p = 0; p < size; p++) {
        const dr = r - pal[p * 3], dg = g - pal[p * 3 + 1], db = b - pal[p * 3 + 2];
        const d = dr * dr * 2 + dg * dg * 4 + db * db * 3;
        if (d < bd) { bd = d; best = p; }
      }
      cache[key] = best;
      return best;
    };
    const K = 0.75; // kekuatan dithering
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = y * w + x, j = i * 3;
        let r = buf[j], g = buf[j + 1], b = buf[j + 2];
        r = r < 0 ? 0 : r > 255 ? 255 : r;
        g = g < 0 ? 0 : g > 255 ? 255 : g;
        b = b < 0 ? 0 : b > 255 ? 255 : b;
        const idx = nearest(((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3));
        out[i] = idx;
        const er = (r - pal[idx * 3]) * K, eg = (g - pal[idx * 3 + 1]) * K, eb = (b - pal[idx * 3 + 2]) * K;
        if (x + 1 < w) {
          buf[j + 3] += er * 0.4375; buf[j + 4] += eg * 0.4375; buf[j + 5] += eb * 0.4375;
        }
        if (y + 1 < h) {
          const n = j + w * 3;
          if (x > 0) { buf[n - 3] += er * 0.1875; buf[n - 2] += eg * 0.1875; buf[n - 1] += eb * 0.1875; }
          buf[n] += er * 0.3125; buf[n + 1] += eg * 0.3125; buf[n + 2] += eb * 0.3125;
          if (x + 1 < w) { buf[n + 3] += er * 0.0625; buf[n + 4] += eg * 0.0625; buf[n + 5] += eb * 0.0625; }
        }
      }
    }
    return out;
  }

  function lzw(indices, minCode) {
    const clear = 1 << minCode, eoi = clear + 1;
    let size = minCode + 1, next = eoi + 1;
    const dict = new Map();
    const out = [];
    let acc = 0, bits = 0;
    const emit = (code) => {
      acc |= code << bits;
      bits += size;
      while (bits >= 8) { out.push(acc & 255); acc >>>= 8; bits -= 8; }
    };
    emit(clear);
    let prefix = indices[0];
    for (let i = 1; i < indices.length; i++) {
      const k = indices[i];
      const key = (prefix << 8) | k;
      const hit = dict.get(key);
      if (hit !== undefined) { prefix = hit; continue; }
      emit(prefix);
      if (next < 4096) {
        dict.set(key, next++);
        if (next > (1 << size) && size < 12) size++;
      } else {
        emit(clear);
        dict.clear();
        size = minCode + 1;
        next = eoi + 1;
      }
      prefix = k;
    }
    emit(prefix);
    emit(eoi);
    if (bits > 0) out.push(acc & 255);
    return Uint8Array.from(out);
  }

  class ByteWriter {
    constructor(size = 1 << 20) { this.buf = new Uint8Array(size); this.len = 0; }
    ensure(n) {
      if (this.len + n <= this.buf.length) return;
      let s = this.buf.length * 2;
      while (s < this.len + n) s *= 2;
      const nb = new Uint8Array(s);
      nb.set(this.buf.subarray(0, this.len));
      this.buf = nb;
    }
    byte(b) { this.ensure(1); this.buf[this.len++] = b & 255; }
    u16(v) { this.byte(v & 255); this.byte((v >> 8) & 255); }
    str(s) { for (let i = 0; i < s.length; i++) this.byte(s.charCodeAt(i)); }
    bytes(arr, start, end) {
      this.ensure(end - start);
      this.buf.set(arr.subarray(start, end), this.len);
      this.len += end - start;
    }
    blob(type) { return new Blob([this.buf.slice(0, this.len)], { type }); }
  }

  const tick = () => new Promise((r) => setTimeout(r, 0));

  /**
   * frames : ImageData[] (ukuran sama)
   * opts   : { order:number[], delay:centidetik, onProgress(p), shouldStop() }
   */
  async function encode(frames, opts = {}) {
    const order = opts.order || frames.map((_, i) => i);
    const delay = opts.delay ?? 40;
    const stop = () => (opts.shouldStop ? opts.shouldStop() : false);
    const { width: w, height: h } = frames[0];

    const { pal, size } = buildPalette(frames, 256);
    opts.onProgress && opts.onProgress(0.1);
    await tick();
    if (stop()) return null;

    const cache = new Int16Array(32768).fill(-1);
    const encoded = [];
    for (let i = 0; i < frames.length; i++) {
      encoded.push(lzw(mapFrame(frames[i], pal, size, cache), 8));
      opts.onProgress && opts.onProgress(0.1 + (0.88 * (i + 1)) / frames.length);
      await tick();
      if (stop()) return null;
    }

    const out = new ByteWriter();
    out.str('GIF89a');
    out.u16(w); out.u16(h);
    out.byte(0xf7); out.byte(0); out.byte(0);
    out.bytes(pal, 0, pal.length);
    // Loop tak hingga
    out.byte(0x21); out.byte(0xff); out.byte(11); out.str('NETSCAPE2.0');
    out.byte(3); out.byte(1); out.u16(0); out.byte(0);

    for (const fi of order) {
      out.byte(0x21); out.byte(0xf9); out.byte(4); out.byte(0x04); out.u16(delay); out.byte(0); out.byte(0);
      out.byte(0x2c); out.u16(0); out.u16(0); out.u16(w); out.u16(h); out.byte(0);
      out.byte(8);
      const data = encoded[fi];
      for (let i = 0; i < data.length; i += 255) {
        const n = Math.min(255, data.length - i);
        out.byte(n);
        out.bytes(data, i, i + n);
      }
      out.byte(0);
    }
    out.byte(0x3b);
    opts.onProgress && opts.onProgress(1);
    return out.blob('image/gif');
  }

  window.GifEncoder = { encode };
})();

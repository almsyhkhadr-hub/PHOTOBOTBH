/* =========================================================
   almsyhbooth — logika aplikasi (vanilla JS, tanpa build)
   Alur: Beranda → Booth (1-6 pose) → Studio (hias) → Simpan PNG/GIF
   ========================================================= */
(() => {
  'use strict';

  // ---------- Helper ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
  const pad2 = (n) => String(n).padStart(2, '0');
  const makeCanvas = (w, h) => {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  };

  // ---------- Layout kartu (unit desain 1080 x 1920 = format story 9:16) ----------
  // Foto (1-6, lihat arrange) ditempel di atas "kertas" di tengah template tema (lihat templates.js)
  const CARD = { w: 1080, h: 1920, gap: 22, slotW: 373, slotH: 520, captionW: 700 };
  CARD.paper = { x: 110, y: 250, w: 860, h: 1460 };
  CARD.gridX = CARD.paper.x + 46; // 156
  CARD.gridY = CARD.paper.y + 50; // 300
  CARD.gridW = CARD.slotW * 2 + CARD.gap; // 768
  CARD.gridH = CARD.slotH * 2 + CARD.gap; // 1062
  CARD.footerY = CARD.gridY + CARD.gridH; // 1362
  CARD.footerB = CARD.paper.y + CARD.paper.h; // 1710
  // Tata letak foto & caption. Template boleh menimpa lewat `layout` (lihat templates-retro.js).
  // Area foto = 2 x slot + gap (gridX, gridY, slotW, slotH, gapX, gapY). Foto (1-6, rasio pilihan)
  // disusun otomatis di dalam area itu oleh arrange(). rot = kemiringan tiap foto (derajat).
  const BASE_LAYOUT = {
    gridX: CARD.gridX, gridY: CARD.gridY, slotW: CARD.slotW, slotH: CARD.slotH, gapX: CARD.gap, gapY: CARD.gap,
    footerY: CARD.footerY, footerB: CARD.footerB, captionX: CARD.w / 2, captionW: CARD.captionW,
    r: 12, rot: null, shadow: true,
  };
  const layoutOf = (tpl) => (tpl && tpl.layout ? { ...BASE_LAYOUT, ...tpl.layout } : BASE_LAYOUT);
  const MAX_PHOTO_SIDE = 1600; // foto disimpan utuh (tidak dipotong) agar ukurannya bisa diganti kapan saja
  const TIMERS = [3, 5, 10];

  // Jumlah & ukuran (rasio) foto yang bisa dipilih
  const MAX_PHOTOS = 6;
  const COUNTS = [1, 2, 3, 4, 5, 6];
  const RATIOS = [
    { id: '9:16', w: 9, h: 16 },
    { id: '2:3', w: 2, h: 3 },
    { id: '5:7', w: 5, h: 7 },
    { id: '3:4', w: 3, h: 4 },
    { id: '4:5', w: 4, h: 5 },
    { id: '1:1', w: 1, h: 1 },
    { id: '4:3', w: 4, h: 3 },
    { id: '3:2', w: 3, h: 2 },
    { id: '16:9', w: 16, h: 9 },
  ];
  const DEFAULT_COUNT = 4;
  const DEFAULT_RATIO = '5:7';
  const LAYOUT_KEY = 'almsyhbooth.layout';
  const ratioOf = (id) => RATIOS.find((r) => r.id === id) || RATIOS.find((r) => r.id === DEFAULT_RATIO);
  const photoRatio = () => { const r = ratioOf(state.ratio); return r.w / r.h; };
  /** Urutan frame GIF boomerang: 0,1,..,n-1,n-2,..,1 */
  const gifOrder = (n) => [...Array(n).keys(), ...Array.from({ length: Math.max(0, n - 2) }, (_, i) => n - 2 - i)];

  // Tema aktif: frame, teks, stiker & hiasan ada di assets/js/themes.js
  const THEME_KEY = 'almsyhbooth.theme';
  const theme = () => Themes.byId(state.theme);
  const frames = () => theme().frames;

  const FONTS = [
    { id: 'toy', name: 'Mainan', family: '"Luckiest Guy", "Arial Black", sans-serif', weight: 400, base: 76 },
    { id: 'western', name: 'Koboi', family: '"Rye", Georgia, serif', weight: 400, base: 62 },
    { id: 'vt323', name: 'Pixel', family: '"VT323", ui-monospace, monospace', weight: 400, base: 100 },
    { id: 'comic', name: 'Komik', family: '"Bangers", "Arial Black", sans-serif', weight: 400, base: 96 },
    { id: 'pirate', name: 'Bajak', family: '"Pirata One", Georgia, serif', weight: 400, base: 92 },
    { id: 'marker', name: 'Spidol', family: '"Permanent Marker", "Comic Sans MS", cursive', weight: 400, base: 78 },
    { id: 'typewriter', name: 'Mesin Tik', family: '"Special Elite", "Courier New", monospace', weight: 400, base: 70 },
    { id: 'sport', name: 'Stadion', family: '"Bebas Neue", Impact, "Arial Narrow", sans-serif', weight: 400, base: 118 },
    { id: 'script', name: 'Sambung', family: '"Dancing Script", "Brush Script MT", cursive', weight: 700, base: 96 },
    { id: 'neon', name: 'Neon', family: '"Pacifico", "Brush Script MT", cursive', weight: 400, base: 82 },
  ];

  const frameById = (id) => frames().find((f) => f.id === id) || frames()[0];
  const fontById = (id) => FONTS.find((f) => f.id === id) || FONTS[0];
  const gradCss = (f) => `linear-gradient(135deg, ${f.stops.map(([o, c]) => `${c} ${Math.round(o * 100)}%`).join(', ')})`;

  // ---------- State ----------
  const state = {
    screen: 'home',
    theme: 'toy',
    photos: Array(MAX_PHOTOS).fill(null), // canvas mentah utuh (tanpa filter & tanpa potong)
    count: DEFAULT_COUNT, // jumlah foto yang dipakai (1-6)
    ratio: DEFAULT_RATIO, // ukuran tiap foto, lihat RATIOS
    filter: 'none',
    frame: 'sky',
    glitter: true, // hiasan awan & bintang
    caption: 'howdy, partner!',
    font: 'toy',
    dateStamp: true,
    stickers: [], // { uid, id, x, y, w, rot } — x,y,w relatif terhadap kartu
    cutout: true, // buang latar polos saat upload stiker sendiri
    selected: null,
    timer: 3,
    mirror: true,
    facing: 'user',
    sound: true,
    stream: null,
    camWanted: false,
    session: null,
    activeSlot: null,
    newSlot: null,
    saved: false,
    paid: false, // sesi ini sudah dibayar, berlaku sampai "Sesi baru"
    order: null, // transaksi QRIS dinamis yang sedang berjalan (mode midtrans)
  };

  // ---------- Pembayaran (pengaturan di assets/js/payment.js) ----------
  const PAY = window.Payment && Payment.config.aktif ? Payment : null;
  // Template kartu (window.Templates) tidak ada di folder public/: baru dikirim server (/api/studio)
  // setelah pembayaran/PIN dicek di server. Tanpa itu studio tidak bisa menggambar apa pun.
  const studioReady = () => !!window.Templates;
  const unlocked = () => studioReady() && (!PAY || state.paid);
  const themeThumb = (id = state.theme) => `assets/img/tema/${id}.webp`;

  /** Muat "mesin" studio dari server. cred = { order } | { pin } | {} (tanpa pembayaran) */
  async function loadStudio(cred) {
    if (studioReady()) return;
    const code = await window.Payment.bukaStudio(cred);
    const url = URL.createObjectURL(new Blob([code], { type: 'text/javascript' }));
    try {
      await new Promise((ok, fail) => {
        const s = document.createElement('script');
        s.src = url;
        s.onload = ok;
        s.onerror = () => fail(new Error('Template studio gagal dimuat'));
        document.head.append(s);
      });
    } finally {
      URL.revokeObjectURL(url);
    }
    if (!studioReady()) throw new Error('Template studio tidak lengkap');
  }

  // ---------- Elemen ----------
  const video = $('#video');
  const viewfinder = $('#viewfinder');
  const vfState = $('#vf-state');
  const countdownEl = $('#countdown');
  const cdNum = $('#cd-num');
  const cdLabel = $('#cd-label');
  const flashEl = $('#flash');
  const shutter = $('#btn-shutter');
  const fileInput = $('#file-input');
  const stickerInput = $('#sticker-input');
  const stage = $('#stage');
  const cardCanvas = $('#card-canvas');
  const layer = $('#sticker-layer');
  const toastEl = $('#toast');
  const gifDlg = $('#gif-dialog');

  const canShareFiles = (() => {
    try {
      return !!(navigator.canShare && navigator.canShare({ files: [new File(['x'], 'x.png', { type: 'image/png' })] }));
    } catch {
      return false;
    }
  })();

  // ---------- Toast ----------
  let toastTimer = 0;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-show'), 2800);
  }

  // ---------- Suara (Web Audio, tanpa file) ----------
  let audioCtx = null;
  let noiseBuf = null;
  function audio() {
    if (!state.sound) return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!audioCtx) audioCtx = new AC();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }
  function beep(freq = 660, dur = 0.16) {
    const a = audio();
    if (!a) return;
    const t = a.currentTime;
    const o = a.createOscillator();
    const g = a.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.18, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(a.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  function shutterSound() {
    const a = audio();
    if (!a) return;
    if (!noiseBuf) {
      noiseBuf = a.createBuffer(1, Math.floor(a.sampleRate * 0.25), a.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const play = (at, dur, freq, vol) => {
      const s = a.createBufferSource();
      s.buffer = noiseBuf;
      const f = a.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.value = freq;
      f.Q.value = 0.9;
      const g = a.createGain();
      const t = a.currentTime + at;
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      s.connect(f);
      f.connect(g);
      g.connect(a.destination);
      s.start(t);
      s.stop(t + dur + 0.02);
    };
    play(0, 0.06, 2600, 0.7);
    play(0.07, 0.11, 1400, 0.5);
  }

  // ---------- Navigasi layar ----------
  function showScreen(name) {
    if (state.screen === 'booth' && name !== 'booth') stopCamera();
    if (state.screen === 'pay' && name !== 'pay') stopLive();
    state.screen = name;
    $$('.screen').forEach((s) => s.classList.toggle('is-active', s.id === `screen-${name}`));
    updateStepper();
    window.scrollTo(0, 0);
    const heading = $(`#screen-${name} [tabindex="-1"]`);
    if (heading) heading.focus({ preventScroll: true });
  }

  function updateStepper() {
    const stepper = $('.stepper');
    stepper.hidden = state.screen === 'home';
    const cur = { booth: 1, pay: 2, studio: state.saved ? 4 : 3 }[state.screen] || 0;
    $$('li', stepper).forEach((li) => {
      const n = Number(li.dataset.step);
      li.classList.toggle('is-current', n === cur);
      li.classList.toggle('is-done', n < cur || (state.saved && n === 4));
      if (n === cur) li.setAttribute('aria-current', 'step');
      else li.removeAttribute('aria-current');
    });
  }

  function goBooth({ camera = state.camWanted } = {}) {
    showScreen('booth');
    renderSlots();
    updateBoothUI();
    if (camera) startCamera();
    else setVf('idle');
  }

  /** Hias & simpan hanya terbuka setelah sesi dibayar; kalau belum, ke layar bayar dulu. */
  function goStudio() {
    if (!allFilled()) return;
    if (!unlocked()) {
      if (PAY) goPay();
      else loadStudio({}).then(goStudio, (err) => toast(`Studio belum bisa dibuka: ${err.message}`));
      return;
    }
    selectSticker(null);
    showScreen('studio');
    renderStickers();
    queueRender();
  }

  // ---------- Kamera ----------
  let camToken = 0;

  function isLive() {
    return !!(state.stream && state.stream.active && video.videoWidth > 0);
  }

  function setVf(kind, title = '', msg = '') {
    vfState.hidden = kind === 'live';
    viewfinder.classList.toggle('is-live', kind === 'live');
    if (kind === 'idle') {
      vfState.innerHTML = `<div class="vf-box">
        <svg class="i i-xl"><use href="#i-camera"/></svg>
        <p class="vf-title">Kamera belum aktif</p>
        <p class="vf-msg">Kamera hanya dipakai selama kamu di halaman ini dan langsung mati saat kamu lanjut menghias.</p>
        <div class="vf-actions">
          <button class="btn btn-chrome" type="button" data-vf="start"><svg class="i"><use href="#i-camera"/></svg>Nyalakan Kamera</button>
          <button class="btn btn-ghost" type="button" data-vf="upload"><svg class="i"><use href="#i-image"/></svg>Pakai Galeri</button>
        </div></div>`;
    } else if (kind === 'loading') {
      vfState.innerHTML = `<div class="vf-box"><span class="spinner" aria-hidden="true"></span>
        <p class="vf-title">Menyalakan kamera…</p>
        <p class="vf-msg">Kalau browser bertanya, pilih <b>Izinkan</b> ya, partner ★</p></div>`;
    } else if (kind === 'error') {
      vfState.innerHTML = `<div class="vf-box">
        <svg class="i i-xl"><use href="#i-camera"/></svg>
        <p class="vf-title">${title}</p>
        <p class="vf-msg">${msg}</p>
        <div class="vf-actions">
          <button class="btn btn-chrome" type="button" data-vf="start"><svg class="i"><use href="#i-retake"/></svg>Coba Lagi</button>
          <button class="btn btn-ghost" type="button" data-vf="upload"><svg class="i"><use href="#i-image"/></svg>Pakai Galeri</button>
        </div></div>`;
    } else {
      vfState.innerHTML = '';
    }
    updateBoothUI();
  }

  function waitForVideo() {
    return new Promise((res) => {
      if (video.videoWidth) return res();
      const done = () => {
        video.removeEventListener('loadedmetadata', done);
        res();
      };
      video.addEventListener('loadedmetadata', done);
      setTimeout(done, 4000);
    });
  }

  async function startCamera() {
    state.camWanted = true;
    stopCamera(false);
    const token = camToken;
    if (!window.isSecureContext) {
      setVf('error', 'Kamera butuh HTTPS', 'Buka web ini lewat <b>https://</b> atau <b>localhost</b> agar browser mengizinkan kamera. Sementara itu, kamu bisa pakai foto dari galeri.');
      return false;
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setVf('error', 'Browser belum mendukung kamera', 'Coba pakai Chrome, Safari, atau Firefox versi terbaru. Atau pakai foto dari galeri dulu.');
      return false;
    }
    setVf('loading');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: state.facing, width: { ideal: 1920 }, height: { ideal: 1080 } },
      });
      if (token !== camToken || state.screen !== 'booth') {
        stream.getTracks().forEach((t) => t.stop());
        return false;
      }
      state.stream = stream;
      stream.getVideoTracks().forEach((t) => {
        t.addEventListener('ended', () => {
          if (state.stream === stream) {
            state.stream = null;
            setVf('error', 'Kamera terputus', 'Sambungkan lagi kameranya, lalu ketuk Coba Lagi.');
          }
        });
      });
      video.srcObject = stream;
      try { await video.play(); } catch { /* autoplay diblokir: video tetap jalan setelah interaksi */ }
      await waitForVideo();
      if (token !== camToken) return false;
      setVf('live');
      detectCameras();
      return true;
    } catch (err) {
      if (token !== camToken) return false;
      const name = err && err.name;
      const copy = {
        NotAllowedError: ['Izin kamera ditolak', 'Klik ikon gembok / kamera di address bar, pilih <b>Izinkan</b>, lalu ketuk Coba Lagi.'],
        SecurityError: ['Izin kamera ditolak', 'Browser memblokir kamera di halaman ini. Coba buka lewat HTTPS.'],
        NotFoundError: ['Kamera tidak ditemukan', 'Pastikan kamera tersambung, atau pakai foto dari galeri.'],
        OverconstrainedError: ['Kamera tidak ditemukan', 'Kamera yang diminta tidak tersedia. Coba ganti kamera.'],
        NotReadableError: ['Kamera sedang dipakai', 'Tutup aplikasi lain yang memakai kamera (Zoom, Meet, dll), lalu coba lagi.'],
      }[name] || ['Kamera gagal dinyalakan', 'Coba muat ulang halaman, atau pakai foto dari galeri.'];
      setVf('error', copy[0], copy[1]);
      return false;
    }
  }

  function stopCamera(resetUi = true) {
    camToken++;
    if (state.session) state.session.cancelled = true;
    if (state.stream) {
      state.stream.getTracks().forEach((t) => t.stop());
      state.stream = null;
    }
    video.srcObject = null;
    if (resetUi) setVf('idle');
  }

  async function detectCameras() {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const cams = devices.filter((d) => d.kind === 'videoinput');
      $('#btn-switch').hidden = cams.length < 2;
    } catch {
      $('#btn-switch').hidden = true;
    }
  }

  function applyMirror() {
    video.classList.toggle('is-mirrored', state.mirror);
    $('#btn-mirror').setAttribute('aria-pressed', String(state.mirror));
  }

  // ---------- Foto ----------
  function coverCrop(sw, sh, ratio) {
    if (sw / sh > ratio) {
      const w = sh * ratio;
      return { x: (sw - w) / 2, y: 0, w, h: sh };
    }
    const h = sw / ratio;
    return { x: 0, y: (sh - h) / 2, w: sw, h };
  }

  /** Simpan bingkai utuh (sisi terpanjang maks. MAX_PHOTO_SIDE). Potongan sesuai ukuran foto dibuat saat menggambar. */
  function fullFrame(src, sw, sh, mirror = false) {
    const scale = Math.min(1, MAX_PHOTO_SIDE / Math.max(sw, sh));
    const c = makeCanvas(sw * scale, sh * scale);
    const ctx = c.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    if (mirror) {
      ctx.translate(c.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(src, 0, 0, sw, sh, 0, 0, c.width, c.height);
    return c;
  }

  function capture(idx) {
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    if (!vw || !vh) return false;
    const c = fullFrame(video, vw, vh, state.mirror);
    flashEl.classList.remove('go');
    void flashEl.offsetWidth;
    flashEl.classList.add('go');
    shutterSound();
    setPhoto(idx, c);
    return true;
  }

  function loadImage(src) {
    return new Promise((res, rej) => {
      const img = new Image();
      img.onload = () => res(img);
      img.onerror = rej;
      img.src = src;
    });
  }

  async function fileToCanvas(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await loadImage(url);
      return fullFrame(img, img.naturalWidth, img.naturalHeight);
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  // ---------- Stiker dari gambar sendiri ----------
  const MAX_STICKER = 640;

  /** Buang latar polos (putih / satu warna) yang menyambung ke tepi gambar. */
  function removeFlatBackground(c) {
    const { width: w, height: h } = c;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;

    // Warna latar = warna tepi yang paling sering muncul (dikuantisasi)
    const counts = new Map();
    let best = null;
    let bestN = 0;
    const sample = (x, y) => {
      const i = (y * w + x) * 4;
      if (d[i + 3] < 16) return;
      const k = ((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4);
      const n = (counts.get(k) || 0) + 1;
      counts.set(k, n);
      if (n > bestN) { bestN = n; best = i; }
    };
    for (let x = 0; x < w; x++) { sample(x, 0); sample(x, h - 1); }
    for (let y = 0; y < h; y++) { sample(0, y); sample(w - 1, y); }
    if (best == null || bestN < 2 * (w + h) * 0.35) return false; // tepi tidak polos -> biarkan
    const ref = [d[best], d[best + 1], d[best + 2]];

    const TOL = 38;
    const isBg = (p) => {
      const i = p * 4;
      return d[i + 3] < 16 || (Math.abs(d[i] - ref[0]) <= TOL && Math.abs(d[i + 1] - ref[1]) <= TOL && Math.abs(d[i + 2] - ref[2]) <= TOL);
    };
    const seen = new Uint8Array(w * h);
    const stack = [];
    const push = (p) => { if (!seen[p] && isBg(p)) { seen[p] = 1; stack.push(p); } };
    for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); }
    for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
    while (stack.length) {
      const p = stack.pop();
      d[p * 4 + 3] = 0;
      const x = p % w;
      if (x > 0) push(p - 1);
      if (x < w - 1) push(p + 1);
      if (p >= w) push(p - w);
      if (p < w * (h - 1)) push(p + w);
    }
    // Haluskan tepi: piksel yang menempel ke latar dibuat agak transparan
    for (let p = 0; p < w * h; p++) {
      if (seen[p] || d[p * 4 + 3] === 0) continue;
      const x = p % w;
      if ((x > 0 && seen[p - 1]) || (x < w - 1 && seen[p + 1]) || (p >= w && seen[p - w]) || (p < w * (h - 1) && seen[p + w])) {
        d[p * 4 + 3] = Math.min(d[p * 4 + 3], 170);
      }
    }
    ctx.putImageData(img, 0, 0);
    return true;
  }

  /** Potong area transparan di sekeliling gambar. null kalau gambar kosong. */
  function trimTransparent(c) {
    const { width: w, height: h } = c;
    const d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] > 8) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < 0) return null;
    const pad = 4;
    x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad);
    x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
    const out = makeCanvas(x1 - x0 + 1, y1 - y0 + 1);
    out.getContext('2d').drawImage(c, x0, y0, out.width, out.height, 0, 0, out.width, out.height);
    return out;
  }

  async function fileToSticker(file, cutout) {
    const url = URL.createObjectURL(file);
    try {
      const img = await loadImage(url);
      const scale = Math.min(1, MAX_STICKER / Math.max(img.naturalWidth, img.naturalHeight));
      const c = makeCanvas(img.naturalWidth * scale, img.naturalHeight * scale);
      const ctx = c.getContext('2d', { willReadFrequently: true });
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, c.width, c.height);
      if (cutout) removeFlatBackground(c);
      const out = trimTransparent(c) || c;
      return { url: out.toDataURL('image/png'), ratio: out.height / out.width };
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  const filtered = new Map();
  function getFiltered(idx) {
    const src = state.photos[idx];
    if (!src) return null;
    const hit = filtered.get(idx);
    if (hit && hit.src === src && hit.filter === state.filter) return hit.canvas;
    const canvas = Filters.applyToCanvas(src, state.filter);
    filtered.set(idx, { src, filter: state.filter, canvas });
    return canvas;
  }

  // Hanya foto 1..count yang dipakai; foto di luar itu tetap disimpan kalau jumlahnya dinaikkan lagi
  const activePhotos = () => state.photos.slice(0, state.count);
  const countFilled = () => activePhotos().filter(Boolean).length;
  const allFilled = () => countFilled() === state.count;
  const emptyIndices = () => activePhotos().map((p, i) => (p ? -1 : i)).filter((i) => i >= 0);

  function setPhoto(idx, canvas) {
    state.photos[idx] = canvas;
    filtered.delete(idx);
    state.newSlot = canvas ? idx : null;
    state.saved = false;
    renderSlots();
    renderSheet();
    updateBoothUI();
  }

  // ---------- Sesi foto ----------
  async function sleep(ms, session) {
    const end = performance.now() + ms;
    while (performance.now() < end) {
      if (session.cancelled) return false;
      await wait(Math.min(80, end - performance.now()));
    }
    return !session.cancelled;
  }

  async function countdown(seconds, session, label) {
    cdLabel.textContent = label;
    countdownEl.hidden = false;
    for (let s = seconds; s > 0; s--) {
      cdNum.textContent = String(s);
      cdNum.classList.remove('pop');
      void cdNum.offsetWidth;
      cdNum.classList.add('pop');
      beep(s === 1 ? 880 : 620);
      if (!(await sleep(1000, session))) {
        countdownEl.hidden = true;
        return false;
      }
    }
    countdownEl.hidden = true;
    return true;
  }

  async function runSession(indices) {
    if (state.session || !indices.length) return;
    if (!isLive()) {
      toast('Nyalakan kamera dulu ya ★');
      return;
    }
    const session = { cancelled: false, current: indices[0] };
    state.session = session;
    state.activeSlot = null;
    renderSheet();
    updateBoothUI();
    for (let n = 0; n < indices.length; n++) {
      const idx = indices[n];
      session.current = idx;
      updateSlotClasses();
      updateBoothUI();
      const ok = await countdown(state.timer, session, indices.length > 1 ? `Pose ${n + 1} dari ${indices.length}` : `Pose ${idx + 1}`);
      if (!ok || !isLive()) break;
      capture(idx);
      if (n < indices.length - 1 && !(await sleep(1100, session))) break;
    }
    const wasCancelled = session.cancelled;
    state.session = null;
    countdownEl.hidden = true;
    updateSlotClasses();
    updateBoothUI();
    if (allFilled() && !wasCancelled) toast(`Yay, ${state.count} pose lengkap! Lanjut ${unlocked() ? 'hias' : 'bayar'} ★`);
  }

  // ---------- UI Booth ----------
  function renderFilterChips(container) {
    container.innerHTML = Filters.list
      .map((f) => `<button type="button" class="chip" data-filter="${f.id}" aria-pressed="${f.id === state.filter}">
          <span class="chip-sw" style="background:${Filters.swatch};filter:${Filters.css(f.id)}"></span>${f.name}</button>`)
      .join('');
  }

  function setFilter(id) {
    state.filter = id;
    $$('.chip[data-filter]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === id)));
    const css = Filters.css(id);
    video.style.filter = css === 'none' ? '' : css;
    $$('#slots canvas').forEach((c) => (c.style.filter = css === 'none' ? '' : css));
    $('#hud-filter').textContent = Filters.byId(id).name;
    state.saved = false;
    if (state.screen === 'studio') queueRender();
  }

  function renderSlots() {
    const wrap = $('#slots');
    const focusedIdx = document.activeElement && document.activeElement.closest('.slot')
      ? Number(document.activeElement.closest('.slot').dataset.i) : null;
    const css = Filters.css(state.filter);
    const r = photoRatio();
    wrap.dataset.n = String(state.count);
    wrap.replaceChildren(...activePhotos().map((p, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'slot';
      b.dataset.i = String(i);
      b.setAttribute('aria-controls', 'slot-sheet');
      if (p) {
        b.classList.add('is-filled');
        const t = makeCanvas(r >= 1 ? 260 : 260 * r, r >= 1 ? 260 / r : 260);
        const cr = coverCrop(p.width, p.height, r);
        t.getContext('2d').drawImage(p, cr.x, cr.y, cr.w, cr.h, 0, 0, t.width, t.height);
        if (css !== 'none') t.style.filter = css;
        b.append(t);
      } else {
        b.insertAdjacentHTML('beforeend', '<span class="slot-empty"><svg class="i"><use href="#i-camera"/></svg></span>');
      }
      if (state.newSlot === i) b.classList.add('is-new');
      b.insertAdjacentHTML('beforeend', `<span class="slot-num">${i + 1}</span>`);
      return b;
    }));
    state.newSlot = null;
    updateSlotClasses();
    if (focusedIdx != null) $(`.slot[data-i="${focusedIdx}"]`).focus({ preventScroll: true });
  }

  function updateSlotClasses() {
    $$('#slots .slot').forEach((b) => {
      const i = Number(b.dataset.i);
      const target = state.session ? state.session.current === i : false;
      b.classList.toggle('is-target', target);
      b.classList.toggle('is-active', state.activeSlot === i);
      b.setAttribute('aria-expanded', String(state.activeSlot === i));
      b.setAttribute('aria-label', `Pose ${i + 1}: ${state.photos[i] ? 'sudah terisi' : 'kosong'}. Buka opsi`);
    });
  }

  function renderSheet() {
    const sheet = $('#slot-sheet');
    const i = state.activeSlot;
    if (i == null || state.session) {
      sheet.hidden = true;
      return;
    }
    const filled = !!state.photos[i];
    sheet.hidden = false;
    $('#sheet-title').textContent = `Pose ${i + 1}${filled ? '' : ' · masih kosong'}`;
    $('[data-act="shoot"] span', sheet).textContent = filled ? 'Ulang' : 'Jepret';
    $('[data-act="upload"] span', sheet).textContent = filled ? 'Ganti' : 'Galeri';
    $('[data-act="delete"]', sheet).hidden = !filled;
  }

  function updateBoothUI() {
    const filled = countFilled();
    const total = state.count;
    const running = !!state.session;
    const live = isLive();
    $('#shot-count').textContent = `${filled}/${total}`;

    let label;
    let aria;
    if (running) { label = 'Stop'; aria = 'Hentikan sesi foto'; }
    else if (!live) { label = 'Nyalakan'; aria = 'Nyalakan kamera'; }
    else if (filled === total) { label = 'Lengkap ✓'; aria = 'Semua pose sudah terisi'; }
    else if (filled === 0) { label = 'Mulai'; aria = `Mulai sesi ${total} pose`; }
    else { label = `Lanjut · ${total - filled}`; aria = `Jepret ${total - filled} pose yang tersisa`; }
    $('#shutter-label').textContent = label;
    shutter.setAttribute('aria-label', aria);
    shutter.disabled = !running && live && filled === total;
    shutter.classList.toggle('is-running', running);
    shutter.classList.toggle('is-off', !live && !running);
    shutter.classList.toggle('is-ready', live && !running && filled < total);

    const toStudio = $('#btn-to-studio');
    toStudio.disabled = filled < total || running;
    toStudio.classList.toggle('is-ready', filled === total && !running);
    $('#to-studio-lbl').textContent = unlocked() ? 'Lanjut Hias' : 'Lanjut Bayar';

    const pose = running ? state.session.current + 1 : Math.min(filled + 1, total);
    $('#hud-count').textContent = `POSE ${pose}/${total}`;
    $$('#layout-booth button').forEach((b) => (b.disabled = running));
    $('#btn-upload').disabled = running;
    $('#btn-clear').disabled = running || filled === 0;
    $('#btn-switch').disabled = running;
    $('#btn-mirror').disabled = running;

    $('#slots-hint').textContent = running
      ? 'Sesi berjalan, tetap di dalam frame ya ★'
      : filled === total
        ? 'Mantap, semua pose terisi! Ketuk foto kalau mau ulang.'
        : 'Ketuk slot untuk jepret satu per satu atau pilih dari galeri.';
  }

  // ---------- Upload ----------
  let uploadTarget = null;
  function openUpload(target = null) {
    uploadTarget = target;
    fileInput.value = '';
    fileInput.click();
  }

  fileInput.addEventListener('change', async () => {
    const files = [...fileInput.files].filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;
    if (state.screen !== 'booth') goBooth({ camera: false });
    const targets = uploadTarget != null ? [uploadTarget] : emptyIndices();
    if (!targets.length) {
      toast('Semua slot sudah terisi. Ketuk foto untuk menggantinya.');
      return;
    }
    let failed = 0;
    for (let n = 0; n < Math.min(files.length, targets.length); n++) {
      try {
        setPhoto(targets[n], await fileToCanvas(files[n]));
      } catch {
        failed++;
      }
    }
    state.activeSlot = null;
    renderSheet();
    updateSlotClasses();
    if (failed) toast(`${failed} foto gagal dibaca. Coba format JPG/PNG ya.`);
    else if (files.length > targets.length) toast(`${files.length - targets.length} foto dilewati karena slot sudah penuh`);
    else if (allFilled()) toast(`${state.count} pose lengkap! Lanjut ${unlocked() ? 'hias' : 'bayar'} ★`);
  });

  // ---------- Render kartu (canvas) ----------
  let drawScale = 1;

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, w, h, r);
      return;
    }
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function stampText() {
    const d = new Date();
    return `'${String(d.getFullYear()).slice(2)} ${pad2(d.getMonth() + 1)} ${pad2(d.getDate())}`;
  }
  function dateLong() {
    const d = new Date();
    return `${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}.${d.getFullYear()}`;
  }

  function drawDateStamp(ctx, x, y, size) {
    ctx.save();
    ctx.font = `400 ${size}px "VT323", ui-monospace, monospace`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'alphabetic';
    ctx.shadowColor = 'rgba(255,90,0,.95)';
    ctx.shadowBlur = 10 * drawScale;
    ctx.fillStyle = '#ffb547';
    ctx.fillText(stampText(), x, y);
    ctx.restore();
  }

  function drawPhoto(ctx, idx, x, y, w, h, fr, r, override, withShadow = true) {
    const img = override || getFiltered(idx);
    ctx.save();
    if (withShadow) {
      ctx.shadowColor = 'rgba(20,10,50,.3)';
      ctx.shadowBlur = 24 * drawScale;
      ctx.shadowOffsetY = 8 * drawScale;
    }
    roundRect(ctx, x, y, w, h, r);
    ctx.fillStyle = '#1d1640';
    ctx.fill();
    ctx.restore();

    ctx.save();
    roundRect(ctx, x, y, w, h, r);
    ctx.clip();
    if (img) {
      const c = coverCrop(img.width, img.height, w / h);
      ctx.drawImage(img, c.x, c.y, c.w, c.h, x, y, w, h);
      if (state.dateStamp) drawDateStamp(ctx, x + w - 22, y + h - 20, Math.round(h * 0.075));
    } else {
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      ctx.font = `400 ${Math.round(h * 0.2)}px "Luckiest Guy", "Arial Black", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(idx + 1), x + w / 2, y + h / 2);
    }
    ctx.restore();

    ctx.save();
    roundRect(ctx, x, y, w, h, r);
    ctx.lineWidth = 6;
    ctx.strokeStyle = fr.border;
    ctx.stroke();
    ctx.restore();
  }

  function drawFooter(ctx, fr, L = BASE_LAYOUT) {
    const top = L.footerY;
    const h = L.footerB - top;
    const cx = L.captionX;
    const caption = state.caption.trim();
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (caption) {
      const f = fontById(state.font);
      let size = f.base;
      const setFont = () => { ctx.font = `${f.weight} ${size}px ${f.family}`; };
      setFont();
      while (ctx.measureText(caption).width > L.captionW && size > 26) {
        size -= 2;
        setFont();
      }
      const y = top + h * 0.42;
      ctx.lineJoin = 'round';
      ctx.shadowColor = fr.shadow;
      ctx.shadowOffsetY = 6 * drawScale;
      ctx.lineWidth = Math.max(6, size * 0.16);
      ctx.strokeStyle = fr.outline;
      ctx.strokeText(caption, cx, y);
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = fr.ink;
      ctx.fillText(caption, cx, y);
    }
    ctx.shadowColor = 'transparent';
    ctx.shadowOffsetY = 0;
    ctx.font = '800 22px "Nunito", system-ui, sans-serif';
    ctx.fillStyle = fr.sub;
    ctx.fillText(`★  ALMSYHBOOTH  ·  ${dateLong()}  ★`, cx, caption ? top + h * 0.8 : top + h * 0.5);
    ctx.restore();
  }

  function drawStickers(ctx) {
    for (const s of state.stickers) {
      const def = Stickers.byId(s.id);
      const img = Stickers.image(s.id);
      if (!def || !img.complete || !img.naturalWidth) continue;
      const w = s.w * CARD.w;
      const h = w * def.ratio;
      ctx.save();
      ctx.translate(s.x * CARD.w, s.y * CARD.h);
      ctx.rotate((s.rot * Math.PI) / 180);
      ctx.shadowColor = 'rgba(20,10,50,.3)';
      ctx.shadowBlur = 10 * drawScale;
      ctx.shadowOffsetY = 5 * drawScale;
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
      ctx.restore();
    }
  }

  // ---------- Template tema (assets/js/templates.js) ----------
  let artMissing = false;
  let assetsReady = false;

  /** Gambar stiker (karakter orisinal) di tengah (cx, cy) dengan lebar w */
  function drawArt(ctx, id, cx, cy, w, rot = 0) {
    const def = Stickers.byId(id);
    const img = Stickers.image(id);
    if (!def || !img.complete || !img.naturalWidth) {
      artMissing = true;
      return;
    }
    const h = w * def.ratio;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((rot * Math.PI) / 180);
    ctx.shadowColor = 'rgba(20,10,40,.3)';
    ctx.shadowBlur = 10 * drawScale;
    ctx.shadowOffsetY = 5 * drawScale;
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
  }

  const TPL = { CARD, rng, roundRect, art: drawArt, scale: () => drawScale };
  const baseCache = new Map();

  /** Lapisan bawah (latar, karakter di balik kertas, kertas) disimpan per tema/frame */
  function baseLayer(tpl, fr, deco) {
    const key = `${state.theme}|${fr.id}|${deco ? 1 : 0}`;
    if (baseCache.has(key)) return baseCache.get(key);
    const c = makeCanvas(CARD.w, CARD.h);
    const ctx = c.getContext('2d');
    const prevScale = drawScale;
    drawScale = 1;
    artMissing = false;
    tpl.background(ctx, fr, TPL);
    if (deco && tpl.behind) tpl.behind(ctx, fr, TPL);
    tpl.paper(ctx, fr, TPL);
    if (deco && tpl.under) tpl.under(ctx, fr, TPL);
    drawScale = prevScale;
    if (assetsReady && !artMissing) {
      baseCache.set(key, c);
      if (baseCache.size > 4) baseCache.delete(baseCache.keys().next().value);
    }
    return c;
  }

  /** Susun n foto berasio `ratio` (lebar / tinggi) sebesar mungkin di area foto template.
      Dicoba semua jumlah kolom; baris terakhir yang tidak penuh diletakkan di tengah. */
  function arrange(L, n, ratio) {
    const A = { x: L.gridX, y: L.gridY, w: L.slotW * 2 + L.gapX, h: L.slotH * 2 + L.gapY };
    let best = null;
    for (let cols = 1; cols <= n; cols++) {
      const rows = Math.ceil(n / cols);
      if ((rows - 1) * cols >= n) continue; // jangan sampai ada baris kosong
      const w = Math.min((A.w - (cols - 1) * L.gapX) / cols, ((A.h - (rows - 1) * L.gapY) / rows) * ratio);
      if (w > 0 && (!best || w > best.w + 0.5)) best = { cols, rows, w };
    }
    const { cols, rows } = best;
    const w = Math.floor(best.w);
    const h = Math.floor(best.w / ratio);
    const y0 = A.y + (A.h - (rows * h + (rows - 1) * L.gapY)) / 2;
    return Array.from({ length: n }, (_, i) => {
      const row = Math.floor(i / cols);
      const inRow = row === rows - 1 ? n - row * cols : cols;
      const x0 = A.x + (A.w - (inRow * w + (inRow - 1) * L.gapX)) / 2;
      return { x: Math.round(x0 + (i % cols) * (w + L.gapX)), y: Math.round(y0 + row * (h + L.gapY)), w, h };
    });
  }

  /** Gambar kartu penuh. opts.single = indeks foto (mode GIF), opts.stickers = sertakan stiker,
      opts.photos = foto pengganti (kartu contoh di beranda) */
  function drawCard(ctx, W, H, opts = {}) {
    if (!studioReady()) return; // template belum dikirim server (sesi belum dibayar)
    const fr = frameById(state.frame);
    const tpl = window.Templates[state.theme] || window.Templates.toy;
    const single = opts.single != null;
    const deco = state.glitter;
    drawScale = W / CARD.w;
    ctx.save();
    ctx.setTransform(W / CARD.w, 0, 0, H / CARD.h, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(baseLayer(tpl, fr, deco), 0, 0, CARD.w, CARD.h);

    const L = layoutOf(tpl);
    const slots = arrange(L, single ? 1 : state.count, photoRatio()).map((p, i) => ({
      ...p,
      r: single ? L.r + 4 : L.r,
      rot: single || !L.rot ? 0 : L.rot[i % L.rot.length] || 0,
      idx: single ? opts.single : i,
    }));
    slots.forEach((sl) => {
      ctx.save();
      if (sl.rot) {
        ctx.translate(sl.x + sl.w / 2, sl.y + sl.h / 2);
        ctx.rotate((sl.rot * Math.PI) / 180);
        ctx.translate(-(sl.x + sl.w / 2), -(sl.y + sl.h / 2));
      }
      drawPhoto(ctx, sl.idx, sl.x, sl.y, sl.w, sl.h, fr, sl.r, opts.photos && opts.photos[sl.idx], L.shadow);
      ctx.restore();
    });
    if (tpl.photos) tpl.photos(ctx, fr, TPL, slots, deco);
    if (tpl.footer) tpl.footer(ctx, fr, TPL, single);
    drawFooter(ctx, fr, L);
    if (deco && tpl.over) tpl.over(ctx, fr, TPL, single);
    if (opts.stickers) drawStickers(ctx);
    ctx.restore();
  }

  let renderQueued = false;
  function queueRender() {
    if (renderQueued) return;
    renderQueued = true;
    requestAnimationFrame(() => {
      renderQueued = false;
      if (state.screen === 'studio') drawCard(cardCanvas.getContext('2d'), CARD.w, CARD.h);
    });
  }

  let assetsPromise = null;
  function ensureAssets() {
    if (!assetsPromise) {
      const fonts = document.fonts
        ? ['40px "Luckiest Guy"', '40px "Rye"', '40px "VT323"', '40px "Bangers"', '40px "Pirata One"', '40px "Permanent Marker"', '40px "Special Elite"', '40px "Bebas Neue"', '700 40px "Dancing Script"', '40px "Pacifico"', '800 20px "Nunito"'].map((f) => document.fonts.load(f).catch(() => {}))
        : [];
      const stickers = Stickers.list.map((s) => {
        const img = Stickers.image(s.id);
        return img.decode ? img.decode().catch(() => {}) : Promise.resolve();
      });
      assetsPromise = Promise.all([...fonts, ...stickers]).then(() => {
        assetsReady = true;
        baseCache.clear();
      });
    }
    return assetsPromise;
  }

  // ---------- Stiker (layer DOM untuk interaksi) ----------
  let uidSeq = 0;
  const getSticker = (uid) => state.stickers.find((s) => s.uid === uid);

  function positionSticker(el, s) {
    el.style.left = `${s.x * 100}%`;
    el.style.top = `${s.y * 100}%`;
    el.style.width = `${s.w * 100}%`;
    el.style.setProperty('--rot', `${s.rot}deg`);
  }

  function stickerEl(s) {
    const def = Stickers.byId(s.id);
    const el = document.createElement('div');
    el.className = 'sticker';
    el.dataset.uid = String(s.uid);
    el.tabIndex = 0;
    el.setAttribute('role', 'button');
    el.setAttribute('aria-label', `Stiker ${def.name}. Panah untuk geser, plus atau minus untuk ukuran, kurung siku untuk putar, Delete untuk hapus.`);
    el.innerHTML = `<img src="${def.url}" alt="" draggable="false">
      <span class="st-del" aria-hidden="true">×</span>
      <span class="st-handle" aria-hidden="true"><svg class="i"><use href="#i-retake"/></svg></span>`;
    positionSticker(el, s);
    return el;
  }

  function renderStickers() {
    layer.replaceChildren(...state.stickers.map(stickerEl));
    selectSticker(state.selected);
  }

  function selectSticker(uid) {
    state.selected = uid != null && getSticker(uid) ? uid : null;
    $$('.sticker', layer).forEach((el) => el.classList.toggle('is-selected', Number(el.dataset.uid) === state.selected));
  }

  function bringToFront(uid) {
    const i = state.stickers.findIndex((s) => s.uid === uid);
    if (i < 0 || i === state.stickers.length - 1) return;
    const [s] = state.stickers.splice(i, 1);
    state.stickers.push(s);
    const el = $(`.sticker[data-uid="${uid}"]`, layer);
    if (el) layer.append(el);
  }

  function addSticker(id) {
    const def = Stickers.byId(id);
    const s = {
      uid: ++uidSeq,
      id,
      x: 0.25 + Math.random() * 0.5,
      y: 0.2 + Math.random() * 0.5,
      w: def.custom ? clamp(0.26 / Math.sqrt(def.ratio), 0.14, 0.36) : def.ratio < 1 ? 0.28 : 0.17,
      rot: Math.round((Math.random() - 0.5) * 30),
    };
    state.stickers.push(s);
    state.saved = false;
    layer.append(stickerEl(s));
    selectSticker(s.uid);
    if (stage.getBoundingClientRect().bottom < 80) toast('Stiker ditambahkan, geser di pratinjau ★');
  }

  function removeSticker(uid) {
    state.stickers = state.stickers.filter((s) => s.uid !== uid);
    const el = $(`.sticker[data-uid="${uid}"]`, layer);
    if (el) el.remove();
    if (state.selected === uid) state.selected = null;
    state.saved = false;
  }

  let drag = null;
  layer.addEventListener('pointerdown', (e) => {
    const el = e.target.closest('.sticker');
    if (!el) {
      selectSticker(null);
      return;
    }
    const uid = Number(el.dataset.uid);
    const s = getSticker(uid);
    if (!s) return;
    if (e.target.closest('.st-del')) {
      e.preventDefault();
      removeSticker(uid);
      return;
    }
    e.preventDefault();
    bringToFront(uid);
    selectSticker(uid);
    el.focus({ preventScroll: true });
    const rect = stage.getBoundingClientRect();
    const mode = e.target.closest('.st-handle') ? 'transform' : 'move';
    const start = { px: e.clientX, py: e.clientY, x: s.x, y: s.y, w: s.w, rot: s.rot };
    if (mode === 'transform') {
      start.cx = rect.left + s.x * rect.width;
      start.cy = rect.top + s.y * rect.height;
      start.dist = Math.max(8, Math.hypot(e.clientX - start.cx, e.clientY - start.cy));
      start.ang = Math.atan2(e.clientY - start.cy, e.clientX - start.cx);
    }
    try { el.setPointerCapture(e.pointerId); } catch { /* abaikan */ }
    drag = { uid, el, mode, start, rect, pointerId: e.pointerId };
  });

  layer.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.pointerId) return;
    const s = getSticker(drag.uid);
    if (!s) return;
    const { start, rect } = drag;
    if (drag.mode === 'move') {
      s.x = clamp(start.x + (e.clientX - start.px) / rect.width, 0, 1);
      s.y = clamp(start.y + (e.clientY - start.py) / rect.height, 0, 1);
    } else {
      const d = Math.hypot(e.clientX - start.cx, e.clientY - start.cy);
      const a = Math.atan2(e.clientY - start.cy, e.clientX - start.cx);
      s.w = clamp((start.w * d) / start.dist, 0.05, 0.7);
      s.rot = start.rot + ((a - start.ang) * 180) / Math.PI;
    }
    positionSticker(drag.el, s);
  });

  const endDrag = (e) => {
    if (drag && e.pointerId === drag.pointerId) {
      drag = null;
      state.saved = false;
    }
  };
  layer.addEventListener('pointerup', endDrag);
  layer.addEventListener('pointercancel', endDrag);

  layer.addEventListener('focusin', (e) => {
    const el = e.target.closest('.sticker');
    if (el) selectSticker(Number(el.dataset.uid));
  });

  layer.addEventListener('keydown', (e) => {
    const el = e.target.closest('.sticker');
    if (!el) return;
    const s = getSticker(Number(el.dataset.uid));
    if (!s) return;
    const step = e.shiftKey ? 0.05 : 0.01;
    switch (e.key) {
      case 'ArrowLeft': s.x = clamp(s.x - step, 0, 1); break;
      case 'ArrowRight': s.x = clamp(s.x + step, 0, 1); break;
      case 'ArrowUp': s.y = clamp(s.y - step, 0, 1); break;
      case 'ArrowDown': s.y = clamp(s.y + step, 0, 1); break;
      case '+': case '=': s.w = clamp(s.w * 1.1, 0.05, 0.7); break;
      case '-': case '_': s.w = clamp(s.w / 1.1, 0.05, 0.7); break;
      case '[': s.rot -= 10; break;
      case ']': s.rot += 10; break;
      case 'Delete': case 'Backspace': {
        e.preventDefault();
        const next = el.nextElementSibling || el.previousElementSibling;
        removeSticker(s.uid);
        if (next) next.focus();
        return;
      }
      case 'Escape': selectSticker(null); el.blur(); return;
      default: return;
    }
    e.preventDefault();
    state.saved = false;
    positionSticker(el, s);
  });

  // ---------- Simpan & bagikan ----------
  function fileStamp() {
    const d = new Date();
    return `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}-${pad2(d.getHours())}${pad2(d.getMinutes())}`;
  }

  function download(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  async function shareFile(blob, name) {
    const file = new File([blob], name, { type: blob.type });
    if (canShareFiles && navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: 'almsyhbooth', text: 'Hasil photo booth-ku ★' });
        return true;
      } catch (err) {
        if (err && err.name === 'AbortError') return false;
      }
    }
    download(blob, name);
    return true;
  }

  function markSaved() {
    state.saved = true;
    updateStepper();
  }

  async function renderPng() {
    await ensureAssets();
    const c = makeCanvas(CARD.w, CARD.h);
    drawCard(c.getContext('2d'), CARD.w, CARD.h, { stickers: true });
    return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('toBlob gagal'))), 'image/png'));
  }

  async function withBusy(btn, fn) {
    if (btn.disabled) return;
    btn.disabled = true;
    try {
      await fn();
    } catch (err) {
      console.error(err);
      toast('Ups, ada yang error. Coba lagi ya.');
    } finally {
      btn.disabled = false;
    }
  }

  // ---------- GIF ----------
  let gifBlob = null;
  let gifUrl = null;
  let gifJob = 0;

  function setGifProgress(p, text) {
    $('#gif-bar').style.width = `${Math.round(clamp(p, 0, 1) * 100)}%`;
    if (text) $('#gif-status').textContent = text;
  }

  async function makeGif() {
    const job = ++gifJob;
    gifBlob = null;
    if (gifUrl) {
      URL.revokeObjectURL(gifUrl);
      gifUrl = null;
    }
    $('#gif-img').hidden = true;
    $('#gif-progress').hidden = false;
    $('#gif-download').disabled = true;
    $('#gif-share').hidden = true;
    setGifProgress(0.02, 'Menyiapkan frame…');
    if (!gifDlg.open) gifDlg.showModal();

    await ensureAssets();
    const W = 450;
    const H = 800;
    const c = makeCanvas(W, H);
    const ctx = c.getContext('2d', { willReadFrequently: true });
    const frames = [];
    const n = state.count;
    for (let i = 0; i < n; i++) {
      drawCard(ctx, W, H, { single: i, stickers: true });
      frames.push(ctx.getImageData(0, 0, W, H));
      setGifProgress(0.16 * ((i + 1) / n));
      await wait(0);
      if (job !== gifJob) return;
    }
    try {
      const blob = await GifEncoder.encode(frames, {
        order: gifOrder(n),
        delay: 40,
        shouldStop: () => job !== gifJob,
        onProgress: (p) => job === gifJob && setGifProgress(0.16 + p * 0.84, 'Mengompres GIF…'),
      });
      if (!blob || job !== gifJob) return;
      gifBlob = blob;
      gifUrl = URL.createObjectURL(blob);
      const img = $('#gif-img');
      img.src = gifUrl;
      img.hidden = false;
      $('#gif-progress').hidden = true;
      $('#gif-download').disabled = false;
      $('#gif-share').hidden = !canShareFiles;
    } catch (err) {
      console.error(err);
      setGifProgress(0, 'Yah, GIF gagal dibuat. Tutup lalu coba lagi ya.');
    }
  }

  gifDlg.addEventListener('close', () => { gifJob++; });
  $('#gif-close').addEventListener('click', () => gifDlg.close());
  gifDlg.addEventListener('click', (e) => {
    if (e.target !== gifDlg) return;
    const r = gifDlg.getBoundingClientRect();
    const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if (outside) gifDlg.close();
  });
  $('#gif-download').addEventListener('click', () => {
    if (!gifBlob) return;
    download(gifBlob, `almsyhbooth-${fileStamp()}.gif`);
    markSaved();
    toast('GIF tersimpan ★ cek folder unduhan');
  });
  $('#gif-share').addEventListener('click', async () => {
    if (gifBlob && (await shareFile(gifBlob, `almsyhbooth-${fileStamp()}.gif`))) markSaved();
  });

  // ---------- Studio: kontrol ----------
  function renderStudioControls() {
    $('#frame-swatches').innerHTML = frames().map((f) => `<button type="button" class="swatch" data-frame="${f.id}" aria-pressed="${f.id === state.frame}">
        <span class="swatch-color" style="background:${gradCss(f)}"></span>${f.name}</button>`).join('');
    $('#font-seg').innerHTML = FONTS.map((f) => `<button type="button" class="seg-btn" data-font="${f.id}" aria-pressed="${f.id === state.font}"
        style="font-family:${f.family.replace(/"/g, "'")};font-weight:${f.weight}${f.id === 'vt323' ? ';font-size:24px' : ''}">${f.name}</button>`).join('');
    renderStickerPanel();
  }

  function renderStickerPanel() {
    const tile = (s) => {
      const btn = `<button type="button" class="sticker-btn" data-sticker="${s.id}" aria-label="Tambah stiker ${s.name}" title="${s.name}">
          <img src="${s.url}" alt=""></button>`;
      return s.custom
        ? `<div class="sticker-slot">${btn}<button type="button" class="sticker-remove" data-remove-sticker="${s.id}" aria-label="Buang ${s.name} dari daftar" title="Buang dari daftar">×</button></div>`
        : btn;
    };
    const upload = `<button type="button" class="sticker-btn sticker-upload" id="btn-sticker-upload" aria-label="Upload gambar jadi stiker">
        <svg class="i"><use href="#i-plus"/></svg><span>Upload</span></button>`;
    $('#sticker-grid').innerHTML = Stickers.groupsFor(state.theme).filter((g) => g.items.length || g.id === 'kamu').map((g) => `<div class="sticker-group" role="group" aria-labelledby="sg-${g.id}">
        <p class="sticker-group-title" id="sg-${g.id}">${g.name}</p>
        <div class="sticker-grid">${g.id === 'kamu' ? upload : ''}${g.items.map(tile).join('')}</div>
        ${g.id === 'kamu' ? `<label class="switch switch-sm"><input type="checkbox" id="opt-cutout"${state.cutout ? ' checked' : ''}><span class="track"></span>Buang latar polos (putih / satu warna)</label>
        <p class="hint">Pakai gambar milikmu sendiri. PNG transparan hasilnya paling rapi. Gambar diproses di perangkat ini.</p>` : ''}
      </div>`).join('');
  }

  $('#frame-swatches').addEventListener('click', (e) => {
    const b = e.target.closest('[data-frame]');
    if (!b) return;
    state.frame = b.dataset.frame;
    state.saved = false;
    $$('[data-frame]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    queueRender();
  });
  $('#font-seg').addEventListener('click', (e) => {
    const b = e.target.closest('[data-font]');
    if (!b) return;
    state.font = b.dataset.font;
    state.saved = false;
    $$('[data-font]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    queueRender();
  });
  $('#sticker-grid').addEventListener('click', (e) => {
    if (e.target.closest('#btn-sticker-upload')) {
      stickerInput.value = '';
      stickerInput.click();
      return;
    }
    const rm = e.target.closest('[data-remove-sticker]');
    if (rm) {
      removeCustomSticker(rm.dataset.removeSticker);
      return;
    }
    const b = e.target.closest('[data-sticker]');
    if (b) addSticker(b.dataset.sticker);
  });
  $('#sticker-grid').addEventListener('change', (e) => {
    if (e.target.id === 'opt-cutout') state.cutout = e.target.checked;
  });

  let customSeq = 0;
  stickerInput.addEventListener('change', async () => {
    const files = [...stickerInput.files].filter((f) => f.type.startsWith('image/')).slice(0, 8);
    stickerInput.value = '';
    if (!files.length) return;
    toast('Menyiapkan stiker…');
    const added = [];
    let failed = 0;
    for (const f of files) {
      try {
        const { url, ratio } = await fileToSticker(f, state.cutout);
        const n = ++customSeq;
        const def = Stickers.add({ id: `custom-${n}`, name: `Gambar kamu ${n}`, url, ratio });
        const img = Stickers.image(def.id);
        if (img.decode) await img.decode().catch(() => {});
        added.push(def.id);
      } catch {
        failed++;
      }
    }
    renderStickerPanel();
    if (added.length === 1) addSticker(added[0]);
    if (failed) toast(`${failed} gambar gagal dibaca. Coba format JPG/PNG ya.`);
    else if (added.length === 1) toast('Stiker kamu sudah ditempel ★ geser sesukamu');
    else toast(`${added.length} stiker masuk ke "Stiker kamu" ★`);
    const first = added[0] && $(`[data-sticker="${added[0]}"]`);
    if (first) first.focus({ preventScroll: true });
  });

  function removeCustomSticker(id) {
    const def = Stickers.byId(id);
    if (!def || !def.custom) return;
    const placed = state.stickers.filter((s) => s.id === id);
    placed.forEach((s) => removeSticker(s.uid));
    Stickers.remove(id);
    renderStickerPanel();
    toast(placed.length ? `${def.name} dibuang dari daftar dan kartu` : `${def.name} dibuang dari daftar`);
  }
  $('#btn-clear-stickers').addEventListener('click', () => {
    if (!state.stickers.length) return toast('Belum ada stiker ★');
    state.stickers = [];
    state.selected = null;
    layer.replaceChildren();
    toast('Semua stiker dihapus');
  });
  $('#opt-glitter').addEventListener('change', (e) => { state.glitter = e.target.checked; state.saved = false; queueRender(); renderDemo(); });
  $('#opt-date').addEventListener('change', (e) => { state.dateStamp = e.target.checked; state.saved = false; queueRender(); });
  $('#opt-caption').addEventListener('input', (e) => { state.caption = e.target.value; state.saved = false; queueRender(); });

  // Tabs (pola ARIA tablist)
  const tabs = $$('[role="tab"]');
  function selectTab(tab, focus = false) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $(`#${t.getAttribute('aria-controls')}`).hidden = !on;
    });
    if (focus) tab.focus();
  }
  tabs.forEach((t) => t.addEventListener('click', () => selectTab(t)));
  $('.tabs').addEventListener('keydown', (e) => {
    const i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    let n = null;
    if (e.key === 'ArrowRight') n = (i + 1) % tabs.length;
    if (e.key === 'ArrowLeft') n = (i - 1 + tabs.length) % tabs.length;
    if (e.key === 'Home') n = 0;
    if (e.key === 'End') n = tabs.length - 1;
    if (n == null) return;
    e.preventDefault();
    selectTab(tabs[n], true);
  });

  /** Jumlah foto bisa dinaikkan di studio; sebelum menyimpan pastikan semua slot terisi. */
  function readyToSave() {
    if (!unlocked()) {
      goPay();
      return false;
    }
    if (allFilled()) return true;
    toast(`Isi dulu ${state.count - countFilled()} pose yang masih kosong ya ★`);
    goBooth();
    return false;
  }

  $('#btn-png').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
    if (!readyToSave()) return;
    const blob = await renderPng();
    download(blob, `almsyhbooth-${fileStamp()}.png`);
    markSaved();
    toast('PNG tersimpan ★ cek folder unduhan');
  }));
  $('#btn-gif').addEventListener('click', () => readyToSave() && makeGif());
  $('#btn-share').hidden = !canShareFiles;
  $('#btn-share').addEventListener('click', (e) => withBusy(e.currentTarget, async () => {
    if (!readyToSave()) return;
    const blob = await renderPng();
    if (await shareFile(blob, `almsyhbooth-${fileStamp()}.png`)) markSaved();
  }));
  $('#btn-back-booth').addEventListener('click', () => goBooth());
  $('#btn-restart').addEventListener('click', () => {
    const msg = PAY
      ? 'Mulai sesi baru? Foto dan hiasan yang sekarang akan dihapus, dan sesi berikutnya perlu bayar lagi.'
      : 'Mulai sesi baru? Foto dan hiasan yang sekarang akan dihapus.';
    if (!state.saved && !confirm(msg)) return;
    if (PAY) {
      // muat ulang halaman: template studio yang sudah dibuka ikut hilang dari memori,
      // jadi pelanggan berikutnya tidak bisa memakainya tanpa bayar
      stopLive();
      state.order = null;
      saveOrder();
      location.reload();
      return;
    }
    state.photos = Array(MAX_PHOTOS).fill(null);
    state.stickers = [];
    state.selected = null;
    state.saved = false;
    state.paid = false;
    state.order = null;
    stopLive();
    saveOrder();
    filtered.clear();
    layer.replaceChildren();
    goBooth();
  });

  // ---------- Bayar ----------
  // mode 'midtrans': server (api/) membuat QRIS dinamis per sesi, browser mengecek statusnya berkala,
  //                  hias & simpan terbuka otomatis saat lunas. PIN operator jadi cadangan.
  // mode 'manual'  : QRIS statis, operator mengecek dana masuk di aplikasi merchant lalu mengetik PIN.
  // Satu pembayaran berlaku sampai "Sesi baru".
  const AUTO = !!PAY && PAY.config.mode === 'midtrans';
  const PIN_OK = !!PAY && (!AUTO || PAY.config.pinCadangan !== false);
  const ORDER_KEY = 'almsyhbooth.order';
  const UNLOCK_LBL = 'Buka Hias & Simpan';
  const payGate = { fails: 0, lockUntil: 0, lockTimer: 0, busy: false };
  const payPin = $('#pay-pin');
  const payBtn = $('#btn-pay-unlock');
  const payLbl = $('#pay-unlock-lbl');
  const payErr = $('#pay-error');
  const payLocked = () => Date.now() < payGate.lockUntil;
  const liveEl = $('#qris-live');
  const live = { job: 0, poll: 0, tick: 0, checking: false, failures: 0, view: '', timeUp: false };

  function goPay() {
    if (!PAY || state.paid) {
      goStudio();
      return;
    }
    selectSticker(null);
    showScreen('pay');
    payPin.value = '';
    if (!payLocked()) payErr.textContent = '';
    $('#pay-sub').textContent = `1 sesi · ${state.count} pose`;
    $('#pay-thumb').src = themeThumb(); // contoh tema yang akan dibuka
    if (AUTO) startLive();
  }

  /** Minta template studio ke server (yang mengecek pembayaran/PIN), lalu buka studio. */
  async function unlockSession(cred, message) {
    stopLive();
    await loadStudio(cred);
    state.paid = true;
    updateBoothUI();
    if (state.screen === 'pay') {
      goStudio();
      toast(message);
    }
  }

  // ---------- QRIS dinamis (Midtrans) ----------
  function saveOrder() {
    try {
      if (state.order) sessionStorage.setItem(ORDER_KEY, JSON.stringify(state.order));
      else sessionStorage.removeItem(ORDER_KEY);
    } catch { /* mode privat */ }
  }

  function setPrice(amount) {
    const price = PAY.rupiah(amount);
    $('#pay-amount').textContent = price;
    $('#pay-amount-step').textContent = price;
    $('#qris-live-amount').textContent = price;
  }

  function showPinBody(open) {
    $('#pay-op-body').hidden = !open;
    $('#pay-op-toggle').setAttribute('aria-expanded', String(open));
  }

  function setLiveStatus(text) {
    const el = $('#qris-live-status');
    if (el.textContent !== text) el.textContent = text; // jangan diumumkan ulang tiap cek
  }

  /** view: loading | ready | paid | ended | error | unlockfail (lunas, tapi template gagal diambil)
      fallback: tampilkan QRIS cetak (hanya kalau server jalan, karena PIN juga dicek server) */
  function setLive(view, msg = '', { fallback = false } = {}) {
    const o = state.order;
    const hasQr = !!(o && o.qrImage);
    live.view = view;
    liveEl.dataset.view = view;
    $('#qris-live-img').hidden = !hasQr || view === 'loading' || view === 'error';
    $('#qris-live-msg').hidden = view === 'ready';
    $('#qris-live-msg-text').textContent = msg;
    $('.qris-live-status').hidden = view !== 'ready' && view !== 'paid';
    $('#qris-live-amount').hidden = view === 'error';
    $('#qris-live-timer').hidden = view !== 'ready' || !(o && o.expiresAt);
    $('#btn-qris-check').hidden = view !== 'ready';
    $('#btn-qris-new').hidden = !['ended', 'error', 'unlockfail'].includes(view);
    $('#qris-new-lbl').textContent = { error: 'Coba lagi', unlockfail: 'Buka studio' }[view] || 'Buat QRIS baru';
    $('#qris-dev').hidden = !(o && (o.mock || o.sandbox)) || view !== 'ready';

    // QRIS statis tampil hanya sebagai cadangan kalau QRIS otomatis gagal dibuat
    $('#qris-card').hidden = !fallback;
    const save = $('#pay-qris-save');
    save.hidden = !(view === 'ready' || fallback);
    $('#pay-qris-hint').hidden = save.hidden;
    if (view === 'ready') {
      const isData = o.qrImage.startsWith('data:');
      const ext = /^data:image\/svg/.test(o.qrImage) ? 'svg' : 'png';
      save.href = o.qrImage;
      if (isData) {
        save.download = `QRIS-${o.id}.${ext}`;
        save.removeAttribute('target');
      } else {
        save.removeAttribute('download');
        save.target = '_blank';
      }
    } else if (fallback) {
      save.href = PAY.config.qris;
      save.download = 'QRIS-almsyhbooth.jpg';
      save.removeAttribute('target');
    }
  }

  function stopLive() {
    clearTimeout(live.poll);
    clearInterval(live.tick);
  }

  async function startLive({ fresh = false } = {}) {
    stopLive();
    liveEl.hidden = false;
    const o = state.order;
    if (!fresh && o && o.status === 'pending') {
      renderLive();
      checkLive(); // mungkin sudah dibayar saat layar ini ditinggal
      return;
    }
    state.order = null;
    saveOrder();
    const job = ++live.job;
    setLive('loading', 'Membuat QRIS…');
    try {
      const d = await PAY.buatTransaksi();
      if (job !== live.job) return;
      state.order = {
        id: d.orderId, amount: d.amount, qrImage: d.qrImage, qrUrl: d.qrUrl || null, expiresAt: d.expiresAt || null,
        sandbox: !!d.sandbox, mock: !!d.mock, status: 'pending', createdAt: Date.now(),
      };
      saveOrder();
      if (state.screen !== 'pay') return;
      renderLive();
      schedulePoll();
    } catch (err) {
      if (job !== live.job) return;
      console.error(err);
      // 5xx (kecuali 501) = server pembayaran jalan tapi Midtrans bermasalah → QRIS cetak + PIN masih bisa.
      // Selain itu (tidak terhubung, 404, 405, 501) = server pembayaran tidak ada, jadi PIN pun tidak bisa dicek.
      const serverUp = err.status >= 500 && err.status !== 501;
      if (serverUp) {
        const tip = PIN_OK ? '\nPakai QRIS cetak di bawah, lalu operator membuka dengan PIN.' : '';
        setLive('error', `QRIS otomatis belum bisa dibuat.\n${err.message}${tip}`, { fallback: PIN_OK });
        if (PIN_OK) showPinBody(true);
      } else {
        const asFile = !/^https?:$/.test(location.protocol) ? 'Halaman ini dibuka langsung sebagai file. ' : '';
        setLive('error', `Server pembayaran tidak ditemukan.\n${asFile}Buka lewat server: web di Vercel, atau jalankan "node server-lokal.js" lalu buka http://localhost:5173.`);
      }
    }
  }

  function renderLive() {
    const o = state.order;
    const img = $('#qris-live-img');
    img.src = o.qrImage;
    img.alt = `Kode QRIS untuk membayar ${PAY.rupiah(o.amount)}`;
    setPrice(o.amount);
    $('#qris-dev-text').textContent = o.mock
      ? 'Mode uji coba: QR ini palsu dan tidak ada uang yang ditarik.'
      : 'Mode sandbox Midtrans: bayar lewat simulator, JANGAN pakai uang sungguhan.';
    $('#btn-qris-mock-pay').hidden = !o.mock;
    $('#btn-qris-copy').hidden = !(o.sandbox && o.qrUrl);
    $('#qris-sim-link').hidden = !o.sandbox;
    live.timeUp = false;
    setLive('ready');
    setLiveStatus('Menunggu pembayaran…');
    tickLive();
    live.tick = setInterval(tickLive, 1000);
  }

  function tickLive() {
    const o = state.order;
    if (!o || live.view !== 'ready') return;
    // tanpa expiry dari Midtrans: setelah 20 menit tawarkan QRIS baru (yang lama tetap dicek)
    if (Date.now() - o.createdAt > 20 * 60 * 1000) $('#btn-qris-new').hidden = false;
    if (!o.expiresAt) return;
    const t = $('#qris-live-timer');
    const left = Math.max(0, Math.round((Date.parse(o.expiresAt) - Date.now()) / 1000));
    t.hidden = false;
    t.textContent = left > 0 ? `Berlaku ${Math.floor(left / 60)}:${pad2(left % 60)}` : 'Waktu habis, mengecek…';
    if (left === 0 && !live.timeUp) {
      live.timeUp = true;
      checkLive();
    }
  }

  function schedulePoll(delay = PAY.config.intervalCek * 1000) {
    clearTimeout(live.poll);
    live.poll = setTimeout(checkLive, delay);
  }

  async function checkLive() {
    const o = state.order;
    if (!o || o.status !== 'pending' || state.paid || state.screen !== 'pay' || live.checking) return;
    clearTimeout(live.poll);
    live.checking = true;
    let d = null;
    try {
      d = await PAY.cekTransaksi(o.id);
      live.failures = 0;
    } catch (err) {
      live.failures++;
      console.warn(err);
    }
    live.checking = false;
    if (state.order !== o || state.paid) return;
    if (d) {
      if (d.expiresAt) o.expiresAt = d.expiresAt;
      if (d.status === 'paid') {
        o.status = 'paid';
        saveOrder();
        stopLive();
        setLive('paid', 'Lunas!');
        setLiveStatus('Membuka studio…');
        openPaidStudio(o);
        return;
      }
      if (d.status !== 'pending') {
        o.status = 'ended';
        saveOrder();
        stopLive();
        const msg = { expired: 'QRIS sudah kedaluwarsa', failed: 'Transaksi dibatalkan', notfound: 'Transaksi tidak ditemukan', invalid: 'Pembayaran tidak cocok' };
        setLive('ended', msg[d.status] || 'QRIS tidak berlaku lagi');
        return;
      }
    }
    if (live.view === 'ready') setLiveStatus(live.failures ? 'Koneksi ke server bermasalah, mencoba lagi…' : 'Menunggu pembayaran…');
    if (state.screen === 'pay') schedulePoll(Math.min(15000, PAY.config.intervalCek * 1000 * (1 + live.failures)));
  }

  /** Lunas: server mengecek ulang ke Midtrans sebelum mengirim template studio. */
  async function openPaidStudio(o) {
    const started = Date.now();
    try {
      await loadStudio({ order: o.id });
      await wait(Math.max(0, 1000 - (Date.now() - started))); // biar tulisan "Lunas!" sempat terlihat
      if (state.order !== o) return;
      await unlockSession({ order: o.id }, 'Pembayaran diterima ★ selamat menghias!');
    } catch (err) {
      console.error(err);
      if (state.order !== o) return;
      setLive('unlockfail', `Pembayaran diterima, tapi studio belum terbuka.\n${err.message}`);
    }
  }

  /** Halaman dimuat ulang setelah membayar: status dicek ulang ke server (yang tersimpan tidak dipercaya). */
  function restoreOrder() {
    if (!AUTO) return;
    let o = null;
    try { o = JSON.parse(sessionStorage.getItem(ORDER_KEY) || 'null'); } catch { /* abaikan */ }
    if (!o || !o.id || !o.qrImage || (o.status !== 'pending' && o.status !== 'paid')) return;
    o.status = 'pending';
    state.order = o;
    PAY.cekTransaksi(o.id).then(async (d) => {
      if (state.order !== o || o.status !== 'pending') return;
      if (d.status === 'paid') {
        o.status = 'paid';
        saveOrder();
        await loadStudio({ order: o.id });
        state.paid = true;
        updateBoothUI();
        toast('Pembayaran sesi ini sudah diterima ★');
      } else if (d.status !== 'pending') {
        state.order = null;
        saveOrder();
      }
    }).catch((err) => console.warn(err));
  }

  $('#btn-qris-check').addEventListener('click', () => {
    setLiveStatus('Mengecek pembayaran…');
    checkLive();
  });
  $('#btn-qris-new').addEventListener('click', () => {
    if (live.view === 'unlockfail' && state.order) {
      setLive('paid', 'Lunas!');
      setLiveStatus('Membuka studio…');
      openPaidStudio(state.order);
    } else {
      startLive({ fresh: true });
    }
  });
  $('#btn-qris-mock-pay').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    const o = state.order;
    if (!o) return;
    btn.disabled = true;
    try {
      await PAY.simulasiBayar(o.id);
      checkLive();
    } catch (err) {
      toast(err.message);
    } finally {
      btn.disabled = false;
    }
  });
  $('#btn-qris-copy').addEventListener('click', async () => {
    const o = state.order;
    if (!o || !o.qrUrl) return;
    try {
      await navigator.clipboard.writeText(o.qrUrl);
      toast('URL QR disalin, tempel di simulator Midtrans ★');
    } catch {
      prompt('Salin URL QR ini ke simulator Midtrans:', o.qrUrl);
    }
  });
  $('#pay-op-toggle').addEventListener('click', (e) => {
    const open = e.currentTarget.getAttribute('aria-expanded') !== 'true';
    showPinBody(open);
    if (open) payPin.focus();
  });

  // ---------- PIN operator (mode manual, atau cadangan) ----------
  function tickPayLock() {
    clearTimeout(payGate.lockTimer);
    const left = Math.ceil((payGate.lockUntil - Date.now()) / 1000);
    const locked = left > 0;
    payBtn.disabled = locked;
    payPin.disabled = locked;
    payLbl.textContent = locked ? `Tunggu ${left} detik` : UNLOCK_LBL;
    if (locked) payGate.lockTimer = setTimeout(tickPayLock, 1000);
    else payErr.textContent = '';
  }

  $('#pay-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!PIN_OK || payGate.busy || payLocked()) return;
    const pin = payPin.value.trim();
    if (!pin) {
      payErr.textContent = 'Masukkan PIN operator dulu ya.';
      payPin.focus();
      return;
    }
    payGate.busy = true;
    payBtn.disabled = true;
    payLbl.textContent = 'Mengecek PIN…';
    // PIN dicek di server; kalau cocok server langsung mengirim template studio
    let failure = null;
    try {
      await loadStudio({ pin });
    } catch (err) {
      failure = err;
    }
    payGate.busy = false;
    payBtn.disabled = false;
    payLbl.textContent = UNLOCK_LBL;
    payPin.value = '';

    if (failure && failure.status !== 401) {
      console.error(failure);
      payErr.textContent = `Studio belum bisa dibuka: ${failure.message}`;
      return;
    }
    if (!failure) {
      payGate.fails = 0;
      payErr.textContent = '';
      state.order = null; // QRIS yang belum dibayar tidak dipakai lagi
      saveOrder();
      unlockSession({ pin }, 'Sesi dibuka operator ★ selamat menghias!').catch((err) => toast(err.message));
      return;
    }
    const max = PAY.config.maksPercobaan || 5;
    payGate.fails++;
    if (payGate.fails >= max) {
      const secs = PAY.config.jedaKunci || 30;
      payGate.fails = 0;
      payGate.lockUntil = Date.now() + secs * 1000;
      payErr.textContent = `Terlalu banyak PIN salah. Tunggu ${secs} detik ya.`;
      tickPayLock();
      return;
    }
    payErr.textContent = `PIN salah. Sisa ${max - payGate.fails} percobaan lagi.`;
    payPin.focus();
  });
  $('#btn-pay-back').addEventListener('click', () => goBooth());

  /** Harga & teks pembayaran diambil dari CONFIG di payment.js */
  function applyPaymentTexts() {
    if (!PAY) {
      $('.stepper [data-step="2"]').remove();
      $$('.stepper li').forEach((li, i) => ($('.dot', li).textContent = String(i + 1)));
      return;
    }
    const price = PAY.rupiah(PAY.config.harga);
    $('#pay-qris').src = PAY.config.qris;
    $('#pay-qris').alt = `Kode QRIS almsyhbooth untuk membayar ${price}`;
    $('#pay-qris-save').href = PAY.config.qris;
    if (AUTO) {
      const steps = $$('.pay-steps li > span');
      steps[1].innerHTML = 'Scan kode QRIS. Nominal <b id="pay-amount-step"></b> sudah terisi otomatis';
      steps[2].textContent = 'Tunggu sebentar, hias & simpan terbuka otomatis ★';
      $('#qris-card').hidden = true;
      $('#pay-qris-save').hidden = true;
      $('#pay-qris-hint').hidden = true;
      $('#pay-op-toggle').hidden = !PIN_OK;
      showPinBody(false);
    }
    setPrice(PAY.config.harga);
    const note = $('#home-price');
    note.innerHTML = `<svg class="i i-fill"><use href="#i-sparkle"/></svg><span><b>${price}</b> per sesi · bayar pakai QRIS setelah foto</span>`;
    note.hidden = false;
    $('#how-3').textContent = `Bayar QRIS ${price}, lalu hias pakai stiker & simpan PNG / GIF`;
  }

  // ---------- Booth: kontrol ----------
  shutter.addEventListener('click', () => {
    if (state.session) {
      state.session.cancelled = true;
      return;
    }
    if (!isLive()) {
      startCamera();
      return;
    }
    runSession(emptyIndices());
  });

  vfState.addEventListener('click', (e) => {
    const b = e.target.closest('[data-vf]');
    if (!b) return;
    if (b.dataset.vf === 'start') startCamera();
    else openUpload();
  });

  $('#btn-upload').addEventListener('click', () => openUpload());
  $('#btn-timer').addEventListener('click', (e) => {
    state.timer = TIMERS[(TIMERS.indexOf(state.timer) + 1) % TIMERS.length];
    $('#timer-val').textContent = `${state.timer}s`;
    e.currentTarget.setAttribute('aria-label', `Timer hitung mundur: ${state.timer} detik`);
    toast(`Timer ${state.timer} detik ⏱`);
  });
  $('#btn-mirror').addEventListener('click', () => {
    state.mirror = !state.mirror;
    applyMirror();
  });
  $('#btn-switch').addEventListener('click', () => {
    state.facing = state.facing === 'user' ? 'environment' : 'user';
    state.mirror = state.facing === 'user';
    applyMirror();
    startCamera();
  });
  $('#btn-sound').addEventListener('click', (e) => {
    state.sound = !state.sound;
    e.currentTarget.setAttribute('aria-pressed', String(state.sound));
    $('use', e.currentTarget).setAttribute('href', state.sound ? '#i-volume' : '#i-mute');
  });
  $('#btn-clear').addEventListener('click', () => {
    if (!countFilled() || !confirm('Kosongkan semua pose?')) return;
    state.photos = Array(MAX_PHOTOS).fill(null);
    state.activeSlot = null;
    filtered.clear();
    renderSlots();
    renderSheet();
    updateBoothUI();
  });
  $('#btn-to-studio').addEventListener('click', goStudio);

  $('#slots').addEventListener('click', (e) => {
    const b = e.target.closest('.slot');
    if (!b || state.session) return;
    const i = Number(b.dataset.i);
    state.activeSlot = state.activeSlot === i ? null : i;
    updateSlotClasses();
    renderSheet();
  });

  $('#slot-sheet').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    const i = state.activeSlot;
    if (i == null) return;
    const act = b.dataset.act;
    if (act === 'upload') {
      openUpload(i);
      return;
    }
    if (act === 'delete') {
      state.activeSlot = null;
      setPhoto(i, null);
      return;
    }
    // shoot
    state.activeSlot = null;
    renderSheet();
    updateSlotClasses();
    if (!isLive() && !(await startCamera())) return;
    runSession([i]);
  });

  // Filter chips (booth & studio)
  renderFilterChips($('#booth-filters'));
  renderFilterChips($('#studio-filters'));
  document.addEventListener('click', (e) => {
    const chip = e.target.closest('.chip[data-filter]');
    if (chip) setFilter(chip.dataset.filter);
  });

  // Spasi = jepret
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.activeSlot != null) {
      state.activeSlot = null;
      updateSlotClasses();
      renderSheet();
      return;
    }
    if (state.screen !== 'booth' || e.code !== 'Space' || e.repeat) return;
    const a = document.activeElement;
    if (a && (/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(a.tagName) || a.isContentEditable)) return;
    e.preventDefault();
    if (!shutter.disabled) shutter.click();
  });

  // ---------- Beranda ----------
  $('#btn-start').addEventListener('click', () => goBooth({ camera: true }));
  $('#btn-upload-home').addEventListener('click', () => openUpload());
  $$('[data-go="home"]').forEach((b) => b.addEventListener('click', () => showScreen('home')));

  // ---------- Jumlah & ukuran foto ----------
  function storedLayout() {
    const out = {};
    try {
      const saved = JSON.parse(localStorage.getItem(LAYOUT_KEY) || '{}');
      Object.assign(out, saved);
    } catch { /* mode privat / data rusak */ }
    try {
      const q = new URLSearchParams(location.search);
      if (q.get('foto')) out.count = Number(q.get('foto'));
      if (q.get('ukuran')) out.ratio = q.get('ukuran');
    } catch { /* abaikan */ }
    return {
      count: COUNTS.includes(out.count) ? out.count : DEFAULT_COUNT,
      ratio: RATIOS.some((r) => r.id === out.ratio) ? out.ratio : DEFAULT_RATIO,
    };
  }

  function renderLayoutPickers() {
    const counts = COUNTS.map((n) => `<button type="button" class="lp-btn lp-count" data-count="${n}" aria-pressed="${n === state.count}" aria-label="${n} foto">${n}</button>`).join('');
    const ratios = RATIOS.map((r) => {
      const k = Math.min(26 / r.w, 20 / r.h);
      return `<button type="button" class="lp-btn lp-ratio" data-ratio="${r.id}" aria-pressed="${r.id === state.ratio}" aria-label="Ukuran foto ${r.id}">
        <span class="lp-shape" style="width:${(r.w * k).toFixed(1)}px;height:${(r.h * k).toFixed(1)}px"></span>${r.id}</button>`;
    }).join('');
    $$('.layout-pick').forEach((el) => {
      el.innerHTML = `<div class="lp-row"><span class="lp-lbl" id="${el.id}-n">Jumlah foto</span><div class="lp-opts" role="group" aria-labelledby="${el.id}-n">${counts}</div></div>
        <div class="lp-row"><span class="lp-lbl" id="${el.id}-r">Ukuran foto</span><div class="lp-opts" role="group" aria-labelledby="${el.id}-r">${ratios}</div></div>`;
    });
  }

  function applyLayoutCss() {
    const r = ratioOf(state.ratio);
    const root = document.documentElement;
    root.style.setProperty('--photo-ar', `${r.w} / ${r.h}`);
    root.style.setProperty('--photo-r', (r.w / r.h).toFixed(4));
  }

  function setLayout({ count = state.count, ratio = state.ratio } = {}, { initial = false } = {}) {
    if (state.session) return;
    const moreNeeded = count > state.count;
    state.count = count;
    state.ratio = ratio;
    if (!initial) {
      state.saved = false;
      try { localStorage.setItem(LAYOUT_KEY, JSON.stringify({ count, ratio })); } catch { /* mode privat */ }
    }
    if (state.activeSlot != null && state.activeSlot >= count) state.activeSlot = null;
    applyLayoutCss();
    renderLayoutPickers();
    $('#home-lead').textContent = theme().lead.replace('{n}', String(state.count));
    renderSlots();
    renderSheet();
    updateBoothUI();
    renderDemo();
    queueRender();
    if (!initial && moreNeeded && state.screen === 'studio' && !allFilled()) {
      toast(`Pose ${countFilled() + 1}–${count} masih kosong. Ketuk "Ubah foto" untuk mengisinya ★`);
    }
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('.layout-pick [data-count], .layout-pick [data-ratio]');
    if (!b || b.disabled || b.getAttribute('aria-pressed') === 'true') return;
    const groupId = b.closest('.layout-pick').id;
    const key = b.dataset.count ? 'count' : 'ratio';
    const value = b.dataset.count ? Number(b.dataset.count) : b.dataset.ratio;
    setLayout({ [key]: value });
    const again = $(`#${groupId} [data-${key}="${value}"]`); // tombol dibuat ulang
    if (again) again.focus({ preventScroll: true });
    if (key === 'ratio') toast(`Ukuran foto ${value} ★`);
  });

  // ---------- Tema ----------
  function storedTheme() {
    try {
      const q = new URLSearchParams(location.search).get('tema');
      if (q && Themes.list.some((t) => t.id === q)) return q;
      return localStorage.getItem(THEME_KEY);
    } catch {
      return null;
    }
  }

  function renderThemePickers() {
    const html = Themes.list.map((t) => {
      const icon = Stickers.byId(t.icon);
      return `<button type="button" class="theme-opt" data-theme-id="${t.id}" aria-pressed="${t.id === state.theme}">
        <span class="theme-swatch" style="background:${t.swatch}">${icon ? `<img src="${icon.url}" alt="">` : ''}</span>
        <span class="theme-name">${t.name}</span></button>`;
    }).join('');
    $('#theme-options').innerHTML = html;
    $('#theme-seg').innerHTML = html;
  }

  function applyTheme(id, { initial = false } = {}) {
    const prev = initial ? null : theme();
    const t = Themes.byId(id);
    state.theme = t.id;
    const root = document.documentElement;
    root.dataset.theme = t.id;
    ['a', 'b'].forEach((k, i) => {
      const st = t.bgStickers && Stickers.byId(t.bgStickers[i]);
      if (st) root.style.setProperty(`--deco-${k}`, `url("${st.url}")`);
      else root.style.removeProperty(`--deco-${k}`);
    });
    document.title = `almsyhbooth ★ ${t.title}`;
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = t.themeColor;
    $('#home-kicker').textContent = t.kicker;
    $('#home-lead').textContent = t.lead.replace('{n}', String(state.count));
    $$('.marquee-track span').forEach((s) => (s.textContent = `${t.marquee.trim()} `));
    $('#foot-note').textContent = t.foot;
    $('#glitter-label').textContent = t.decorLabel;
    if (!t.frames.some((f) => f.id === state.frame)) state.frame = t.frames[0].id;
    state.font = t.font;
    if (initial || !state.caption.trim() || (prev && state.caption === prev.caption)) {
      state.caption = t.caption;
      $('#opt-caption').value = t.caption;
    }
    if (!initial) {
      state.saved = false;
      try { localStorage.setItem(THEME_KEY, t.id); } catch { /* mode privat */ }
    }
    renderThemePickers();
    renderStudioControls();
    renderDemo();
    updateStepper();
    queueRender();
  }

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-theme-id]');
    if (!b || b.dataset.themeId === state.theme) return;
    const groupId = b.parentElement.id; // tombol dibuat ulang oleh applyTheme
    applyTheme(b.dataset.themeId);
    const again = $(`#${groupId} [data-theme-id="${state.theme}"]`);
    if (again) again.focus({ preventScroll: true });
    toast(`Tema ${theme().name} dipakai ★`);
  });

  // Kartu contoh di beranda = gambar jadi per tema (assets/img/tema/<id>.webp), karena template
  // kartunya baru dikirim server setelah sesi dibayar.
  function renderDemo() {
    const img = $('#demo-img');
    if (!img) return;
    img.src = themeThumb();
    img.alt = `Contoh kartu tema ${theme().name}`;
  }

  // Matikan kamera saat tab ditutup / dipindah halaman
  window.addEventListener('pagehide', () => stopCamera(false));
  document.addEventListener('pointerdown', () => audio(), { once: true });

  // ---------- Init ----------
  setLayout(storedLayout(), { initial: true });
  applyTheme(storedTheme() || 'toy', { initial: true });
  renderSlots();
  applyMirror();
  setVf('idle');
  setFilter(state.filter);
  applyPaymentTexts();
  restoreOrder();
  updateBoothUI();
  updateStepper();
  ensureAssets().then(() => {
    queueRender();
    renderDemo();
  });
})();

/* =========================================================
   almsyhbooth — Midtrans Core API (QRIS dinamis)
   Dipakai oleh api/qris.js, api/status.js (Vercel) dan server-lokal.js (lokal).
   Server key hanya dibaca dari environment variable dan tidak pernah dikirim ke browser.

   Environment variable:
     MIDTRANS_SERVER_KEY     server key dari dashboard Midtrans (wajib, kecuali mode uji coba)
     MIDTRANS_PRODUCTION     "true" = uang sungguhan; selain itu sandbox
     HARGA_SESI              harga per sesi dalam rupiah (bawaan 15000)
     MIDTRANS_QRIS_ACQUIRER  "gopay" (bawaan) atau "airpay shopee"
     PEMBAYARAN_MOCK         "1" = gateway palsu untuk uji coba lokal, tanpa Midtrans
   ========================================================= */
'use strict';

const crypto = require('crypto');

const env = (k, d = '') => String(process.env[k] ?? d).trim();
const isProduction = () => /^(1|true|ya|yes)$/i.test(env('MIDTRANS_PRODUCTION'));
const isMock = () => env('PEMBAYARAN_MOCK') === '1';
const apiBase = () => (isProduction() ? 'https://api.midtrans.com' : 'https://api.sandbox.midtrans.com');
const price = () => {
  const n = Math.round(Number(env('HARGA_SESI', '15000')));
  return Number.isFinite(n) && n > 0 ? n : 15000;
};
const ORDER_RE = /^ALM-[A-Z0-9]{6,12}-[A-F0-9]{6}$/;

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function authHeader() {
  const key = env('MIDTRANS_SERVER_KEY');
  if (!key) throw new HttpError(503, 'MIDTRANS_SERVER_KEY belum diatur di server');
  return `Basic ${Buffer.from(`${key}:`).toString('base64')}`;
}

async function call(path, { method = 'GET', body } = {}) {
  const auth = authHeader();
  let r;
  try {
    r = await fetch(apiBase() + path, {
      method,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', Authorization: auth },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(12000),
    });
  } catch {
    throw new HttpError(502, 'Tidak bisa menghubungi Midtrans');
  }
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 || String(d.status_code) === '401') {
    throw new HttpError(502, 'Server key ditolak Midtrans (cek MIDTRANS_SERVER_KEY dan MIDTRANS_PRODUCTION)');
  }
  return d;
}

/** Docs Midtrans tidak menjamin URL gambar QR bisa dibuka tanpa server key,
    jadi gambarnya diambil di server lalu dikirim ke browser sebagai data URL. */
async function qrDataUrl(url) {
  try {
    const u = new URL(url);
    if (u.protocol !== 'https:' || !/(^|\.)midtrans\.com$/.test(u.hostname)) return null;
    const r = await fetch(u, { headers: { Authorization: authHeader() }, signal: AbortSignal.timeout(12000) });
    const type = (r.headers.get('content-type') || '').split(';')[0];
    if (!r.ok || !type.startsWith('image/')) return null;
    const buf = Buffer.from(await r.arrayBuffer());
    if (!buf.length || buf.length > 512 * 1024) return null;
    return `data:${type};base64,${buf.toString('base64')}`;
  } catch {
    return null;
  }
}

/** "2026-11-23 13:15:00" (WIB, tanpa zona) → ISO */
function wibToIso(s) {
  const m = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2})$/.exec(String(s || ''));
  return m ? new Date(`${m[1]}T${m[2]}+07:00`).toISOString() : null;
}

const newOrderId = () => `ALM-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

/** Buat transaksi QRIS baru. Nominal selalu dari server (HARGA_SESI), bukan dari browser. */
async function createCharge() {
  const amount = price();
  const orderId = newOrderId();
  if (isMock()) return mock.create(orderId, amount);

  const d = await call('/v2/charge', {
    method: 'POST',
    body: {
      payment_type: 'qris',
      transaction_details: { order_id: orderId, gross_amount: amount },
      item_details: [{ id: 'sesi-foto', price: amount, quantity: 1, name: 'Sesi foto almsyhbooth' }],
      qris: { acquirer: env('MIDTRANS_QRIS_ACQUIRER', 'gopay') || 'gopay' },
    },
  });
  if (String(d.status_code) !== '201') {
    throw new HttpError(502, `Midtrans menolak transaksi: ${d.status_message || 'tanpa keterangan'}`);
  }
  const actions = Array.isArray(d.actions) ? d.actions : [];
  const action = actions.find((a) => a.name === 'generate-qr-code') || actions.find((a) => /qr-code/.test(a.name || ''));
  if (!action || !action.url) throw new HttpError(502, 'Midtrans tidak mengirim gambar QR');
  return {
    orderId,
    amount,
    qrImage: (await qrDataUrl(action.url)) || action.url,
    qrUrl: isProduction() ? undefined : action.url, // untuk simulator sandbox
    expiresAt: wibToIso(d.expiry_time),
    sandbox: !isProduction(),
  };
}

const STATUS = {
  settlement: 'paid', capture: 'paid', pending: 'pending', expire: 'expired',
  cancel: 'failed', deny: 'failed', failure: 'failed', refund: 'failed', partial_refund: 'failed',
};

/** Status transaksi langsung dari Midtrans: pending | paid | expired | failed | notfound | invalid */
async function getStatus(orderId) {
  if (!ORDER_RE.test(orderId)) throw new HttpError(400, 'Nomor pesanan tidak valid');
  if (isMock()) return mock.status(orderId);

  const d = await call(`/v2/${orderId}/status`);
  if (String(d.status_code) === '404') return { orderId, status: 'notfound' };
  const ts = String(d.transaction_status || '').toLowerCase();
  if (!ts) throw new HttpError(502, `Respons Midtrans tidak dikenali: ${d.status_message || d.status_code || '-'}`);
  let status = STATUS[ts] || 'pending';
  // pesanan lain dari akun merchant yang sama tidak boleh dipakai membuka sesi
  if (status === 'paid' && (String(d.payment_type).toLowerCase() !== 'qris' || Math.round(parseFloat(d.gross_amount)) < price())) {
    status = 'invalid';
  }
  return { orderId, status, expiresAt: wibToIso(d.expiry_time), paidAt: wibToIso(d.settlement_time) };
}

// ---------- Gateway palsu (PEMBAYARAN_MOCK=1) untuk uji coba lokal ----------
const mockOrders = new Map();

function mockQr(seed) {
  const n = 25;
  const bits = crypto.createHash('sha512').update(seed).digest();
  const finder = (x, y) => [[0, 0], [n - 7, 0], [0, n - 7]].some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7);
  let cells = '';
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      if (finder(x, y)) continue;
      const i = y * n + x;
      if ((bits[i % bits.length] >> (i % 8)) & 1) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
    }
  }
  const eye = (x, y) => `<rect x="${x + 0.5}" y="${y + 0.5}" width="6" height="6" fill="none" stroke="#000"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${n + 4} ${n + 4}" shape-rendering="crispEdges">
<rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><g fill="#000">${cells}${eye(0, 0)}${eye(n - 7, 0)}${eye(0, n - 7)}</g>
<rect x="5" y="10" width="15" height="5" rx="1" fill="#e63946"/><text x="12.5" y="13.6" font-family="Arial,sans-serif" font-size="2.6" font-weight="700" fill="#fff" text-anchor="middle">UJI COBA</text></svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
}

const mock = {
  create(orderId, amount) {
    const secs = Number(env('PEMBAYARAN_MOCK_DETIK', '900')) || 900;
    const expiresAt = new Date(Date.now() + secs * 1000).toISOString();
    mockOrders.set(orderId, { status: 'pending', amount, expiresAt });
    return { orderId, amount, qrImage: mockQr(orderId), expiresAt, mock: true };
  },
  status(orderId) {
    const o = mockOrders.get(orderId);
    if (!o) return { orderId, status: 'notfound' };
    if (o.status === 'pending' && Date.parse(o.expiresAt) <= Date.now()) o.status = 'expired';
    return { orderId, status: o.status, expiresAt: o.expiresAt, paidAt: o.paidAt || null };
  },
  pay(orderId) {
    const o = mockOrders.get(orderId);
    if (!o || o.status !== 'pending') return false;
    o.status = 'paid';
    o.paidAt = new Date().toISOString();
    return true;
  },
};

// ---------- Helper respons ----------
function send(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

/** Body JSON kecil: pakai req.body (Vercel) atau baca stream (server-lokal.js). */
async function readJson(req, limit = 4096) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  if (typeof req.body === 'string') return JSON.parse(req.body || '{}');
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > limit) throw new HttpError(413, 'Data terlalu besar');
  }
  try {
    return raw ? JSON.parse(raw) : {};
  } catch {
    throw new HttpError(400, 'Data tidak valid');
  }
}

async function handle(res, fn) {
  try {
    await fn();
  } catch (err) {
    const known = err instanceof HttpError;
    if (!known || err.status >= 500) console.error('[pembayaran]', err && err.message);
    send(res, known ? err.status : 500, { error: known ? err.message : 'Terjadi kesalahan di server pembayaran' });
  }
}

module.exports = {
  createCharge,
  getStatus,
  isMock,
  mockPay: (orderId) => isMock() && ORDER_RE.test(orderId) && mock.pay(orderId),
  send,
  handle,
  readJson,
  HttpError,
  env,
};

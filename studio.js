'use strict';
// POST /api/studio  { order } | { pin } → kode template kartu (JavaScript)
//
// Template kartu (cara menggambar frame, kertas, hiasan tiap tema) TIDAK ada di folder public/,
// jadi browser sama sekali tidak punya "mesin" studio sebelum server memastikan sesi ini
// sudah dibayar lewat Midtrans atau dibuka operator dengan PIN. Membuka layar studio lewat
// DevTools tanpa langkah ini hanya menghasilkan kanvas kosong.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { getStatus, send, handle, readJson, HttpError, env } = require('./_lib/midtrans');

const FILES = ['templates.js', 'templates-retro.js', 'templates-jersey.js', 'templates-romance.js'];
let bundle = null;

function loadBundle() {
  if (bundle) return bundle;
  const dirs = [path.join(__dirname, '..', 'private', 'studio'), path.join(process.cwd(), 'private', 'studio')];
  const dir = dirs.find((d) => fs.existsSync(path.join(d, FILES[0])));
  if (!dir) throw new HttpError(500, 'Template studio tidak ditemukan di server (folder private/studio)');
  bundle = FILES.map((f) => `/* ${f} */\n${fs.readFileSync(path.join(dir, f), 'utf8')}`).join('\n;\n');
  return bundle;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sameText = (a, b) => crypto.timingSafeEqual(
  crypto.createHash('sha256').update(String(a)).digest(),
  crypto.createHash('sha256').update(String(b)).digest(),
);

async function authorize(body) {
  // Pembayaran dimatikan di server
  if (/^(0|false|tidak|no)$/i.test(env('PEMBAYARAN_AKTIF', 'true'))) return 'gratis';

  // QRIS Midtrans: status ditanyakan langsung ke Midtrans, bukan dipercaya dari browser
  if (body.order) {
    const s = await getStatus(String(body.order));
    if (s.status !== 'paid') throw new HttpError(402, 'Pesanan ini belum lunas');
    const hours = Number(env('SESI_BERLAKU_JAM', '6')) || 6;
    const paidAt = Date.parse(s.paidAt || '');
    if (paidAt && Date.now() - paidAt > hours * 3600e3) {
      throw new HttpError(403, 'Pembayaran ini sudah terlalu lama untuk membuka studio. Mulai sesi baru ya.');
    }
    return 'qris';
  }

  // PIN operator (bayar tunai / QRIS bermasalah). PIN hanya ada di server (OPERATOR_PIN).
  if (body.pin != null) {
    const pin = env('OPERATOR_PIN');
    if (!pin) throw new HttpError(403, 'PIN operator belum diatur di server (OPERATOR_PIN)');
    if (!sameText(String(body.pin).trim(), pin)) {
      await sleep(1000); // memperlambat tebak-tebakan PIN
      throw new HttpError(401, 'PIN salah');
    }
    return 'pin';
  }

  throw new HttpError(402, 'Sesi belum dibayar');
}

module.exports = (req, res) => handle(res, async () => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    send(res, 405, { error: 'Gunakan POST' });
    return;
  }
  const via = await authorize(await readJson(req));
  const code = loadBundle();
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Studio-Via', via);
  res.end(code);
});

/* =========================================================
   almsyhbooth — server lokal (Node 18+, tanpa dependensi)
   Melayani folder public/ + /api/qris, /api/status, /api/studio, sama seperti di Vercel.
   Folder private/ (template studio) tidak pernah dilayani sebagai file.

     node server-lokal.js              pakai Midtrans (isi .env dulu, lihat .env.example)
     node server-lokal.js --mock       uji coba tanpa Midtrans: ada tombol "Simulasi bayar",
                                       PIN operator uji coba 123456 kalau OPERATOR_PIN kosong
     node server-lokal.js --port=8080

   JANGAN ganti nama file ini menjadi server.js: Vercel akan mengira proyek ini aplikasi
   Node ("Detected Node") dan mematikan folder api/ (pembayaran & studio tidak jalan).
   ========================================================= */
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PUBLIC = path.join(ROOT, 'public');

// .env sederhana: KEY=nilai per baris (tidak menimpa env yang sudah ada)
for (const name of ['.env.local', '.env']) {
  let text = '';
  try { text = fs.readFileSync(path.join(ROOT, name), 'utf8'); } catch { continue; }
  for (const line of text.split(/\r?\n/)) {
    const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/i.exec(line);
    if (!m || line.trim().startsWith('#')) continue;
    const value = m[2].replace(/^(['"])(.*)\1$/, '$2');
    if (process.env[m[1]] === undefined) process.env[m[1]] = value;
  }
}
if (process.argv.includes('--mock')) {
  process.env.PEMBAYARAN_MOCK = '1';
  if (!process.env.OPERATOR_PIN) process.env.OPERATOR_PIN = '123456';
}
const portArg = process.argv.find((a) => a.startsWith('--port='));
const PORT = Number((portArg && portArg.split('=')[1]) || process.env.PORT || 5173);

const pay = require('./api/_lib/midtrans');
const routes = {
  '/api/qris': require('./api/qris'),
  '/api/status': require('./api/status'),
  '/api/studio': require('./api/studio'),
};

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2',
};

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  req.query = Object.fromEntries(url.searchParams);

  if (routes[url.pathname]) return routes[url.pathname](req, res);
  if (url.pathname === '/api/mock-bayar' && pay.isMock()) {
    if (req.method !== 'POST') return pay.send(res, 405, { error: 'Gunakan POST' });
    const ok = pay.mockPay(String(req.query.order || ''));
    return pay.send(res, ok ? 200 : 404, ok ? { ok: true } : { error: 'Pesanan uji coba tidak ditemukan / sudah selesai' });
  }
  if (url.pathname.startsWith('/api/')) return pay.send(res, 404, { error: 'Endpoint tidak ada' });

  // ---- file statis ----
  let rel;
  try { rel = decodeURIComponent(url.pathname); } catch { res.writeHead(400).end(); return; }
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.normalize(path.join(PUBLIC, rel));
  const inside = file.startsWith(PUBLIC + path.sep);
  const hidden = rel.split('/').some((seg) => seg.startsWith('.')); // .env, .git, .claude
  if (!inside || hidden) { res.writeHead(404).end('Tidak ditemukan'); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Tidak ditemukan'); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
}).listen(PORT, '127.0.0.1', () => {
  const mode = pay.isMock()
    ? 'UJI COBA (mock, tanpa Midtrans)'
    : process.env.MIDTRANS_SERVER_KEY
      ? `Midtrans ${/^(1|true|ya|yes)$/i.test(process.env.MIDTRANS_PRODUCTION || '') ? 'PRODUCTION (uang sungguhan)' : 'sandbox'}`
      : 'Midtrans belum diatur (MIDTRANS_SERVER_KEY kosong) → QRIS otomatis akan gagal';
  const pin = !process.env.OPERATOR_PIN
    ? 'belum diatur (isi OPERATOR_PIN)'
    : pay.isMock() ? `${process.env.OPERATOR_PIN} (uji coba)` : 'sudah diatur';
  console.log(`almsyhbooth jalan di http://localhost:${PORT}\nPembayaran: ${mode}\nPIN operator: ${pin}`);
});

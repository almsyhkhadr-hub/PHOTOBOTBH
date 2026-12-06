/* =========================================================
   almsyhbooth — pembayaran QRIS
   mode 'midtrans': server (folder api/) membuat QRIS dinamis per sesi lewat Midtrans,
                    browser mengecek statusnya, dan studio terbuka otomatis saat lunas.
   mode 'manual'  : QRIS statis, operator mengecek dana masuk lalu mengetik PIN.

   Di kedua mode, template kartu studio hanya dikirim server (/api/studio) setelah server
   sendiri memastikan pesanan lunas atau PIN operator benar. PIN tidak ada di file ini:
   PIN disimpan di server sebagai environment variable OPERATOR_PIN.
   ========================================================= */
(() => {
  'use strict';

  // ---------- PENGATURAN (ubah di sini) ----------
  const CONFIG = {
    aktif: true, // false = tanpa pembayaran (set juga PEMBAYARAN_AKTIF=false di server)
    mode: 'midtrans', // 'midtrans' (QRIS otomatis) atau 'manual' (QRIS statis + PIN)
    api: 'api', // alamat server pembayaran (api/qris, api/status, api/studio)
    intervalCek: 3, // detik antar-cek status pembayaran
    pinCadangan: true, // mode midtrans: operator tetap bisa membuka pakai PIN (bayar tunai / QRIS bermasalah)
    harga: 15000, // teks harga di layar. Nominal QRIS sebenarnya diatur server (HARGA_SESI), samakan angkanya
    qris: 'assets/img/qris.jpg', // QRIS statis: dipakai mode manual & cadangan kalau Midtrans bermasalah
    maksPercobaan: 5, // PIN salah sebanyak ini → form dikunci sebentar
    jedaKunci: 30, // detik
  };

  const timeout = () => (window.AbortSignal && AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined);

  async function send(url, opts) {
    try {
      return await fetch(url, { ...opts, cache: 'no-store', signal: timeout() });
    } catch {
      throw new Error('Server pembayaran tidak bisa dihubungi');
    }
  }

  async function fail(r, fallback) {
    const d = await r.json().catch(() => null);
    const err = new Error((d && d.error) || `${fallback} (HTTP ${r.status})`);
    err.status = r.status;
    return err;
  }

  async function request(url, opts = {}) {
    const r = await send(url, { ...opts, headers: { Accept: 'application/json' } });
    if (!r.ok) throw await fail(r, 'Server pembayaran tidak tersedia');
    const d = await r.json().catch(() => null);
    if (!d) throw new Error('Jawaban server pembayaran tidak valid');
    return d;
  }

  window.Payment = {
    config: CONFIG,
    rupiah: (n) => `Rp ${new Intl.NumberFormat('id-ID').format(n)}`,

    /** { orderId, amount, qrImage, expiresAt?, qrUrl?, sandbox?, mock? } */
    buatTransaksi: () => request(`${CONFIG.api}/qris`, { method: 'POST' }),
    /** { orderId, status: pending | paid | expired | failed | notfound | invalid } */
    cekTransaksi: (orderId) => request(`${CONFIG.api}/status?order=${encodeURIComponent(orderId)}`),
    /** hanya ada di `node server-lokal.js --mock` */
    simulasiBayar: (orderId) => request(`${CONFIG.api}/mock-bayar?order=${encodeURIComponent(orderId)}`, { method: 'POST' }),

    /** Kode template studio (JavaScript). cred = { order } | { pin } | {} (pembayaran mati).
        Error dengan .status 401 = PIN salah, 402 = belum lunas. */
    async bukaStudio(cred = {}) {
      const r = await send(`${CONFIG.api}/studio`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'text/javascript, application/json' },
        body: JSON.stringify(cred),
      });
      if (r.ok && (r.headers.get('content-type') || '').includes('javascript')) return r.text();
      throw await fail(r, 'Studio tidak bisa dibuka');
    },
  };
})();

'use strict';
// POST /api/qris → buat transaksi QRIS dinamis baru (nominal ditentukan server)
const { createCharge, send, handle } = require('./_lib/midtrans');

module.exports = (req, res) => handle(res, async () => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    send(res, 405, { error: 'Gunakan POST' });
    return;
  }
  send(res, 200, await createCharge());
});

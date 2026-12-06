'use strict';
// GET /api/status?order=ALM-... → status pembayaran langsung dari Midtrans
const { getStatus, send, handle } = require('./_lib/midtrans');

module.exports = (req, res) => handle(res, async () => {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    send(res, 405, { error: 'Gunakan GET' });
    return;
  }
  const order = String((req.query && req.query.order) || '');
  send(res, 200, await getStatus(order));
});

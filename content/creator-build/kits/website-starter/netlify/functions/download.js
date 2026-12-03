// Delivers what a customer paid for. You do not need to change this file.
//
// How it works: after payment, Stripe sends the customer to
//   /thank-you.html?session_id=...
// That page asks this function what was bought. The function asks Stripe
// whether the payment went through and which Payment Link was used, finds that
// link in site.json, and hands over the file (or the booking link for a service).
const fs = require('fs');
const path = require('path');
const { readSite, privateFile, offers, clean, stripe, json } = require('../lib/shop');

const DAYS = 30; // how long a download link keeps working after purchase

exports.handler = async (event) => {
  const q = event.queryStringParameters || {};
  const id = String(q.session_id || '');
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(id)) return json(400, { error: 'This link is missing its purchase code. Use the link from your thank-you page or receipt email.' });

  let session;
  try {
    session = await stripe(`checkout/sessions/${id}`);
  } catch (e) {
    if (e.code === 'nokey' || e.code === 'badkey') return json(500, { error: 'The shop is not connected to Stripe yet. Please email us and we will send your file.' });
    return json(404, { error: 'We could not find this purchase. Please email us and we will sort it out.' });
  }
  if (!['paid', 'no_payment_required'].includes(session.payment_status)) return json(402, { error: 'This payment has not gone through yet. Refresh in a minute.' });
  if (Date.now() / 1000 - session.created > DAYS * 86400) return json(410, { error: `Download links work for ${DAYS} days. Please email us for a new one.` });

  const site = readSite();
  let bought = [];
  if (session.payment_link) {
    const link = await stripe(`payment_links/${session.payment_link}`);
    bought = offers(site).filter((o) => o.stripeLink && clean(o.stripeLink) === clean(link.url));
  }
  if (!bought.length) return json(404, { error: 'Your payment went through, but we could not match it to a product. Please email us and we will send it right away.', email: site.business && site.business.email });

  // List mode: the thank-you page shows what was bought.
  if (!q.product) {
    return json(200, {
      name: (session.customer_details && session.customer_details.name) || '',
      items: bought.map((o) => ({
        id: o.id, name: o.name, kind: o.kind,
        download: o.kind === 'product' && o.file ? `/.netlify/functions/download?session_id=${id}&product=${encodeURIComponent(o.id)}` : null,
        booking: o.kind === 'service' ? o.bookingLink || null : null,
      })),
    });
  }

  // File mode: send the one file.
  const item = bought.find((o) => o.id === q.product && o.kind === 'product');
  if (!item || !item.file) return json(404, { error: 'That file is not part of this purchase.' });
  if (/^https?:\/\//i.test(item.file)) return { statusCode: 302, headers: { Location: item.file, 'Cache-Control': 'no-store' }, body: '' };
  const full = privateFile(item.file);
  if (!full) return json(404, { error: 'The file is missing from the shop. Please email us and we will send it.' });
  const types = { '.pdf': 'application/pdf', '.zip': 'application/zip', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.epub': 'application/epub+zip' };
  return {
    statusCode: 200,
    headers: { 'Content-Type': types[path.extname(full).toLowerCase()] || 'application/octet-stream', 'Content-Disposition': `attachment; filename="${path.basename(full)}"`, 'Cache-Control': 'no-store' },
    body: fs.readFileSync(full).toString('base64'),
    isBase64Encoded: true,
  };
};

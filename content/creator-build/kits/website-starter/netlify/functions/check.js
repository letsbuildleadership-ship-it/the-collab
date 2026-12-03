// Powers /setup-check.html: tells you, in plain words, what is connected and what is not.
// It never shows your secret key or your files.
const fs = require('fs');
const { readSite, privateFile, offers, stripe, json } = require('../lib/shop');

exports.handler = async () => {
  const rows = [];
  const add = (ok, label, fix) => rows.push({ ok, label, fix: ok ? '' : fix });

  let site;
  try { site = readSite(); add(true, 'Your settings file (site.json) reads correctly'); }
  catch (e) { add(false, 'Your settings file (site.json) has a mistake in it', 'Open site.json, copy all of it into Claude and ask: "Fix any JSON mistakes in this file and give me the whole file back." Paste the answer over the old file.'); return json(200, { rows }); }

  const b = site.business || {};
  add(!!b.name && b.name !== 'Example Studio', 'Your business name is set', 'In site.json, change "name" under "business" to your business name.');
  add(!!b.email && !/example\.com$/i.test(b.email), 'Your contact email is set', 'In site.json, change "email" under "business" to the email customers should write to.');

  const all = offers(site);
  add(all.length > 0, `You have ${all.length} product${all.length === 1 ? '' : 's'} or service${all.length === 1 ? '' : 's'} listed`, 'Add at least one product or service to site.json.');
  for (const o of all) {
    add(/^https:\/\/(buy\.stripe\.com|checkout\.stripe\.com)\//i.test(o.stripeLink || ''), `"${o.name}" has its Stripe payment link`, `In Stripe, open the Payment Link for "${o.name}", copy its address (it starts with https://buy.stripe.com/) and paste it into "stripeLink" for this item in site.json.`);
    if (o.kind === 'product') add(!!o.file && (/^https?:\/\//i.test(o.file) || !!privateFile(o.file)), `"${o.name}" has its file ready to deliver`, `Put the file in the private-files folder and write its exact name in "file" for this product (for example "guide.pdf"). Capital letters and spaces must match.`);
    if (o.kind === 'service') add(!!o.bookingLink, `"${o.name}" has a booking link`, `Paste your booking page (Calendly, Google Calendar booking, or a mailto: link) into "bookingLink" for this service.`);
  }

  if (!process.env.STRIPE_SECRET_KEY) {
    add(false, 'Stripe is connected to deliver purchases', 'In Netlify: Site configuration → Environment variables → Add a variable. Name: STRIPE_SECRET_KEY. Value: your Stripe restricted key (starts with rk_live_). Then Deploys → Trigger deploy.');
  } else {
    try {
      await stripe('payment_links?limit=1');
      const live = /^(sk|rk)_live_/.test(process.env.STRIPE_SECRET_KEY);
      add(true, `Stripe is connected to deliver purchases (${live ? 'live mode' : 'test mode'})`);
      if (!live) add(false, 'Stripe is in live mode', 'You are using a test key. When you are ready to take real payments, make a live restricted key and replace STRIPE_SECRET_KEY in Netlify.');
    } catch (e) {
      add(false, 'Stripe is connected to deliver purchases', 'Stripe did not accept the key. Make a new restricted key with two permissions set to Read: "Checkout Sessions" and "Payment Links". Paste it into STRIPE_SECRET_KEY in Netlify, then trigger a deploy.');
    }
  }
  return json(200, { rows, done: rows.every((r) => r.ok) });
};

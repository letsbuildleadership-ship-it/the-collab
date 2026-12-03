// Shared helpers for the two functions. You do not need to change this file.
const fs = require('fs');
const path = require('path');

// Netlify keeps site.json and private-files/ next to the functions. This finds them.
function root() {
  const tries = [process.env.LAMBDA_TASK_ROOT, process.cwd(), path.resolve(__dirname, '..', '..'), path.resolve(__dirname, '..', '..', '..')];
  for (const t of tries) if (t && fs.existsSync(path.join(t, 'site.json'))) return t;
  return process.cwd();
}

function readSite() {
  return JSON.parse(fs.readFileSync(path.join(root(), 'site.json'), 'utf8'));
}

function privateFile(name) {
  const safe = path.basename(String(name || ''));
  const full = path.join(root(), 'private-files', safe);
  return safe && fs.existsSync(full) ? full : null;
}

// Every product and service that can be bought, in one list.
function offers(site) {
  return [...(site.products || []).map((p) => ({ ...p, kind: 'product' })), ...(site.services || []).map((s) => ({ ...s, kind: 'service' }))];
}

const clean = (u) => String(u || '').trim().replace(/[?#].*$/, '').replace(/\/+$/, '').toLowerCase();

async function stripe(pathname) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw Object.assign(new Error('STRIPE_SECRET_KEY is not set in Netlify.'), { code: 'nokey' });
  const res = await fetch(`https://api.stripe.com/v1/${pathname}`, { headers: { Authorization: `Bearer ${key}` } });
  const body = await res.json();
  if (!res.ok) throw Object.assign(new Error((body.error && body.error.message) || `Stripe answered ${res.status}`), { code: res.status === 401 || res.status === 403 ? 'badkey' : 'stripe', status: res.status });
  return body;
}

const json = (status, body) => ({ statusCode: status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(body) });

module.exports = { readSite, privateFile, offers, clean, stripe, json };

// The Website Starter Kit sold in The Website Build Lab: a customer's copy must
// sell and deliver end to end. Stripe is mocked; everything else runs as shipped.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const KIT = path.join(__dirname, '..', 'content', 'creator-build', 'kits', 'website-starter');

function freshCopy() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-'));
  fs.cpSync(KIT, dir, { recursive: true });
  const site = JSON.parse(fs.readFileSync(path.join(dir, 'site.json'), 'utf8'));
  site.business.name = 'Rivera Ceramics';
  site.business.email = 'hello@riveraceramics.com';
  site.products[0].stripeLink = 'https://buy.stripe.com/test_guide123';
  site.products = site.products.slice(0, 1);
  site.services = [{ id: 'consult', name: 'Studio Consultation', oneLine: 'One session.', price: '$90', stripeLink: 'https://buy.stripe.com/test_consult456', bookingLink: 'https://calendly.com/rivera/consult' }];
  fs.writeFileSync(path.join(dir, 'site.json'), JSON.stringify(site, null, 2));
  fs.writeFileSync(path.join(dir, 'private-files', 'pricing-guide.pdf'), '%PDF-1.4 test file');
  return dir;
}

function load(dir, name) {
  for (const k of Object.keys(require.cache)) if (k.startsWith(dir)) delete require.cache[k];
  process.env.LAMBDA_TASK_ROOT = dir;
  return require(path.join(dir, 'netlify', 'functions', `${name}.js`)).handler;
}

function mockStripe(sessions) {
  const links = { plink_guide: 'https://buy.stripe.com/test_guide123', plink_consult: 'https://buy.stripe.com/test_consult456', plink_other: 'https://buy.stripe.com/test_other' };
  global.fetch = async (url) => {
    const u = String(url);
    const reply = (status, body) => ({ ok: status < 300, status, json: async () => body });
    if (u.includes('/payment_links?')) return reply(200, { data: [] });
    const pl = u.match(/payment_links\/(\w+)/);
    if (pl) return links[pl[1]] ? reply(200, { id: pl[1], url: links[pl[1]] }) : reply(404, { error: { message: 'no link' } });
    const cs = u.match(/checkout\/sessions\/(\w+)/);
    if (cs) return sessions[cs[1]] ? reply(200, sessions[cs[1]]) : reply(404, { error: { message: 'no session' } });
    return reply(404, {});
  };
}

const now = () => Math.floor(Date.now() / 1000);
const SESSIONS = {
  cs_test_paid: { id: 'cs_test_paid', payment_status: 'paid', created: now(), payment_link: 'plink_guide', customer_details: { name: 'Ana Rivera' } },
  cs_test_consult: { id: 'cs_test_consult', payment_status: 'paid', created: now(), payment_link: 'plink_consult', customer_details: { name: 'Ana Rivera' } },
  cs_test_unpaid: { id: 'cs_test_unpaid', payment_status: 'unpaid', created: now(), payment_link: 'plink_guide' },
  cs_test_old: { id: 'cs_test_old', payment_status: 'paid', created: now() - 40 * 86400, payment_link: 'plink_guide' },
  cs_test_other: { id: 'cs_test_other', payment_status: 'paid', created: now(), payment_link: 'plink_other' },
};
const body = (r) => JSON.parse(r.body);

test('the setup check names every missing connection in plain words', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-'));
  fs.cpSync(KIT, dir, { recursive: true });
  delete process.env.STRIPE_SECRET_KEY;
  const r = body(await load(dir, 'check')({}));
  assert.equal(r.done, false);
  const bad = r.rows.filter((x) => !x.ok);
  assert.ok(bad.some((x) => /business name/.test(x.label)));
  assert.ok(bad.some((x) => /Stripe payment link/.test(x.label)));
  assert.ok(bad.some((x) => /Stripe is connected/.test(x.label) && /STRIPE_SECRET_KEY/.test(x.fix)));
  for (const x of bad) assert.ok(x.fix.length > 20, `${x.label} tells the customer how to fix it`);
});

test('a finished kit shows every line green in live mode', async () => {
  const dir = freshCopy();
  process.env.STRIPE_SECRET_KEY = 'rk_live_example';
  mockStripe(SESSIONS);
  const r = body(await load(dir, 'check')({}));
  assert.deepEqual(r.rows.filter((x) => !x.ok), []);
  assert.equal(r.done, true);
});

test('a paid customer sees their purchase and downloads the file', async () => {
  const dir = freshCopy();
  process.env.STRIPE_SECRET_KEY = 'rk_test_example';
  mockStripe(SESSIONS);
  const dl = load(dir, 'download');
  const list = body(await dl({ queryStringParameters: { session_id: 'cs_test_paid' } }));
  assert.equal(list.items.length, 1);
  assert.equal(list.items[0].name, 'The Creator Pricing Guide');
  const file = await dl({ queryStringParameters: { session_id: 'cs_test_paid', product: 'pricing-guide' } });
  assert.equal(file.statusCode, 200);
  assert.equal(Buffer.from(file.body, 'base64').toString(), '%PDF-1.4 test file');
  assert.match(file.headers['Content-Disposition'], /pricing-guide\.pdf/);
});

test('a service purchase leads to the booking link', async () => {
  const dir = freshCopy();
  process.env.STRIPE_SECRET_KEY = 'rk_test_example';
  mockStripe(SESSIONS);
  const list = body(await load(dir, 'download')({ queryStringParameters: { session_id: 'cs_test_consult' } }));
  assert.equal(list.items[0].booking, 'https://calendly.com/rivera/consult');
  assert.equal(list.items[0].download, null);
});

test('files stay locked without a matching paid purchase', async () => {
  const dir = freshCopy();
  process.env.STRIPE_SECRET_KEY = 'rk_test_example';
  mockStripe(SESSIONS);
  const dl = load(dir, 'download');
  assert.equal((await dl({ queryStringParameters: { session_id: 'cs_test_unpaid', product: 'pricing-guide' } })).statusCode, 402);
  assert.equal((await dl({ queryStringParameters: { session_id: 'cs_test_old', product: 'pricing-guide' } })).statusCode, 410);
  assert.equal((await dl({ queryStringParameters: { session_id: 'cs_test_other', product: 'pricing-guide' } })).statusCode, 404);
  assert.equal((await dl({ queryStringParameters: { session_id: 'cs_test_consult', product: 'pricing-guide' } })).statusCode, 404);
  assert.equal((await dl({ queryStringParameters: { session_id: 'cs_test_nope', product: 'pricing-guide' } })).statusCode, 404);
  assert.equal((await dl({ queryStringParameters: { session_id: '../../site.json' } })).statusCode, 400);
});

test('paid files are never in the published folder', () => {
  const toml = fs.readFileSync(path.join(KIT, 'netlify.toml'), 'utf8');
  assert.match(toml, /publish = "public"/);
  assert.ok(!fs.existsSync(path.join(KIT, 'public', 'private-files')));
  const contact = fs.readFileSync(path.join(KIT, 'public', 'contact.html'), 'utf8');
  assert.match(contact, /data-netlify="true"/);
});

const test = require('node:test');
const assert = require('node:assert/strict');
const pricing = require('../netlify/functions/lib/pricing');

test('every one-time product has a unique stripe_price_id, payment_link, and pdf_file', () => {
  const seenPrices = new Set();
  const seenLinks = new Set();
  for (const p of pricing.registry.products) {
    assert.ok(p.key, `product missing key: ${JSON.stringify(p)}`);
    assert.ok(p.pdf_file, `${p.key} missing pdf_file`);
    // a new product can ship with its Stripe price and link still to be pasted in; flagged stripe_pending, never sold until set
    if (p.stripe_pending) { assert.ok(!p.stripe_price_id && !p.payment_link, `${p.key}: remove stripe_pending once Stripe is set`); continue; }
    assert.ok(p.stripe_price_id, `${p.key} missing stripe_price_id`);
    assert.ok(p.payment_link, `${p.key} missing payment_link`);
    assert.ok(!seenPrices.has(p.stripe_price_id), `duplicate price id on ${p.key}`);
    assert.ok(!seenLinks.has(p.payment_link), `duplicate payment link on ${p.key}`);
    seenPrices.add(p.stripe_price_id);
    seenLinks.add(p.payment_link);
  }
  assert.equal(pricing.registry.products.length, 49, 'expected 14 leadership phase products + 10 Enterprise Leadership Infrastructure products + 12 creator infrastructure products + 9 Creator Business Build parts + 4 founders tiers');
});

test('keyForPriceId resolves every registered price back to its product/membership key', () => {
  for (const p of pricing.registry.products.filter((x) => !x.stripe_pending)) {
    assert.equal(pricing.keyForPriceId(p.stripe_price_id), p.key);
  }
  for (const m of pricing.registry.memberships) {
    for (const plan of m.plans) {
      assert.equal(pricing.keyForPriceId(plan.stripe_price_id), m.key);
    }
  }
});

test('unknown price id resolves to null (safe to ignore in webhook)', () => {
  assert.equal(pricing.keyForPriceId('price_does_not_exist'), null);
});

test('membership grants the infrastructure roadmap bonus; library-card too', () => {
  assert.deepEqual(pricing.grantsForKey('membership'), ['infrastructure-roadmap']);
  assert.deepEqual(pricing.grantsForKey('library-card'), ['infrastructure-roadmap']);
  assert.deepEqual(pricing.grantsForKey('journal'), []);
});

test('Membership unlocks the full one-time catalog; Library Card and Journal do not', () => {
  // c281057 ("fix Membership to unlock full catalog on the dashboard") is the
  // latest deliberate decision on this — Membership is the flagship, central
  // ecosystem and grants every IV Phases + Creator Infrastructure product.
  // Library Card and Journal are narrower add-ons and stay locked-catalog.
  assert.equal(pricing.unlocksCatalog('membership'), true);
  assert.equal(pricing.unlocksCatalog('library-card'), false);
  assert.equal(pricing.unlocksCatalog('journal'), false);
});

test('allCatalogProductKeys returns all one-time products (14 leadership IV-phase + 10 Enterprise Leadership Infrastructure + 12 creator infrastructure + 9 Creator Business Build parts + 4 Founders tiers)', () => {
  const keys = pricing.allCatalogProductKeys();
  assert.equal(keys.length, 49);
  assert.ok(keys.includes('strength-map'));
  assert.ok(keys.includes('legacy-architecture'));
  assert.ok(keys.includes('friends-family'));
  assert.ok(keys.includes('premium-friends-family'));
  assert.ok(keys.includes('founder'));
  assert.ok(keys.includes('creator-identity-map'));
  assert.ok(keys.includes('creator-legacy-architecture'));
  assert.ok(keys.includes('creator-website-blueprint'));
});

test('Creator Website Blueprint is $100, delivered as a PDF, and kept off the public path', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  const entry = pricing.entryForKey('creator-website-blueprint');
  assert.equal(entry.price_display, '$100');
  assert.equal(pricing.keyForPriceId(entry.stripe_price_id), 'creator-website-blueprint');
  assert.ok(fs.existsSync(path.join(root, 'content', 'library', entry.pdf_file)), 'PDF exists for the download function');
  assert.match(fs.readFileSync(path.join(root, 'netlify.toml'), 'utf8'), /from = "\/content\/library\/creator-website-blueprint\.pdf"[\s\S]*?force = true/);
});

test('bonus product infrastructure-roadmap resolves via entryForKey', () => {
  const entry = pricing.entryForKey('infrastructure-roadmap');
  assert.equal(entry.kind, 'bonus');
  assert.equal(entry.pdf_file, 'infrastructure-roadmap.pdf');
});

test('Blueprint series resolves for webhook/download but is excluded from the IV Phases catalog', () => {
  for (const p of pricing.registry.blueprint_series) {
    assert.equal(pricing.keyForPriceId(p.stripe_price_id), p.key);
    assert.equal(pricing.entryForKey(p.key).kind, 'blueprint');
  }
  const catalogKeys = pricing.allCatalogProductKeys();
  for (const p of pricing.registry.blueprint_series) {
    assert.ok(!catalogKeys.includes(p.key), `${p.key} should not appear in the upsell catalog`);
  }
  assert.equal(pricing.registry.blueprint_series.length, 6);
});

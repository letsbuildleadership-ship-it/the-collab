// The Co.LLab™ Enterprise runs on its own: purchase -> tools + welcome steps + owner notice;
// roster adds -> each person's access + email; daily step emails by phase and tier.
const test = require('node:test');
const assert = require('node:assert/strict');

const storePath = require.resolve('../netlify/functions/lib/store');
const fakeStore = require('./lib/fake-store');
require.cache[storePath] = { id: storePath, filename: storePath, loaded: true, exports: fakeStore };

const mailer = require('../netlify/functions/lib/mailer');
const sent = [];
mailer._setTransportForTests({ sendMail: async (m) => { sent.push(m); return { messageId: 'x' }; } });

const pricing = require('../netlify/functions/lib/pricing');
const membershipStatus = require('../netlify/functions/lib/membership-status');
const { fulfillCheckoutSession } = require('../netlify/functions/lib/fulfill');
const { sendEnterpriseWelcome } = require('../netlify/functions/lib/enterprise-welcome');
const team = require('../netlify/functions/enterprise-team');
const stepsFn = require('../netlify/functions/enterprise-steps');

const tier = (k) => pricing.registry.enterprise_tiers.find((t) => t.key === k);
const session = (id, k, created = Date.UTC(2026, 10, 1)) => ({ id, customer_details: { email: 'lead@example.com', name: 'Lee Lead' }, amount_total: 500000, currency: 'usd', created: Math.floor(created / 1000), livemode: true });
const call = async (token, method, body) => {
  const res = await team.handler({ httpMethod: method, headers: { cookie: `collab_token=${token}`, authorization: `Bearer ${token}` }, body: body ? JSON.stringify(body) : undefined });
  return { status: res.statusCode, data: JSON.parse(res.body) };
};

test.beforeEach(() => { fakeStore.reset(); sent.length = 0; });

test('every tier integrates all four phases: all 10 tools, every phase email', () => {
  assert.deepEqual(pricing.registry.enterprise_tiers.map((t) => pricing.enterpriseGrantKeysFor(t.key).length), [10, 10, 10, 10]);
  assert.ok(pricing.registry.enterprise_tiers.every((t) => t.phases === 4));
});

test('purchase grants the tools, sends welcome steps and an owner notice, once', async () => {
  const s = session('cs_ent_1', 'enterprise-assessment');
  const result = await fulfillCheckoutSession(s, [tier('enterprise-assessment').stripe_price_id]);
  const keys = membershipStatus.effectiveEntitlements(result.record);
  for (const k of pricing.enterpriseGrantKeysFor('enterprise-assessment')) assert.ok(keys.includes(k), k);
  assert.equal(result.record.enterprise.people, 10);
  await sendEnterpriseWelcome(result, s);
  await sendEnterpriseWelcome(result, s);
  assert.equal(sent.filter((m) => /Welcome to The Co.LLab™ Enterprise/.test(m.subject)).length, 1);
  assert.match(sent[0].text, /^1\. /m);
  assert.ok(sent.some((m) => /New Enterprise purchase/.test(m.subject)));
});

test('the purchaser adds people by email: each gets access and an email; the tier limit holds; removal ends access', async () => {
  const s = session('cs_ent_2', 'enterprise-assessment');
  const { record } = await fulfillCheckoutSession(s, [tier('enterprise-assessment').stripe_price_id]);
  const add = await call(record.token, 'POST', { action: 'add', emails: ['a@example.com', 'b@example.com'] });
  assert.equal(add.status, 200, JSON.stringify(add.data));
  assert.equal(add.data.members.length, 2);
  assert.equal(sent.filter((m) => /added you to The Co.LLab™ Enterprise/.test(m.subject)).length, 2);
  const a = await fakeStore.getCustomerByToken(await fakeStore.getTokenByEmail('a@example.com'));
  assert.ok(membershipStatus.effectiveEntitlements(a).includes('eli-leadership-bench-assessment'));
  const tooMany = await call(record.token, 'POST', { action: 'add', emails: Array.from({ length: 9 }, (_, i) => `x${i}@example.com`) });
  assert.equal(tooMany.status, 409);
  await call(record.token, 'POST', { action: 'remove', email: 'a@example.com' });
  const a2 = await fakeStore.getCustomerByToken(a.token);
  assert.ok(!membershipStatus.effectiveEntitlements(a2).includes('eli-leadership-bench-assessment'));
});

test('step emails: every tier gets all four phases; renewal only for terms that end', async () => {
  const day = 86400000;
  const start = Date.UTC(2026, 0, 1);
  const a = (await fulfillCheckoutSession(session('cs_a', 'x', start), [tier('enterprise-assessment').stripe_price_id])).record;
  const keysAt = (r, d) => stepsFn.dueSteps(r.enterprise, start + d * day).map((x) => x.key);
  assert.deepEqual(keysAt(a, 200).filter((k) => k.startsWith('phase')), ['phase-1', 'phase-2', 'phase-3', 'phase-4']);
  assert.ok(keysAt(a, 340).includes('renewal'));
  fakeStore.reset();
  const d = (await fulfillCheckoutSession(session('cs_d', 'x', start), [tier('enterprise-preservation').stripe_price_id])).record;
  assert.deepEqual(keysAt(d, 200).filter((k) => k.startsWith('phase')), ['phase-1', 'phase-2', 'phase-3', 'phase-4']);
  assert.ok(!keysAt(d, 5000).includes('renewal'));
  assert.ok(await stepsFn.sendStep(d, 'phase-2'));
  assert.match(sent.at(-1).subject, /Phase II/);
  assert.match(sent.at(-1).text, /calendly\.com/);
});

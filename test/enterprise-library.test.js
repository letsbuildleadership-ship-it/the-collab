// The .LLab Enterprise Systems Library™: established methods inside The IV Phases™, seven tools,
// open quests that free accounts can work, and IP matched to each member's weakest phase.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');

const storePath = require.resolve('../netlify/functions/lib/store');
const fakeStore = require('./lib/fake-store');
require.cache[storePath] = { id: storePath, filename: storePath, loaded: true, exports: fakeStore };

const mailer = require('../netlify/functions/lib/mailer');
const { quests, publicQuest, outcomeFor } = require('../netlify/functions/lib/quests');
const signup = require('../netlify/functions/signup');
const quest = require('../netlify/functions/quest');
const me = require('../netlify/functions/me');

const lib = require('../content/enterprise-library.json');
const pricing = require('../content/pricing.json');
const page = fs.readFileSync('pages/enterprise-systems-library.html', 'utf8');
const main = page.slice(page.indexOf('<main>'), page.indexOf('</main>'));
const keys = new Set(pricing.products.map((p) => p.key));

test.beforeEach(() => { fakeStore.reset(); mailer._setTransportForTests({ sendMail: async () => {} }); });
test.afterEach(() => mailer._setTransportForTests(null));

async function member(email, { membership = false } = {}) {
  await signup.handler({ httpMethod: 'POST', headers: {}, body: JSON.stringify({ email, password: 'free-pass-1' }) });
  const token = await fakeStore.getTokenByEmail(email);
  const r = await fakeStore.getCustomerByToken(token);
  r.emailVerified = true;
  if (membership) r.memberships = { membership: { status: 'active', interval: 'month', subscriptionId: `sub_${email}`, currentPeriodEnd: null } };
  await fakeStore.saveCustomer(r);
  return token;
}
const fn = (h, token, method, body, qs) => h.handler({ httpMethod: method, headers: { cookie: `collab_token=${token}` }, queryStringParameters: qs || {}, body: body ? JSON.stringify(body) : undefined });
// Phase II rated 1, every other phase 5: Phase II is where the member has the most to build.
const answers = (q) => {
  const a = {};
  q.nodes.forEach((n) => { a[n.id] = n.type === 'scale' ? (n.phase === 1 ? 1 : 5) : 'Our operations lead owns this, reviewed every week, by March.'; });
  a.commit = 'I will brief the leadership team on Monday and our COO owns it by Friday.';
  return a;
};

test('the architecture keeps its order: Omnidirectional Enterprise™, The IV Phases™, the methods, then value and legacy', () => {
  assert.deepEqual(lib.layers.map((l) => l.name), ['Omnidirectional Enterprise™', 'The IV Phases™ of Leadership Infrastructure™', 'Methodology Integration Layer', 'Enterprise Value & Legacy']);
  assert.deepEqual(lib.layers.map((l) => l.ours), [true, true, false, true], 'only the methodology layer is third-party');
  assert.deepEqual(lib.phases.map((p) => p.name), ['Foundations', 'Infrastructure Planning & Management', 'Internal Operating Systems', 'Preservation']);
});

test('all ten methodologies are mapped to the phases they serve', () => {
  const at = (k) => lib.phases.map((p, i) => (p.methods.includes(k) ? i : -1)).filter((i) => i >= 0);
  assert.deepEqual(at('systems-thinking'), [0]);
  assert.deepEqual(at('agile'), [0, 2]);
  for (const k of ['itil', 'cobit', 'lean', 'change-management']) assert.deepEqual(at(k), [1], k);
  for (const k of ['devops', 'six-sigma', 'okrs']) assert.deepEqual(at(k), [2], k);
  assert.deepEqual(at('knowledge-management'), [3]);
  assert.equal(lib.methodologies.length, 10);
});

test('third-party methods are attributed and never claimed; no certification is offered', () => {
  assert.match(main, /ITIL® is a registered trademark of AXELOS Limited/);
  assert.match(main, /COBIT® is a registered trademark of ISACA/);
  assert.match(main, /Six Sigma is a trademark of Motorola/);
  assert.match(main, /not affiliated with, endorsed by or accredited by/);
  assert.match(main, /offers no certification/);
  for (const m of lib.methodologies) assert.ok(!/™/.test(m.name), `${m.name} carries no Co.LLab™ mark`);
  assert.ok(!/\b(certified|accredited partner|official partner|guarantee|roi\b|return on)/i.test(main.replace(/not affiliated with, endorsed by or accredited by/, '')), 'no invented claims');
});

test('seven tools; the public card states the purpose, the method, inputs and criteria open inside the tool', () => {
  assert.equal(lib.tools.length, 7);
  for (const t of lib.tools) {
    const card = main.slice(main.indexOf(`id="${t.key}"`), main.indexOf('</article>', main.indexOf(`id="${t.key}"`)));
    assert.ok(card.length > 100, `${t.key} on the page`);
    assert.ok(card.includes('<dt>Purpose</dt>'), `${t.key}: Purpose`);
    for (const f of ['methodology', 'inputs', 'criteria', 'guidance']) assert.ok(t[f] && t[f].length, `${t.key}: ${f} kept in the source`);
    if (!t.existing) assert.ok(quests.get(t.key).intro.includes(t.methodology) && quests.get(t.key).intro.includes(t.criteria), `${t.key}: method and criteria inside the tool`);
    for (const k of t.related) assert.ok(keys.has(k), `${t.key}: related ${k} is a real product`);
  }
});

test('the Leadership Infrastructure Diagnostic is the existing product, not a copy; the six new tools are open library quests', () => {
  const d = lib.tools.find((t) => t.key === 'diagnostic');
  assert.ok(d.existing && keys.has('diagnostic'));
  assert.ok(main.includes('href="all-products.html#ip-diagnostic"'), 'links to its Look inside');
  for (const t of lib.tools.filter((x) => !x.existing)) {
    const q = quests.get(t.key);
    assert.ok(q && q.open && q.library, `${t.key} is an open library quest`);
    assert.deepEqual([0, 1, 2, 3].map((p) => q.nodes.filter((n) => n.phase === p).length), [3, 3, 3, 3], `${t.key} balanced across The IV Phases™`);
    assert.deepEqual(q.nodes.map((n) => n.prompt), t.nodes.map((n) => n[2]), `${t.key} matches its source (rebuild the library)`);
    assert.equal(q.guide.length, 4);
    assert.ok(main.includes(`href="quest.html?key=${t.key}"`));
    const pub = publicQuest(q);
    assert.ok(pub.methods.length && pub.related.every((r) => r.href === `all-products.html#ip-${r.key}`));
  }
  for (const l of pricing.memberships.flatMap((m) => m.plans.map((p) => p.payment_link))) assert.ok(!page.includes(l), 'purchasing stays on the existing pages');
});

test('recommendations come from the member\'s own answers: the weakest phase comes first', () => {
  const q = quests.get('lib-operational-performance');
  const o = outcomeFor(q, answers(q), 'full');
  assert.ok(o.recommendedIp.length >= 1 && o.recommendedIp.length <= 3);
  assert.equal(o.recommendedIp[0].phase, 'Phase II · Infrastructure Planning & Management');
  assert.match(o.recommendedIp[0].reason, /\d+ working and \d+ to build in your answers/);
});

test('a free account works a library quest and gets the Snapshot with one next IP; Membership gets the analysis and matched IP', async () => {
  const q = quests.get('lib-knowledge-preservation');
  const free = await member('lib-free@example.com');
  const r = JSON.parse((await fn(quest, free, 'POST', { key: q.key, answers: answers(q), complete: true })).body);
  assert.equal(r.analysisLocked, true);
  assert.ok(r.preview.nextIp && keys.has(r.preview.nextIp.key));
  assert.equal(r.preview.improvements, undefined, 'the build list stays with Membership');
  const view = JSON.parse((await fn(me, free, 'GET')).body);
  assert.equal(view.openQuests.filter((o) => o.library).length, 6);

  const paid = await member('lib-member@example.com', { membership: true });
  const done = JSON.parse((await fn(quest, paid, 'POST', { key: q.key, answers: answers(q), complete: true })).body);
  assert.equal(done.saved.status, 'done');
  assert.ok(done.saved.outcome.recommendedIp.length && done.saved.outcome.improvements.length);
  const pdf = await fn(quest, paid, 'GET', null, { key: q.key, pdf: '1' });
  assert.equal(pdf.statusCode, 200);
});

test('the library is reached from The .LLab™ home, the shop, the portal and the glossary', () => {
  assert.match(fs.readFileSync('pages/products.html', 'utf8'), /id="methodologies"[\s\S]*enterprise-systems-library\.html/);
  assert.match(fs.readFileSync('pages/all-products.html', 'utf8'), /href="enterprise-systems-library\.html"/);
  assert.match(fs.readFileSync('js/account.js', 'utf8'), /enterprise-systems-library\.html/);
  assert.match(fs.readFileSync('pages/glossary.html', 'utf8'), /id="methodology-integration-layer"/);
  assert.match(fs.readFileSync('sitemap.xml', 'utf8'), /enterprise-systems-library\.html/);
});

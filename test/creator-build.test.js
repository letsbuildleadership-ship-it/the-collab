// The .LLab Creator Business Build™: structure, the A–Y ten-part step format,
// server-side access (public Start Here; everything else needs a catalog
// membership or the owner session), downloads, and the legal/ethical guardrails.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');

const storePath = require.resolve('../netlify/functions/lib/store');
const fakeStore = require('./lib/fake-store');
require.cache[storePath] = { id: storePath, filename: storePath, loaded: true, exports: fakeStore };

const mailer = require('../netlify/functions/lib/mailer');
const signup = require('../netlify/functions/signup');
const fn = require('../netlify/functions/creator-build');
const cb = require('../netlify/functions/lib/creator-build');
const adminAuth = require('../netlify/functions/lib/admin-auth');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const allSources = () => [
  ...cb.DOCS.filter((d) => !d.generated).map((d) => [d.id, cb.readSource('doc', d.id)]),
  ...cb.index.resources.map((r) => [r.id, cb.readSource('resource', r.id)]),
];

test.beforeEach(() => { fakeStore.reset(); mailer._setTransportForTests({ sendMail: async () => {} }); });
test.afterEach(() => mailer._setTransportForTests(null));

async function account(email, membership) {
  await signup.handler({ httpMethod: 'POST', headers: {}, body: JSON.stringify({ email, password: 'free-pass-1' }) });
  const token = await fakeStore.getTokenByEmail(email);
  const r = await fakeStore.getCustomerByToken(token);
  r.emailVerified = true;
  if (membership) r.memberships = { membership };
  await fakeStore.saveCustomer(r);
  return token;
}
const get = (qs, cookie) => fn.handler({ httpMethod: 'GET', headers: cookie ? { cookie } : {}, queryStringParameters: qs });
const body = (res) => JSON.parse(res.body);

test('the collection has the ten required sections, every document and all 25 resources', () => {
  assert.deepEqual(cb.index.sections.map((s) => s.id), ['start', 'oe', 'phase-1', 'phase-2', 'phase-3', 'phase-4', 'methods', 'toolkit', 'lab', 'library']);
  for (const d of cb.DOCS) if (!d.generated) assert.ok(cb.readSource('doc', d.id), `doc ${d.id} has a source`);
  const nums = cb.index.resources.map((r) => r.number);
  assert.deepEqual(nums, Array.from({ length: 25 }, (_, i) => i + 1));
  for (const r of cb.index.resources) {
    assert.ok(cb.readSource('resource', r.id), `resource ${r.id} exists`);
    assert.ok(cb.docById(r.doc), `resource ${r.id} is connected to a guide`);
    assert.match(r.phase, /^Phase (I|II|III|IV)$/);
  }
  for (const m of ['m-itil', 'm-six-sigma', 'm-devops', 'm-agile', 'm-project-change']) assert.ok(cb.docById(m));
  for (const w of ['w-model-a', 'w-model-b']) assert.ok(cb.docById(w));
});

test('Steps A to Y each appear once, in a guide, with all ten parts in order', () => {
  const parts = ['Objective', 'Required information', 'Required documents', 'Recommended platform', 'Direct application link', 'Step-by-step instructions', 'Configuration requirements', 'Connections to other systems', 'Verification procedure', 'Completion deliverable'];
  const found = {};
  for (const [id, src] of allSources()) {
    const chunks = src.split(/\n(?=### )/);
    for (const c of chunks) {
      const m = c.match(/^### Step ([A-Y]) · /);
      if (!m) continue;
      assert.ok(!found[m[1]], `Step ${m[1]} appears once`);
      found[m[1]] = id;
      let at = -1;
      for (const p of parts) {
        const i = c.indexOf(`**${p}:**`);
        assert.ok(i > at, `Step ${m[1]} (${id}) has "${p}" in order`);
        at = i;
      }
    }
  }
  assert.equal(Object.keys(found).sort().join(''), 'ABCDEFGHIJKLMNOPQRSTUVWXY');
  // The roadmap lists all 25 steps and links each to the guide that holds it.
  const roadmap = cb.readSource('doc', 'start-roadmap');
  for (const [step, doc] of Object.entries(found)) assert.match(roadmap, new RegExp(`\\| ${step} \\|[^\\n]*\\(doc:${doc}\\)`), `roadmap links Step ${step} to ${doc}`);
});

test('every internal link resolves and every external link is https', () => {
  for (const [id, src] of allSources()) {
    for (const m of src.matchAll(/\]\((doc|res):([a-z0-9-]+)\)/g)) {
      assert.ok(m[1] === 'doc' ? cb.docById(m[2]) : cb.resourceById(m[2]), `${id}: ${m[1]}:${m[2]}`);
    }
    assert.ok(!/http:\/\//.test(src), `${id}: no plain http links`);
    for (const m of src.matchAll(/\]\(([a-z-]+\.html)/g)) assert.ok(fs.existsSync(path.join(root, 'pages', m[1])), `${id}: ${m[1]} exists`);
  }
});

test('visitors read Start Here; everything else is refused without a membership', async () => {
  const toc = await get({ toc: '1' });
  assert.equal(toc.statusCode, 200);
  assert.equal(body(toc).viewer.unlocked, false);
  assert.ok(body(toc).sections.every((s) => s.docs.every((d) => d.public || d.locked)));
  assert.ok(!toc.body.includes('Step-by-step instructions'), 'the contents never carry protected text');

  for (const d of cb.index.sections[0].docs) assert.equal((await get({ doc: d.id })).statusCode, 200, d.id);
  const locked = await get({ doc: 'p1-legal-admin' });
  assert.equal(locked.statusCode, 401);
  assert.ok(!locked.body.includes('Certificate of Organization'));
  assert.equal((await get({ resource: 'r04-banking-comparison-worksheet', format: 'pdf' })).statusCode, 401);
});

test('a free account is refused (403); an active membership opens every guide and download', async () => {
  const free = await account('free@example.com');
  assert.equal((await get({ doc: 'p3-payments' }, `collab_token=${free}`)).statusCode, 403);
  assert.equal((await get({ resource: 'r17-stripe-setup-guide' }, `collab_token=${free}`)).statusCode, 403);

  const member = await account('member@example.com', { status: 'active', interval: 'month', subscriptionId: 'sub_1', currentPeriodEnd: null });
  const c = `collab_token=${member}`;
  assert.equal(body(await get({ toc: '1' }, c)).viewer.unlocked, true);
  for (const d of cb.DOCS) {
    const res = await get({ doc: d.id }, c);
    assert.equal(res.statusCode, 200, d.id);
    assert.ok(body(res).html.length > 200, `${d.id} renders`);
  }
  const lib = body(await get({ doc: 'lib-index' }, c));
  for (const r of cb.index.resources) assert.ok(lib.html.includes(`#res=${r.id}`), `library lists ${r.id}`);

  for (const r of cb.index.resources) {
    const pdf = await get({ resource: r.id, format: 'pdf' }, c);
    assert.equal(pdf.statusCode, 200, r.id);
    assert.ok(Buffer.from(pdf.body, 'base64').subarray(0, 5).toString() === '%PDF-', `${r.id} is a PDF`);
    assert.match(pdf.headers['Content-Disposition'], /attachment; filename="\d\d-r\d\d-[a-z0-9-]+\.pdf"/);
    const md = await get({ resource: r.id, format: 'md' }, c);
    assert.equal(md.statusCode, 200);
    assert.ok(md.body.startsWith(`# ${r.title}`));
  }
  const csv = await get({ resource: 'r15-product-catalog-template', format: 'csv' }, c);
  assert.equal(csv.statusCode, 200);
  assert.match(csv.body.split('\n')[0], /^ID,Name,Category/);
  assert.equal((await get({ resource: 'r01-formation-checklist', format: 'csv' }, c)).statusCode, 404, 'no CSV for a resource without a table');
});

test('a lapsed fixed-term membership no longer opens the collection; the owner session does', async () => {
  const lapsed = await account('lapsed@example.com', { status: 'active', currentPeriodEnd: '2020-01-01T00:00:00.000Z' });
  assert.equal((await get({ doc: 'p2-workspace' }, `collab_token=${lapsed}`)).statusCode, 403);

  process.env.ADMIN_TOKEN = 'test-owner-token';
  try {
    const cookie = adminAuth.sessionCookie().split(';')[0];
    assert.equal((await get({ doc: 'p2-workspace' }, cookie)).statusCode, 200);
    assert.equal((await get({ resource: 'r25-preservation-plan', format: 'pdf' }, cookie)).statusCode, 200);
  } finally { delete process.env.ADMIN_TOKEN; }
});

test('unknown or malformed ids are refused without reading the disk', async () => {
  const member = await account('m2@example.com', { status: 'active', interval: 'year', subscriptionId: 'sub_2', currentPeriodEnd: null });
  for (const id of ['../index', 'nope', 'P1-LEGAL', '..%2Fx']) assert.equal((await get({ doc: id }, `collab_token=${member}`)).statusCode, 404, id);
  assert.equal((await get({ resource: '../../netlify.toml' }, `collab_token=${member}`)).statusCode, 404);
  assert.equal((await get({ resource: 'r01-formation-checklist', format: 'exe' }, `collab_token=${member}`)).statusCode, 400);
  assert.equal((await fn.handler({ httpMethod: 'POST', headers: {}, queryStringParameters: {} })).statusCode, 405);
});

test('the sources are server-only: blocked from the public web and bundled with the function', () => {
  const toml = read('netlify.toml');
  assert.match(toml, /from = "\/content\/creator-build\/\*"\n  to = "\/404"\n  status = 404\n  force = true/);
  assert.match(toml, /included_files = \[[^\]]*"content\/creator-build\/\*\*"/);
  const page = read('pages/creator-build.html');
  // A distinctive sentence from a members-only guide must not appear in the public page.
  assert.ok(!page.includes('Search your state\'s business entity database'));
  assert.ok(!page.includes('creator-build/docs'));
});

test('the page is reachable: menu, The .LLab Creators page, Member Portal, sitemap, changelog', () => {
  const page = read('pages/creator-build.html');
  assert.match(page, /<title>The \.LLab Creator Business Build™ — The Co\.LLab™<\/title>/);
  assert.ok(page.includes('creator-build.html" aria-current="page"'));
  assert.ok(page.includes('../js/creator-build.js'));
  for (const s of cb.index.sections) assert.ok(page.includes(`id="sec-${s.id}"`), s.id);
  assert.ok(read('pages/creator.html').includes('href="creator-build.html"'));
  assert.ok(JSON.parse(read('content/portal.json')).sections.some((s) => s.link === 'creator-build.html' && s.enabled));
  assert.ok(read('sitemap.xml').includes('pages/creator-build.html'));
  assert.ok(JSON.parse(read('content/changelog.json')).entries.some((e) => e.ip === 'The .LLab Creator Business Build™'));
});

test('guardrails: education not advice, official sources, disclosures, attribution, no "company" in copy', () => {
  const guard = cb.readSource('doc', 'start-guardrails');
  for (const phrase of ['not a law firm', 'not legal, tax, accounting or financial', 'No referral compensation', 'Iowa is the case example', 'does not guarantee', 'Never write', 'not endorsed by any government agency'].map((p) => p.toLowerCase())) {
    if (phrase === 'not legal, tax, accounting or financial') assert.ok(/individualized legal, tax, accounting or financial/i.test(guard));
    else if (phrase === 'never write') assert.ok(/never ask for passwords/i.test(guard));
    else if (phrase === 'does not guarantee') assert.ok(/does not guarantee legal compliance/i.test(guard));
    else if (phrase === 'not endorsed by any government agency') assert.ok(/no platform in this collection is endorsed by any government agency/i.test(guard));
    else assert.ok(guard.toLowerCase().includes(phrase), phrase);
  }
  for (const [id, src] of allSources()) {
    assert.ok(!/\bcompan(y|ies)\b/i.test(src), `${id}: say enterprise or business, never company`);
    assert.ok(!/guaranteed? (approval|revenue|income|profit|success)/i.test(src.replace(/(not|never|no) guarantee[ds]?[^.]*\./gi, '')), `${id}: no guarantees`);
    // ® only on third-party marks we attribute.
    for (const m of src.matchAll(/(\S+)®/g)) assert.ok(/ITIL|PMBOK/.test(m[1]), `${id}: ® only on attributed third-party marks (${m[1]})`);
  }
  // Each established method is attributed, and the Co.LLab adaptation is labelled separately.
  for (const m of ['m-itil', 'm-six-sigma', 'm-devops', 'm-agile', 'm-project-change']) {
    const src = cb.readSource('doc', m);
    assert.match(src, /\*\*Original adaptation \(Co\.LLab™\):\*\*/);
    assert.match(src, /not (ITIL® training|one of them|a single published standard|Scrum training|PMI training)|is established/);
  }
  // The seven Currents, and a note that not every business uses all of them.
  const currents = cb.readSource('doc', 'oe-currents');
  for (const c of ['Investment', 'Licensing', 'Living IP', 'Infrastructure', 'Creative', 'Sponsorship', 'Impact']) assert.match(currents, new RegExp(`## \\d · The ${c} Current`));
  assert.match(currents, /Not every business activates every Current/);
  // Toolkit: used vs optional labels, no referral links.
  const toolkit = cb.index.sections.find((s) => s.id === 'toolkit').docs.map((d) => cb.readSource('doc', d.id)).join('\n');
  assert.match(toolkit, /Used in The Co\.LLab™ build/);
  assert.match(toolkit, /Optional alternative/);
  assert.ok(!/[?&](ref|via|aff|affiliate|referral)=/i.test(toolkit), 'no referral parameters on links');
  // Worksheets never ask for credentials.
  for (const r of cb.index.resources) {
    const asks = cb.readSource('resource', r.id).split('\n').filter((l) => !/\b(never|do not|not)\b/i.test(l));
    assert.ok(!asks.some((l) => /(enter|write|record) (your )?(password|account number|SSN|social security)/i.test(l)), r.id);
  }
});

test('the Markdown renderer escapes HTML and only links to safe targets', () => {
  const html = cb.toHtml('<script>alert(1)</script> [x](javascript:alert(1)) [y](doc:start-roadmap) [z](https://irs.gov)');
  assert.ok(!html.includes('<script>'));
  assert.ok(!html.includes('javascript:'));
  assert.ok(html.includes('href="#doc=start-roadmap"'));
  assert.ok(html.includes('href="https://irs.gov"'));
});

// ---------- Sold in parts, like the other IP ----------
const pricing = require('../netlify/functions/lib/pricing');
const download = require('../netlify/functions/download');
const { quests } = require('../netlify/functions/lib/quests');

async function owner(email, keys) {
  const token = await account(email);
  const r = await fakeStore.getCustomerByToken(token);
  r.entitlements = keys;
  await fakeStore.saveCustomer(r);
  return token;
}

test('the collection is sold in parts: every member-only section has exactly one part, plus a complete collection', () => {
  const parts = pricing.buildParts();
  const complete = parts.filter((p) => p.build_sections.includes('*'));
  assert.equal(complete.length, 1);
  for (const s of cb.index.sections.filter((x) => !x.docs.every((d) => d.public) && x.id !== 'library')) {
    assert.equal(parts.filter((p) => !p.build_sections.includes('*') && p.build_sections.includes(s.id)).length, 1, `${s.id} has one part`);
  }
  for (const p of parts) {
    assert.ok(p.name.startsWith('The .LLab Creator Business Build™'), p.key);
    assert.ok(pricing.fourPhasesKeys().includes(p.key), `${p.key} is included with The .LLab Membership™`);
    assert.ok(p.stripe_pending ? !p.payment_link : /^https:\/\/buy\.stripe\.com\//.test(p.payment_link), `${p.key}: sold only through a Stripe link from pricing.json`);
    assert.ok(fs.existsSync(path.join(root, 'content/library', p.pdf_file)), `${p.key} has its licensed PDF`);
    assert.match(read('content/library/' + p.pdf_file).slice(0, 5), /%PDF-/);
    assert.ok(read('netlify.toml').includes(`/content/library/${p.pdf_file}`), `${p.key} PDF is blocked from public download`);
    const q = quests.get(p.key);
    assert.ok(q && q.guide && q.guide.length === 4, `${p.key} has a guided quest with a four-phase guide`);
  }
  // part prices climb with the work they cover and stay below the complete collection
  const dollars = (p) => pricing.priceDollars(p);
  for (const p of parts.filter((x) => !x.build_sections.includes('*'))) assert.ok(dollars(p) < dollars(complete[0]), p.key);
  const hub = read('pages/all-products.html');
  for (const p of parts) assert.ok(hub.includes(`id="ip-${p.key}"`), `${p.key} has a shop card`);
  const page = read('pages/creator-build.html');
  for (const p of parts) assert.ok(page.includes(`all-products.html#ip-${p.key}`), `${p.key} is offered on the Business Build page`);
});

test('a part opens its own sections and resources; other sections offer the part that covers them', async () => {
  const cookie = `collab_token=${await owner('part@example.com', ['business-build-foundations'])}`;
  assert.equal((await get({ doc: 'p1-formation' }, cookie)).statusCode, 200);
  assert.equal((await get({ resource: 'r01-formation-checklist', format: 'pdf' }, cookie)).statusCode, 200);
  const locked = await get({ doc: 'p2-banking-finance' }, cookie);
  assert.equal(locked.statusCode, 403);
  assert.deepEqual(body(locked).parts.map((p) => p.key).sort(), ['business-build-complete', 'business-build-infrastructure']);
  assert.ok(!('html' in body(locked)));
  assert.equal((await get({ resource: 'r04-banking-comparison-worksheet', format: 'md' }, cookie)).statusCode, 403);
  assert.equal((await get({ doc: 'lib-index' }, cookie)).statusCode, 403);
  const toc = body(await get({ toc: 1 }, cookie));
  assert.deepEqual(toc.viewer.sections, ['phase-1']);
  assert.equal(toc.viewer.unlocked, false);
  assert.ok(toc.resources.find((r) => r.id === 'r01-formation-checklist').locked === false);
  assert.ok(toc.resources.find((r) => r.id === 'r04-banking-comparison-worksheet').locked === true);
  // the part's licensed PDF downloads through the same delivery as every other product
  const pdf = await download.handler({ httpMethod: 'GET', headers: { cookie }, queryStringParameters: { product: 'business-build-foundations' } });
  assert.equal(pdf.statusCode, 200);
  assert.equal((await download.handler({ httpMethod: 'GET', headers: { cookie }, queryStringParameters: { product: 'business-build-infrastructure' } })).statusCode, 403);
});

test('the complete collection opens everything; Membership opens every part and its PDF', async () => {
  const cookie = `collab_token=${await owner('complete@example.com', ['business-build-complete'])}`;
  for (const d of cb.DOCS) assert.equal((await get({ doc: d.id }, cookie)).statusCode, 200, d.id);
  assert.equal(body(await get({ toc: 1 }, cookie)).viewer.unlocked, true);
  const member = `collab_token=${await account('m2@example.com', { status: 'active', currentPeriodEnd: null })}`;
  for (const p of pricing.buildParts()) {
    assert.equal((await download.handler({ httpMethod: 'GET', headers: { cookie: member }, queryStringParameters: { product: p.key } })).statusCode, 200, p.key);
  }
});

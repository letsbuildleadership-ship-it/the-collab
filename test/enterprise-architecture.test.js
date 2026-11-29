const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const page = read('pages/enterprise-architecture.html');
const body = page.replace(/<header class="site-header">[\s\S]*?<\/header>/, '').replace(/<footer class="site-footer">[\s\S]*?<\/footer>/, '');

const PILLARS = ['Leadership &amp; Talent Infrastructure', 'Organizational Architecture', 'Operational &amp; Technology Infrastructure', 'Intellectual Property &amp; Knowledge Systems', 'Enterprise Value &amp; Legacy'];
const PHASES = ['Foundations', 'Infrastructure Planning &amp; Management', 'Internal Operating Systems', 'Preservation'];

test('architecture page: five pillars, each operationalized through all four phases', () => {
  for (const p of PILLARS) assert.ok(body.includes(p), p);
  const matrices = body.match(/<div class="arch-matrix"[\s\S]*?<\/ol>/g) || [];
  assert.equal(matrices.length, 5);
  for (const m of matrices) for (const ph of PHASES) assert.ok(m.includes(ph), ph);
  assert.ok(body.includes('Four Phases of Leadership Infrastructure™'));
  assert.ok(body.includes('Omnidirectional Enterprise™'));
});

test('architecture page: every IP link opens a real product preview', () => {
  const hub = read('pages/all-products.html');
  const keys = [...body.matchAll(/all-products\.html#(ip-[a-z0-9-]+)/g)].map((m) => m[1]);
  assert.ok(keys.length >= 20);
  for (const k of keys) assert.ok(hub.includes(`id="${k}"`), k);
});

test('architecture page: methodologies are attributed, never claimed', () => {
  for (const m of ['Systems Thinking', 'ITIL®', 'Six Sigma®', 'DevOps', 'Agile', 'Lean', 'COBIT®', 'OKRs', 'Change Management', 'Knowledge Management']) assert.ok(body.includes(`<th scope="row">${m}</th>`), m);
  assert.match(body, /do not own them/);
  assert.match(body, /do not offer certification or accreditation/);
  assert.match(body, /ITIL® is a registered trademark of the PeopleCert group/);
  assert.match(body, /Six Sigma® is a registered trademark of Motorola/);
  assert.match(body, /not guaranteed results/);
  assert.match(body, /COBIT® is a registered trademark of ISACA/);
});

test('architecture page: four channels, seven Currents, Founders stays separate, enterprise language', () => {
  for (const c of ['Membership', 'IP Commerce', 'Enterprise Engagements', 'Strategic Partnerships']) assert.ok(body.includes(c), c);
  for (const c of ['Collaboration', 'Licensing', 'Living IP', 'Infrastructure', 'Creative', 'Sponsorship', 'Impact']) assert.ok(body.includes(`The ${c} Current`), c);
  assert.match(body, /not a membership tier/);
  assert.match(body, /Strategic Partnerships &amp; Collaboration/);
  for (const k of ['Enterprise collaborations', 'IP licensing', 'Sponsorships', 'Shared infrastructure', 'Commercial collaboration', 'Venture capital strategic partnerships']) assert.ok(body.includes(`<h3>${k}</h3>`), k);
  assert.ok(!/\bcompan(y|ies)\b/i.test(body), 'enterprise, never company');
  assert.ok(!/\$\d/.test(body), 'prices live on offer pages only');
});

test('architecture page is in the menu, sitemap, glossary and linked from Home, About, Partnership and The .LLab', () => {
  assert.match(read('scripts/build-nav.mjs'), /'enterprise-architecture'/);
  assert.match(read('sitemap.xml'), /pages\/enterprise-architecture\.html/);
  assert.match(read('pages/glossary.html'), /id="strategic-enterprise-architecture"/);
  assert.match(read('index.html'), /pages\/enterprise-architecture\.html/);
  for (const f of ['about', 'partnership', 'products']) assert.match(read(`pages/${f}.html`).replace(/<header class="site-header">[\s\S]*?<\/header>/, ''), /enterprise-architecture\.html/, f);
});

test('site-wide: no investment-solicitation language on public pages', () => {
  const pages = ['index.html', ...fs.readdirSync(path.join(__dirname, '..', 'pages')).filter((f) => f.endsWith('.html')).map((f) => `pages/${f}`)];
  for (const f of pages) {
    if (f === 'pages/oe-research.html') continue; // bibliography of published economics research
    const text = read(f).replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/[Ii]nvestment in (new ideas|intangible assets)/g, '');
    assert.ok(!/\binvest(or|ors|ment|ments|ing|s)?\b/i.test(text), `${f}: investment language`);
    assert.ok(!/\b(securities|equity stake|dividends?)\b/i.test(text), `${f}: securities language`);
  }
  assert.ok(!/Investment/.test(read('js/oe-figures.js')), 'figure key uses the Collaboration Current');
});

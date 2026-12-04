// The .LLab Enterprise Leadership Infrastructure™: five pillars × The IV Phases™, open quests, separate Enterprise Offering.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const eli = require('../content/enterprise-leadership.json');
const pricing = require('../content/pricing.json');
const { quests } = require('../netlify/functions/lib/quests.js');

const page = fs.readFileSync('pages/enterprise-leadership-infrastructure.html', 'utf8');
const ent = ['enterprise', 'partnership-tiers', 'partnership-ownership'].map((f) => fs.readFileSync(`pages/${f}.html`, 'utf8')).join('\n');
const productKeys = new Set(pricing.products.map((p) => p.key));

test('five pillars with the exact names, and every tool mapped to a pillar and a phase', () => {
  assert.deepEqual(eli.pillars.map((p) => p.name), ['Leadership & Talent Infrastructure', 'Organizational Architecture', 'Operational & Technology Infrastructure', 'Intellectual Property & Knowledge Systems', 'Enterprise Value & Legacy']);
  for (const t of eli.tools) {
    assert.ok(eli.pillars.some((p) => p.n === t.pillar), t.key);
    assert.ok([0, 1, 2, 3].includes(t.phase), t.key);
    for (const f of ['purpose', 'audience', 'instructions', 'measures', 'related', 'closing']) assert.ok(t[f] && t[f].length, `${t.key} has ${f}`);
  }
  for (const p of eli.pillars) assert.ok(eli.tools.some((t) => t.pillar === p.n), `pillar ${p.n} has new IP`);
});

test('new tools are open quests matching their source and never duplicate existing IP', () => {
  for (const t of eli.tools) {
    const pr = pricing.products.find((p) => p.key === t.key);
    assert.ok(pr && pr.line === eli.name && pr.price_display, `${t.key} is its own .LLab™ product`);
    const q = quests.get(t.key);
    assert.ok(q && !q.open && q.collection === 'eli' && !q.library, `${t.key} is a product quest`);
    assert.deepEqual(q.nodes.map((n) => n.prompt), t.nodes.map((n) => n[2]), `${t.key} matches its source (rebuild)`);
    assert.equal(q.nodes.filter((n) => n.type === 'scale').length, 8, `${t.key} scores 8–40 like the library bands`);
  }
});

test('the public pages preview but do not expose assessment items', () => {
  for (const t of eli.tools) for (const [, , prompt] of t.nodes) assert.ok(!page.includes(prompt.replace(/&/g, '&amp;')), `${t.key} item not public`);
});

test('no validation, certification or ownership claims; methodologies attributed', () => {
  for (const html of [page, ent]) {
    assert.match(html, /have not been scientifically validated/);
    assert.match(html, /offers no certification/);
    assert.doesNotMatch(html, /\b(scientifically validated|certified|accredited) (assessment|instrument|program)/i);
  }
});

test('individual membership is not enterprise use; The Co.LLab™ owns the IP; Enterprise sits under Strategic Partnership beside Partnership', () => {
  assert.match(ent, /use across an enterprise comes with an Enterprise tier/);
  assert.match(ent, /We own it\. <strong>You use it\./);
  for (const html of [page, ent]) assert.doesNotMatch(html, /Enterprise License/);
  for (const e of ['Enterprise Assessment', 'Enterprise Development', 'Leadership &amp; Team Infrastructure', 'Enterprise Preservation']) assert.ok(ent.includes(e), e);
  const nav = fs.readFileSync('scripts/build-nav.mjs', 'utf8');
  assert.match(nav, /label: 'Strategic Partnership™', id: 'nav-menu-partnership'[\s\S]*\['partnership', 'The \.LLab Partnership™'\][\s\S]*\['enterprise', 'The Co.LLab™ Enterprise'/);
  assert.doesNotMatch(nav, /nav-menu-enterprise/);
  assert.match(fs.readFileSync('sitemap.xml', 'utf8'), /pages\/enterprise\.html/);
});

test('Enterprise tiers are templated on Partnership: four ranked tiers at the same prices, each keeping the one below', () => {
  assert.deepEqual(eli.engagements.map((e) => e.rank), [1, 2, 3, 4]);
  assert.deepEqual(pricing.enterprise_tiers.map((t) => t.price_display), pricing.partnerships.map((t) => t.price_display));
  assert.deepEqual(pricing.enterprise_tiers.map((t) => t.rank), [1, 2, 3, 4]);
  eli.engagements.slice(1).forEach((e, i) => assert.ok(e.includes[0] === `Everything in ${eli.engagements[i].name}`, e.key));
  for (const t of pricing.enterprise_tiers) assert.match(t.payment_link, /^https:\/\/buy\.stripe\.com\//);
});

test('tool prices follow their type: implementation tools $100, assessments $200, continuity plans $300', () => {
  const price = (k) => pricing.products.find((p) => p.key === k).price_display;
  for (const k of ['eli-decision-rights-map', 'eli-operating-cadence-builder', 'eli-role-knowledge-transfer-plan', 'eli-ip-inventory']) assert.equal(price(k), '$100', k);
  for (const k of ['eli-leadership-bench-assessment', 'eli-team-effectiveness-review', 'eli-governance-review', 'eli-change-readiness-assessment']) assert.equal(price(k), '$200', k);
  for (const k of ['eli-succession-readiness-assessment', 'eli-leadership-transition-plan']) assert.equal(price(k), '$300', k);
});

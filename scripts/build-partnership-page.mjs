// Generates the tier cards, the "What's included" table, and the sessions
// term on pages/partnership.html from content/pricing.json, so the page
// always says exactly what a purchase grants (lib/fulfill.js reads the same
// registry). Re-run after editing partnerships or products:
//   node scripts/build-partnership-page.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const pricing = require(path.join(root, 'netlify/functions/lib/pricing.js'));
const reg = pricing.registry;
const tiers = reg.partnerships;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function card(t) {
  const top = t.rank === tiers.length ? ' partner-card--top' : '';
  return `        <div class="card partner-card offer-card offer-card--featured${top}" id="tier-${t.rank}" style="text-align:left;">
          <span class="num">${esc(t.tier_label)}${t.phase_label ? ` · ${esc(t.phase_label)}` : ''}</span>
          <p class="tier-line">${esc(t.headline)}</p>${t.legacy_line ? `
          <p class="tier-best"><em>${esc(t.legacy_line)}</em></p>` : ''}
          <h3>${esc(t.price_display)}</h3>
          <p class="tier-best"><strong>Best for:</strong> ${esc(t.best_for || t.positioning)}</p>
          <ul class="access-list">
${t.benefits.filter((b) => !/seat|orientation|briefing/i.test(b)).map((b) => `            <li>${esc(b)}</li>`).join('\n')}
          </ul>
          <dl class="tier-facts">
            <div><dt>Seats</dt><dd>${t.seats} individual${t.seats === 1 ? '' : 's'}</dd></div>
            <div><dt>Memberships</dt><dd>${term(t)}</dd></div>
            <div><dt>New releases</dt><dd>${releases(t)}</dd></div>
          </dl>
          <a class="price-btn price-btn--solid" href="${esc(t.payment_link)}" style="margin-top:auto; width:fit-content;">Purchase ${esc(t.tier_label)} · ${esc(t.price_display)}</a>
        </div>`;
}

function term(t) {
  if (t.lifetime) return 'Lifetime. Never renew.';
  const y = t.term_months / 12;
  return `${y} year${y === 1 ? '' : 's'}, then renew yearly`;
}
const short = (t) => (t.lifetime ? 'Lifetime' : `${t.term_months / 12} yr`);
function releases(t) {
  if (!t.includes_eligible_releases) return 'Not included';
  return t.lifetime ? 'For life, yours to keep' : 'While you’re a member, yours to keep';
}

const tierCards = `      <div class="grid grid-4 tier-grid" style="margin-top:2.5rem;">
${tiers.map(card).join('\n')}
      </div>
      <p class="tier-license" style="margin-top:1.5rem;">All Co.LLab™ IP is owned by Ashley E. Clasby and licensed through The Co.LLab™. Every tier is a <a href="ip-license.html">license for internal enterprise use</a>: no resale, sharing, teaching, or client use without written authorization.</p>`;

const grants = Object.fromEntries(tiers.map((t) => [t.key, new Set(pricing.partnershipGrantKeysFor(t.key))]));
// The .LLab Membership™ opens The IV Phases™ products during the term.
const catalog = new Set(pricing.fourPhasesKeys());

function cell(key, t) {
  if (grants[t.key].has(key)) return '<td class="keep">Licensed</td>';
  if (catalog.has(key)) return `<td>${short(t)}</td>`;
  return '<td class="none">—</td>';
}

const products = reg.products.filter((p) => !p.founder_rank);
const groups = [
  { title: 'Leadership Infrastructure™ · Phase I · Foundations', sample: 'all-products.html#phase-i', items: products.filter((p) => (p.line || 'leadership') === 'leadership' && p.phase_key === 'foundations') },
  { title: 'Leadership Infrastructure™ · Phase II · Infrastructure Planning & Management', sample: 'all-products.html#phase-ii', items: products.filter((p) => (p.line || 'leadership') === 'leadership' && p.phase_key === 'infrastructure-planning') },
  { title: 'Leadership Infrastructure™ · Phase III · Internal Operating Systems', sample: 'all-products.html#phase-iii', items: products.filter((p) => (p.line || 'leadership') === 'leadership' && p.phase_key === 'operating-systems') },
  { title: 'Leadership Infrastructure™ · Phase IV · Preservation', sample: 'all-products.html#phase-iv', items: products.filter((p) => (p.line || 'leadership') === 'leadership' && p.phase_key === 'preservation') },
  { title: 'The .LLab Enterprise Leadership Infrastructure™ · five pillars', sample: 'enterprise-leadership-infrastructure.html', items: products.filter((p) => p.line === 'The .LLab Enterprise Leadership Infrastructure™') },
  { title: 'The .LLab Creator Business Build™ · parts and complete collection', sample: 'creator-build.html', items: products.filter((p) => p.line === 'creator-build') },
  { title: 'Partnership IP · one per phase', sample: null, items: reg.partner_ip || [] },
  { title: 'Bonus', sample: null, items: reg.bonus_products },
];

const head = `<tr><th scope="col">Included</th>${tiers.map((t) => `<th scope="col">${esc(t.tier_label)}<br><span>${esc(t.price_display)}</span></th>`).join('')}</tr>`;
const groupRows = groups
  .filter((g) => g.items.length)
  .map((g) => {
    const sample = g.sample ? ` <a href="${g.sample}">Free samples →</a>` : '';
    const rows = g.items.map((p) => `<tr><th scope="row">${esc(p.name)}</th>${tiers.map((t) => cell(p.key, t)).join('')}</tr>`).join('\n');
    return `<tr class="group"><th colspan="${tiers.length + 1}" scope="rowgroup">${esc(g.title)}${sample}</th></tr>\n${rows}`;
  })
  .join('\n');

const all = (v) => tiers.map(() => `<td>${v}</td>`).join('');
const per = (fn) => tiers.map((t) => `<td>${fn(t)}</td>`).join('');
const membershipRows = `<tr class="group"><th colspan="${tiers.length + 1}" scope="rowgroup">Memberships, research &amp; publications <a href="journal-preview.html">Free Journal preview →</a></th></tr>
${reg.memberships.map((m) => `<tr><th scope="row">${esc(m.name)}${m.key === 'library-card' ? ' + The .LLab Library™' : ''}</th>${per(short)}</tr>`).join('\n')}`;
const partnershipRows = `<tr class="group"><th colspan="${tiers.length + 1}" scope="rowgroup">Partnership</th></tr>
<tr><th scope="row">Individual access seats</th>${per((t) => String(t.seats))}</tr>
<tr><th scope="row">New Co.LLab™ releases, yours to keep</th>${per((t) => (!t.includes_eligible_releases ? '—' : short(t)))}</tr>
<tr><th scope="row">Membership renewal</th>${per((t) => (t.lifetime ? 'Never' : 'Yearly, regular price'))}</tr>
<tr><th scope="row">Partner recognition in your account</th>${per((t) => (t.rank === tiers.length ? 'Omnidirectional Partner' : 'Yes'))}</tr>`;

const included = `      <div class="included-scroll" style="margin-top:2rem;">
        <table class="included">
          <thead>${head}</thead>
          <tbody>
${groupRows}
${membershipRows}
${partnershipRows}
          </tbody>
        </table>
      </div>
      <p class="subhead" style="margin-top:1rem; font-size:0.85rem;">The Co.LLab Founders Organization™ products are not included in any partnership.</p>`;

const sessionTerm = `        <li><strong>Seats.</strong> ${tiers.map((t) => `${esc(t.tier_label)} ${t.seats}`).join(', ')} (including the purchaser). One seat = one person's account, added by single-use invite link. No shared accounts.</li>
        <li><strong>Self-guided.</strong> Every tier is licensed IP your team puts to work on its own. Consulting, implementation, and custom work are not included and require a separate written agreement.</li>`;

function inject(html, name, content) {
  const begin = new RegExp(`(<!-- BEGIN ${name} [^>]*-->)[\\s\\S]*?(<!-- END ${name} -->)`);
  if (!begin.test(html)) throw new Error(`marker ${name} not found`);
  // Function replacer: tier prices contain "$1…", which a string replacement would treat as a group reference.
  return html.replace(begin, (m, open, close) => `${open}\n${content}\n${close}`);
}

const file = path.join(root, 'pages/partnership.html');
let html = fs.readFileSync(file, 'utf8');
html = inject(html, 'TIERS', tierCards);
html = inject(html, 'SESSIONS', sessionTerm);
fs.writeFileSync(file, html);
const incFile = path.join(root, 'pages/partnership-included.html');
fs.writeFileSync(incFile, inject(fs.readFileSync(incFile, 'utf8'), 'INCLUDED', included));
console.log('updated pages/partnership.html and pages/partnership-included.html');

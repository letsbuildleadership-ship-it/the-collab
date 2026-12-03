// Builds pages/all-products.html: the shop. Every product as a short store card (tagline, the facts
// that matter before buying, price, buy button), organized under The IV Phases™.
// Names, prices and links come straight from content/pricing.json and content/free-tools.json,
// so a price or link can only be changed in one place. The header, footer and More lists are
// taken from pages/legacy-library.html so the hub always matches the rest of the site.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const reg = JSON.parse(read('content/pricing.json'));
const free = JSON.parse(read('content/free-tools.json')).tools;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const FOUR = new Set(['strength-map', 'values-charter', 'leadership-identity-profile', 'decision-principles-playbook', 'foundations-assessment', 'foundations-manual', 'alignment-map', 'build-plan', 'legacy-profile', 'operating-system', 'legacy-map', 'diagnostic', 'blueprint', 'legacy-architecture']);
const isCreator = (p) => /^creator|^creative/.test(p.key);
const BUILD = 'The .LLab Creator Business Build™';
const isBuild = (p) => p.line === 'creator-build';
const ELI = 'Enterprise Leadership Infrastructure™';
const isEli = (p) => p.line === ELI;
const isFounders = (p) => (p.phase || '').includes('The Co.LLab Founders Organization™') && !p.retired_from_sale;

import { PDFDocument } from 'pdf-lib';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { quests: QUESTS } = require('../netlify/functions/lib/quests.js');
const { LEGACY_QUESTION, phaseIndexOfQuest } = require('../netlify/functions/lib/quest-analysis.js');

const PHASES = [
  { key: 'foundations', no: 'I', name: 'Foundations', tag: (reg.partnerships[0] || {}).legacy_line },
  { key: 'infrastructure-planning', no: 'II', name: 'Infrastructure Planning & Management', tag: (reg.partnerships[1] || {}).legacy_line },
  { key: 'operating-systems', no: 'III', name: 'Internal Operating Systems', tag: (reg.partnerships[2] || {}).legacy_line },
  { key: 'preservation', no: 'IV', name: 'Preservation', tag: (reg.partnerships[3] || {}).legacy_line },
];
const phaseOfText = (t) => PHASES.find((p) => (t || '').includes(`Phase ${p.no} `) || (t || '').startsWith(`Phase ${p.no}`));

async function pages(file) {
  if (!file) return null;
  const f = path.join(root, 'content', 'library', file);
  if (!fs.existsSync(f)) return null;
  try { return (await PDFDocument.load(fs.readFileSync(f), { ignoreEncryption: true })).getPageCount(); } catch { return null; }
}
const tagline = (d) => {
  const text = String(d || '');
  const issue = text.match(/magazine series — (.+?)\.?$/);
  if (issue) return issue[1].charAt(0).toUpperCase() + issue[1].slice(1) + '.';
  return text.split(/(?<=[.!?])\s/)[0].replace(/\s+—.*$/, '').trim();
};

import { execFileSync } from 'node:child_process';

const IMG_DIR = path.join(root, 'assets/img/products');
fs.mkdirSync(IMG_DIR, { recursive: true });
// product cover: page 1 of the product PDF as a small JPEG (the cover only, never the content)
function cover(key, pdfPath) {
  if (!pdfPath || !fs.existsSync(pdfPath)) return null;
  const out = path.join(IMG_DIR, `${key}.jpg`);
  if (!fs.existsSync(out) || fs.statSync(out).mtimeMs < fs.statSync(pdfPath).mtimeMs) {
    try { execFileSync('pdftoppm', ['-jpeg', '-jpegopt', 'quality=76', '-r', '46', '-f', '1', '-l', '1', '-singlefile', pdfPath, out.replace(/\.jpg$/, '')], { stdio: 'ignore' }); } catch { return null; }
  }
  return `../assets/img/products/${key}.jpg`;
}
const dollars = (display) => { const m = String(display).replace(/,/g, '').match(/\$(\d+(?:\.\d+)?)/); return m ? Number(m[1]) : 0; };
const buy = (href, label = 'Order') => !href ? '<span class="fx-soon">Available soon</span>' : `<a class="fx-btn" href="${esc(href)}" target="_blank" rel="noopener">${label}</a>`;
const phaseCat = (key) => { const ph = PHASES.find((p) => p.key === key); return ph ? `phase-${ph.no.toLowerCase()}` : null; };

const items = [];
const add = (o) => items.push(o);
const partnerLevels = (key) => reg.partnerships.filter((t) => (t.grants || []).includes(key)).map((t) => t.tier_label);

for (const t of reg.partnerships) {
  add({ kind: 'partner', fam: 'partnerships', group: 'Partnerships', cats: ['partnerships'], badge: 'Partnership™', line: 'Partnership™', name: t.tier_label, tag: `${t.headline || ''} ${t.legacy_line || ''}`.trim(), meta: `${t.seats} seat${t.seats === 1 ? '' : 's'} · ${t.term_months >= 1200 ? 'Lifetime' : `${t.term_months / 12} year${t.term_months === 12 ? '' : 's'}`} of membership`, price: t.price_display, sort: dollars(t.price_display), buttons: buy(t.payment_link), mark: t.tier_label });
}
for (const m of reg.memberships) {
  add({ kind: 'member', fam: 'memberships', group: 'Memberships', cats: ['memberships'], badge: 'Membership', line: 'Membership', name: m.name, tag: tagline(m.description), meta: m.unlocks_catalog ? 'Every IV Phases™ product, plus the Infrastructure Analysis™' : '', price: m.plans.map((pl) => pl.price_display).join(' · '), sort: dollars(m.plans[0].price_display), buttons: m.plans.map((pl) => buy(pl.payment_link, pl.price_display)).join(''), mark: m.name.replace(/™$/, '') });
}
for (const p of reg.products.filter(isFounders)) {
  add({ kind: 'product', fam: 'founders', group: 'The Co.LLab Founders Organization™', cats: ['founders'], badge: 'The Co.LLab Founders Organization™', line: 'The Co.LLab Founders Organization™', name: p.name.replace(/^The Co\.LLab Founders Organization™ — /, ''), tag: tagline(p.description), meta: '', price: p.price_display, sort: dollars(p.price_display), buttons: buy(p.payment_link), mark: p.name.replace(/^The Co\.LLab Founders Organization™ — /, '') });
}

// "Look inside": a preview of each IP before purchase, built only from the product's own published
// description and its guided quest (section titles, two sample prompts, the phase deliverable).
// Never the full method, worksheets or scoring: those stay in the licensed product.
const fourKeys = new Set(reg.products.filter((p) => FOUR.has(p.key)).map((p) => p.key));
const sectionName = (s) => String(s).replace(/^The IV Phases™ · ([IV]+) · (.+)$/, 'The IV Phases™ build-out · $1 · $2');
function accessLine(p, kind) {
  if (kind === 'partner-ip') {
    const levels = partnerLevels(p.key);
    return `Partnership IP. Included with ${levels.join(', ').replace(/, ([^,]*)$/, ' and $1')}${p.payment_link ? ', or buy it on its own to keep' : ''}. Not part of The .LLab Membership™.`;
  }
  if (kind === 'blueprint') return 'A separate purchase, licensed to keep. Not included in The .LLab Membership™.';
  if (isBuild(p)) return (p.build_sections || []).includes('*')
    ? 'Included with The .LLab Membership™ (every part, open while you are a member and in Partnership™ levels), or buy the complete collection to keep: every part in one license.'
    : 'Included with The .LLab Membership™ (open while you are a member and in Partnership™ levels), or buy this part on its own to keep. The complete collection includes every part.';
  if (isEli(p)) return `Included with The .LLab Membership™ (open while you are a member and in Partnership™ levels), or buy it on its own to keep. Part of ${ELI}.`;
  if (fourKeys.has(p.key)) return 'Included with The .LLab Membership™ (every IV Phases™ product, open while you are a member and in Partnership™ levels), or buy it on its own to keep.';
  if (isCreator(p)) return 'A separate purchase, licensed to keep: The .LLab Creators™ line is not included in The .LLab Membership™.';
  return 'A separate purchase, licensed to keep.';
}
function peekHtml(p, kind, nPages) {
  const q = QUESTS.get(p.key);
  const parts = [];
  const k = (label, body) => parts.push(`<p class="fx-peek-k">${esc(label)}</p>${body}`);
  k('What it is', `<p>${esc(p.description || '')}</p>`);
  if (q) {
    const i = phaseIndexOfQuest(q);
    if (isBuild(p) && (p.build_sections || []).includes('*')) k('Where it sits', `<p>All of The IV Phases™, from formation to an operating digital enterprise: the Build Roadmap, Steps A to Y, in order.</p>`);
    else k('Where it sits', `<p>${esc(q.phase || p.phase || '')}. The question this phase answers: “${esc(LEGACY_QUESTION[i])}”</p>`);
    const secs = [...new Set(q.nodes.map((n) => n.section).filter(Boolean))].map(sectionName);
    const steps = q.nodes.length + 1;
    k('What’s inside', `${secs.length ? `<ul>${secs.slice(0, 6).map((x) => `<li>${esc(x)}</li>`).join('')}${secs.length > 6 ? `<li>+ ${secs.length - 6} more section${secs.length - 6 === 1 ? '' : 's'}</li>` : ''}</ul>` : ''}<p>${steps} guided steps${nPages ? ` · ${nPages}-page fillable PDF` : ''}${q.shortPath ? ' · a short path for busy weeks' : ''}</p>`);
    const samples = q.nodes.filter((n) => n.type === 'text' || n.type === 'scale' || n.type === 'check').slice(0, 2);
    if (samples.length) k('Two sample prompts from the method', `<ul>${samples.map((n) => `<li>${esc(n.prompt)}</li>`).join('')}</ul>`);
    const g = q.guide && q.guide[i];
    if (g) k('What you walk away with', `<p>${esc(g[0])} Then: ${esc(lowerFirst(g[1]))}</p>`);
    k('How it works in The .LLab™', '<p>Use the licensed PDF on its own, or work it as a guided quest in your Member Portal. Your answers save as you go; the Infrastructure Analysis™ reads them against this method (what is working, what to build, a phase map and your next move); your report downloads as a PDF. Each finished quest adds to your Phase Readiness, schedules 30, 90 and 365-day check-ins on your commitment, and what you already wrote is offered back in the next IP that asks for it.</p>');
  } else if (nPages) {
    k('What’s inside', `<p>${nPages}-page PDF, licensed to keep.</p>`);
  }
  k('How you get it', `<p>${esc(accessLine(p, kind))}</p>`);
  return `<details class="fx-peek"><summary>Look inside</summary><div class="fx-peek-body">${parts.join('')}<p class="fx-peek-note">Preview only: the description, section titles and two sample prompts. The full method, worksheets and scoring are in the licensed product.</p></div></details>`;
}
const lowerFirst = (s) => (s ? s[0].toLowerCase() + s.slice(1) : s);
const hasQuest = (key) => fs.existsSync(path.join(root, 'content/quests', `${key}.json`));
const productItem = async (p, extra = {}) => {
  const n = await pages(p.pdf_file);
  const kind = (extra.cats || []).includes('partner-ip') ? 'partner-ip' : (extra.cats || []).includes('blueprint') ? 'blueprint' : 'product';
  const pc = phaseCat(p.phase_key);
  const creator = isCreator(p);
  const fam = kind === 'partner-ip' ? 'partner-ip' : kind === 'blueprint' ? 'blueprint' : isBuild(p) ? 'business-build' : creator ? 'creators' : isEli(p) ? 'eli' : 'iv-phases';
  const line = isBuild(p) ? BUILD : creator ? 'The .LLab Creators™' : isEli(p) ? ELI : FOUR.has(p.key) ? 'The IV Phases™' : 'The .LLab Blueprint™';
  return {
    kind: 'product', fam, group: 'Products', cats: [pc, creator ? 'creators' : null, isBuild(p) ? 'business-build' : null, ...(extra.cats || [])].filter(Boolean), badge: extra.badge || (pc ? `Phase ${pc.replace('phase-', '').toUpperCase()}` : 'Product'), isNew: Boolean(p.new),
    line, name: p.name, tag: tagline(p.description),
    meta: [/blueprint-/.test(p.key) ? 'PDF magazine' : isBuild(p) ? 'Implementation guide · PDF · read online' : 'Infrastructure planning IP · fillable PDF', n ? `${n} pages` : null, hasQuest(p.key) ? 'Guided quest' : null, 'Licensed to keep'].filter(Boolean).join(' · '),
    price: p.price_display, sort: dollars(p.price_display), buttons: buy(p.payment_link), img: cover(p.key, path.join(root, 'content/library', p.pdf_file || 'none')), mark: p.name, key: p.key, peek: peekHtml(p, kind, n), ...extra.override,
  };
};
const prods = reg.products.filter((p) => !isFounders(p));
for (const ph of PHASES) for (const p of prods.filter((x) => x.phase_key === ph.key && !isCreator(x) && !isBuild(x))) add(await productItem(p));
for (const ph of PHASES) for (const p of prods.filter((x) => x.phase_key === ph.key && isCreator(x))) add(await productItem(p));
// The .LLab Creator Business Build™: its parts in build order, then the complete collection.
for (const p of prods.filter(isBuild)) add(await productItem(p, { badge: (p.build_sections || []).includes('*') ? 'Complete' : undefined }));
for (const p of reg.partner_ip || []) {
  const levels = partnerLevels(p.key);
  add(await productItem(p, { badge: 'Partnership IP', cats: ['partner-ip'], override: { line: 'Partnership IP · or buy on its own', tag: p.description, meta: `Infrastructure planning IP · fillable PDF${hasQuest(p.key) ? ' · Guided quest' : ''} · Licensed to keep · Included with ${levels.join(', ').replace(/, ([^,]*)$/, ' and $1')}` } }));
}
for (const p of reg.blueprint_series || []) {
  const m = /^blueprint-phase(\d)$/.exec(p.key);
  add(await productItem(p, { cats: ['blueprint', ...(m ? [`phase-${PHASES[Number(m[1]) - 1].no.toLowerCase()}`] : [])], badge: 'Magazine', override: { cats: ['blueprint', ...(m ? [`phase-${PHASES[Number(m[1]) - 1].no.toLowerCase()}`] : [])] } }));
}
for (const t of free) {
  const ph = phaseOfText(t.phase);
  add({ kind: 'product', fam: 'free', group: 'Free tools', cats: ['free', ph ? `phase-${ph.no.toLowerCase()}` : null].filter(Boolean), badge: 'Free', line: 'Free tool', name: t.name, tag: tagline(t.description), meta: 'Free PDF · No account needed', price: 'Free', sort: 0, buttons: `<a class="fx-btn fx-btn--ghost" href="..${esc(t.file)}" target="_blank" rel="noopener">Open</a>`, img: cover(t.key, path.join(root, t.file.replace(/^\//, ''))), mark: t.name });
}

const tile = (o, i) => {
  const head = `data-cat="${o.cats.join(' ')}" data-price="${o.sort}" data-order="${i}" data-group="${esc(o.group)}"`;
  if (o.kind === 'partner') return `<article class="fx-card fx-card--partner" ${head}>
          <div class="fx-p-main">
            <p class="fx-line">${esc(o.line)}</p>
            <h3>${esc(o.name)}</h3>
            <p class="fx-tag">${esc(o.tag)}</p>
            ${o.meta ? `<p class="fx-meta">${esc(o.meta)}</p>` : ''}
          </div>
          <div class="fx-p-buy"><span class="fx-price">${esc(o.price)}</span>${o.buttons}</div>
        </article>`;
  if (o.kind === 'member') return `<article class="fx-card fx-card--member" ${head}>
          <p class="fx-line">${esc(o.line)}</p>
          <h3>${esc(o.name)}</h3>
          <p class="fx-tag">${esc(o.tag)}</p>
          ${o.meta ? `<p class="fx-meta">${esc(o.meta)}</p>` : ''}
          <div class="fx-buy"><span class="fx-price">${esc(o.price)}</span>${o.buttons}</div>
        </article>`;
  return `<article class="fx-card"${o.key ? ` id="ip-${esc(o.key)}"` : ''} ${head}>
          <div class="fx-img${o.img ? '' : ' fx-img--brand'}">${o.img ? `<img src="${o.img}" alt="${esc(o.name)} cover" width="391" height="506" loading="lazy">` : `<span class="fx-mark">${esc(o.mark)}</span>`}<span class="fx-badge">${esc(o.badge)}</span>${o.isNew ? '<span class="fx-badge fx-badge--new">New</span>' : ''}</div>
          <div class="fx-body">
            <p class="fx-line">${esc(o.line)}</p>
            <h3>${esc(o.name)}</h3>
            <p class="fx-tag">${esc(o.tag)}</p>
            ${o.meta ? `<p class="fx-meta">${esc(o.meta)}</p>` : ''}
            ${o.peek || ''}
            <div class="fx-buy"><span class="fx-price">${esc(o.price)}</span>${o.buttons}</div>
          </div>
        </article>`;
};
// Product families: where each category begins and ends. Zone 1 is The .LLab™ itself; zone 2 is
// The Co.LLab™ beyond it (Partnership™ and the Founders Organization). Access says how you get it.
const grantNames = [...new Set(reg.products.filter(isFounders).flatMap((p) => p.grants || []))].map((k) => (reg.products.find((x) => x.key === k) || {}).name).filter(Boolean);
const FAMS = [
  { id: 'memberships', zone: 1, name: 'Memberships', access: 'Monthly or yearly', note: 'The .LLab Membership™ is the platform: it analyzes what you enter and shows you how to strengthen your enterprise. It opens every family marked Included.' },
  { id: 'iv-phases', zone: 1, name: 'The IV Phases™ IP', access: 'Included · or buy each', note: 'Infrastructure planning IP for Phases I to IV, licensed to keep.' },
  { id: 'eli', zone: 1, name: ELI, access: 'Included · or buy each', note: 'Leadership, governance and succession tools for the enterprise, by phase.' },
  { id: 'business-build', zone: 1, name: BUILD, access: 'Included · or buy each', note: 'Form, build, run and preserve a digital enterprise, A to Z.' },
  { id: 'creators', zone: 1, name: 'The .LLab Creators™', access: 'Separate purchase', note: 'Infrastructure planning IP for creators. Not part of The .LLab Membership™.' },
  { id: 'blueprint', zone: 1, name: 'The .LLab Blueprint™ magazine', access: 'Separate purchase', note: 'The magazine series, one issue per phase. Not part of The .LLab Membership™.' },
  { id: 'free', zone: 1, name: 'Free tools', access: 'Free', note: 'Open to everyone. No account needed.' },
  { id: 'partnerships', zone: 2, name: 'Partnerships', access: 'Seats + Membership', note: 'One purchase, seats for your team, The .LLab Membership™ and Partnership IP, and a place in the Omnidirectional Enterprise™.' },
  { id: 'partner-ip', zone: 2, name: 'Partnership IP', access: 'With Partnership™ · or buy each', note: 'Included with Partnership™ levels, or buy any one on its own. Not part of The .LLab Membership™.' },
  { id: 'founders', zone: 2, name: 'The Co.LLab Founders Organization™', access: 'Builds The Co.LLab™', note: `Benefactor partnerships in Omnidirectional Enterprise™: build The Co.LLab™, sustain community.${grantNames.length ? ` Founding levels come with .LLab IP, such as ${grantNames[0]}.` : ''}` },
];
const famOf = Object.fromEntries(FAMS.map((f, i) => [f.id, { ...f, i }]));
for (const o of items) { const f = famOf[o.fam]; o.group = f.name; if (!o.cats.includes(f.id)) o.cats.push(f.id); }
items.sort((x, y) => famOf[x.fam].i - famOf[y.fam].i);
const famItems = (id) => items.filter((o) => o.fam === id);
const money = (n) => `$${n.toLocaleString('en-US')}`;
const range = (f) => {
  if (f.id === 'free') return 'Free';
  if (f.id === 'memberships') { const m = Math.min(...reg.memberships.flatMap((x) => x.plans.map((pl) => dollars(pl.price_display)))); return `From ${money(m)}`; }
  const v = famItems(f.id).map((o) => o.sort).filter((n) => n > 0);
  if (!v.length) return '';
  const lo = Math.min(...v), hi = Math.max(...v);
  return lo === hi ? money(lo) : `${money(lo)}–${money(hi)}`;
};
const mapCard = (f) => `<li class="hub-fam hub-fam--z${f.zone}${/^Included/.test(f.access) ? ' hub-fam--in' : ''}"><a href="#${f.id}"><span class="hub-fam-no">${String(famOf[f.id].i + 1).padStart(2, '0')}</span><b>${esc(f.name)}</b><span class="hub-fam-facts"><span>${famItems(f.id).length} ${famItems(f.id).length === 1 ? 'item' : 'items'}</span><span>${esc(range(f))}</span></span><span class="hub-fam-access">${esc(f.access)}</span></a></li>`;
const zoneHtml = (z, title, sub) => `<div class="hub-zone hub-zone--${z}"><p class="hub-zone-head"><strong>${title}</strong><span>${sub}</span></p><ol class="hub-fams">${FAMS.filter((f) => f.zone === z).map(mapCard).join('')}</ol></div>`;
const mapHtml = `
  <section class="band hub-map" id="families" aria-labelledby="families-h">
    <div class="wrap">
      <p class="eyebrow">The product families</p>
      <h2 class="headline" id="families-h" style="margin-top:1.25rem; max-width:24ch;">Where each family <strong>begins and ends.</strong></h2>
      ${zoneHtml(1, 'Inside The .LLab™', 'The platform and its IP')}
      ${zoneHtml(2, 'The Co.LLab™ beyond The .LLab™', 'Partnership™ and the Founders Organization')}
      <p class="hub-legend"><span class="hub-key hub-key--in">Included</span> opens with The .LLab Membership™ · <span class="hub-key">Separate purchase</span> licensed to keep, never in Membership · Every IP product can also be bought on its own.</p>
    </div>
  </section>`;
const gridHtml = items.map((o, i) => ((i === 0 || items[i - 1].group !== o.group) ? (() => { const f = famOf[o.fam]; return `<div class="fx-group fx-group--z${f.zone}" data-heading="${esc(o.group)}"><p class="fx-group-no">${String(f.i + 1).padStart(2, '0')} · ${f.zone === 1 ? 'Inside The .LLab™' : 'The Co.LLab™ beyond The .LLab™'}</p><h2>${esc(o.group)}</h2><p>${esc(f.note)}</p><span class="fx-group-access${/^Included/.test(f.access) ? ' is-in' : ''}">${esc(f.access)}</span></div>\n        `; })() : '') + tile(o, i)).join('\n        ');

const FILTERS = [
  ['all', 'All'], ['phase-i', 'Phase I · Foundations'], ['phase-ii', 'Phase II · Planning'], ['phase-iii', 'Phase III · Operating'], ['phase-iv', 'Phase IV · Preservation'],
  ...FAMS.map((f) => [f.id, f.id === 'blueprint' ? 'Blueprint™ magazine' : f.name]),
];
const count = (f) => (f === 'all' ? items.length : items.filter((o) => o.cats.includes(f)).length);

const main = `<main>

  <section class="hero hub-hero" style="text-align:center;">
    <div class="glow"></div>
    <div class="wrap" style="position:relative;">
      <p class="eyebrow" style="justify-content:center;"><a href="products.html" style="color:inherit;">The .LLab™</a> · Shop</p>
      <h1 class="display" style="margin-top:1.5rem;"><strong>The .LLab products.</strong></h1>
      <p class="subhead" style="margin:1.5rem auto 0;">Infrastructure planning IP for every phase. Pick a phase, pick a product, order in one tap.</p>
    </div>
  </section>

${mapHtml}

  <section class="band hub-how" id="how-ip-works" aria-label="How the IP works in The .LLab">
    <div class="wrap">
      <p class="eyebrow">How the IP works in The .LLab™</p>
      <h2 class="headline" style="margin-top:1.25rem; max-width:26ch;">The IP is the method. <strong>The .LLab™ is where you work it.</strong></h2>
      <p class="subhead" style="margin-top:1rem; max-width:62ch;">Each product is a proprietary methodology and tool. The .LLab Membership™ is the platform: it analyzes what you enter and shows you how to strengthen your enterprise, across The IV Phases™.</p>
      <div class="hub-how-grid">
        <div><h3>On its own</h3><p>Buy any product to keep: the licensed fillable PDF, its guided quest in your Member Portal and the Infrastructure Analysis™ of your own answers to it.</p></div>
        <div><h3>Together, inside The .LLab™</h3><p>Every finished quest adds to one private record: Phase Readiness across The IV Phases™, your next step in each phase, your Legacy Statement, 30, 90 and 365-day check-ins, comparisons with your earlier runs, and the mission, vision, purpose and values you already wrote offered back in the next IP that asks for them.</p></div>
        <div><h3>Included or separate</h3><p><strong>Included with The .LLab Membership™:</strong> The IV Phases™ IP (${fourKeys.size}), ${ELI} (${prods.filter(isEli).length}) and ${BUILD} (${prods.filter(isBuild).length - 1} parts and the complete collection), plus the Infrastructure Analysis™. <strong>Separate purchases:</strong> The .LLab Creators™ and The .LLab Blueprint™ magazine. <strong>Partnership IP:</strong> included with Partnership™ levels, or buy it on its own. <strong>Free tools:</strong> open to everyone.</p></div>
      </div>
      <p class="fx-peek-note" style="margin-top:1.25rem;"><strong>Not sure where to start?</strong> <a href="enterprise-systems-library.html" style="text-decoration:underline;">The .LLab Enterprise Systems Library™</a> applies established methods inside The IV Phases™ in seven assessments, free to start in your portal, and points you to the products below that build on your own answers.</p>
      <p class="fx-peek-note" style="margin-top:.75rem;">Every product below has a <strong>Look inside</strong> preview: what it is, where it sits in The IV Phases™, what is inside, two sample prompts and how you get it.</p>
    </div>
  </section>

  <section class="fx" aria-label="Shop">
    <div class="fx-bar" role="region" aria-label="Filter and sort">
      <div class="wrap fx-bar-in">
        <div class="fx-chips" role="tablist">${FILTERS.map(([id, label]) => `<button type="button" class="fx-chip${id === 'all' ? ' is-on' : ''}" data-filter="${id}" id="${id === 'all' ? 'shop-all' : id}">${esc(label)} <span>${count(id)}</span></button>`).join('')}</div>
      </div>
    </div>
    <div class="wrap">
      <div class="fx-tools">
        <label class="fx-search"><span class="cat-label">Search</span><input id="cat-q" type="search" placeholder="Search products" autocomplete="off"></label>
        <label class="fx-sort"><span class="cat-label">Sort</span><select id="fx-sort"><option value="featured">Featured</option><option value="low">Price: low to high</option><option value="high">Price: high to low</option></select></label>
      </div>
      <p id="cat-count" class="fx-count" aria-live="polite">${items.length} products</p>
      <div class="fx-grid" id="fx-grid">
        ${gridHtml}
      </div>
      <p id="cat-none" class="cat-none" hidden>Nothing matches. Clear the search or pick another filter.</p>
    </div>
  </section>

  <section class="next-links" aria-label="Continue">
    <div class="wrap">
      <p class="eyebrow">Continue</p>
      <div class="next-grid"><a href="products.html"><span>The .LLab™</span><em>→</em></a><a href="partnership.html"><span>Partnership™</span><em>→</em></a></div>
    </div>
  </section>
</main>`;

let t = read('pages/legacy-library.html');
t = t.replace(/ data-field(-href|-src)?="[^"]*"/g, '');
const TITLE = 'The .LLab Products™ | Leadership Frameworks, Templates and Tools';
const DESC = 'Shop leadership infrastructure tools: values charter, decision playbook, leadership assessments, operating systems and succession plans. From $20, plus 16 free tools.';
t = t.replace(/<title>[\s\S]*?<\/title>/, `<title>${TITLE}</title>`);
t = t.replace(/(<meta name="description" content=")[^"]*/, `$1${DESC}`);
t = t.replace(/(<meta property="og:title" content=")[^"]*/, `$1${TITLE}`).replace(/(<meta property="og:description" content=")[^"]*/, `$1${DESC}`);
t = t.replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${TITLE}`).replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${DESC}`);
// Product structured data (schema.org ItemList of Product/Offer) from pricing.json, for search results.
{
  const ldItems = [...reg.products, ...reg.blueprint_series, ...reg.partner_ip]
    .filter((x) => !x.retired_from_sale && x.payment_link && String(x.price_display || '').replace(/[^\d.]/g, ''))
    .map((x, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'Product', name: x.name, description: x.description || '', brand: { '@type': 'Brand', name: 'The Co.LLab™' }, offers: { '@type': 'Offer', price: String(x.price_display).replace(/[^\d.]/g, ''), priceCurrency: 'USD', availability: 'https://schema.org/InStock', url: x.payment_link } } }));
  const ld = { '@context': 'https://schema.org', '@type': 'ItemList', name: TITLE, itemListElement: ldItems };
  t = t.replace(/<script type="application\/ld\+json" id="product-list-ld">[\s\S]*?<\/script>\n?/, '');
  t = t.replace('</head>', `<script type="application/ld+json" id="product-list-ld">${JSON.stringify(ld)}</script>\n</head>`);
}
t = t.replace(/legacy-library\.html/g, 'all-products.html');
t = t.replace(/"name": "The \.LLab Legacy Library™ — The Co\.LLab™"/, `"name": "${TITLE}"`).replace(/"description": "The \.LLab Legacy Library™[^"]*"/, `"description": "${DESC}"`).replace(/"name": "The \.LLab Legacy Library"/, '"name": "The .LLab Products"');
// the legacy-library entry in the lists goes back to a plain link; the hub entry is current
t = t.replace(/<a href="all-products\.html" aria-current="page">The \.LLab Legacy Library™<\/a>/g, '<a href="legacy-library.html">The .LLab Legacy Library™</a>');
t = t.replace(/<li><a href="all-products\.html">The \.LLab Products™<\/a><\/li>/g, '<li><a href="all-products.html" aria-current="page">The .LLab Products™</a></li>');
t = t.replace(/<li><a href="all-products\.html">The \.LLab Legacy Library™<\/a><\/li>/g, '<li><a href="legacy-library.html">The .LLab Legacy Library™</a></li>');
t = t.replace('<a href="think.html" class="is-on" aria-current="true">Knowledge + IP</a>', '<a href="think.html">Knowledge + IP</a>');
// the catalog is its own branch of the model (Products & Services); no other branch is highlighted
t = t.replace(/(<div class="model-ribbon"[\s\S]*?<\/ul>)/, (r) => r.replace(/ class="is-on" aria-current="true"/g, '').replace(/<a href="all-products\.html">Products &amp; Services<\/a>/, '<a href="all-products.html" class="is-on" aria-current="true">Products &amp; Services</a>'));
t = t.replace(/<main>[\s\S]*<\/main>/, main);
t = t.replace('<script>document.getElementById(\'year\')', `<script>(function () {
  var grid = document.getElementById('fx-grid'); if (!grid) return;
  var cards = [].slice.call(grid.querySelectorAll('.fx-card')), heads = [].slice.call(grid.querySelectorAll('.fx-group')), chips = [].slice.call(document.querySelectorAll('.fx-chip')), q = document.getElementById('cat-q'), sort = document.getElementById('fx-sort'), count = document.getElementById('cat-count'), none = document.getElementById('cat-none');
  var filter = 'all';
  function apply() {
    var v = q.value.trim().toLowerCase(), n = 0;
    cards.forEach(function (c) { var hit = (filter === 'all' || c.getAttribute('data-cat').split(' ').indexOf(filter) > -1) && (!v || c.textContent.toLowerCase().indexOf(v) > -1); c.hidden = !hit; if (hit) n++; });
    var by = sort.value, list = cards.slice().sort(function (a, b) { return by === 'low' ? a.dataset.price - b.dataset.price : by === 'high' ? b.dataset.price - a.dataset.price : a.dataset.order - b.dataset.order; });
    if (by === 'featured') { list.forEach(function (c) { grid.appendChild(c); }); heads.forEach(function (h) { var g = h.getAttribute('data-heading'); var first = cards.filter(function (c) { return c.getAttribute('data-group') === g; })[0]; if (first) grid.insertBefore(h, first); h.hidden = !cards.some(function (c) { return c.getAttribute('data-group') === g && !c.hidden; }); }); } else { list.forEach(function (c) { grid.appendChild(c); }); heads.forEach(function (h) { h.hidden = true; }); }
    chips.forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-filter') === filter); });
    count.textContent = n + (n === 1 ? ' product' : ' products'); none.hidden = n > 0;
  }
  function fromHash() {
    var h = location.hash.slice(1); var hit = chips.filter(function (b) { return b.id === h; })[0];
    if (hit) { filter = hit.getAttribute('data-filter'); apply(); return; }
    var card = /^ip-/.test(h) && document.getElementById(h);
    if (card) { filter = 'all'; q.value = ''; apply(); var d = card.querySelector('.fx-peek'); if (d) d.open = true; card.scrollIntoView({ block: 'start' }); }
  }
  chips.forEach(function (b) { b.addEventListener('click', function () { filter = b.getAttribute('data-filter'); apply(); }); });
  q.addEventListener('input', apply); sort.addEventListener('change', apply);
  window.addEventListener('hashchange', fromHash); fromHash();
})();</script>
<script>document.getElementById('year')`);
fs.writeFileSync(path.join(root, 'pages/all-products.html'), t);
console.log(`all-products.html: ${items.length} products · ${FILTERS.slice(1).map(([id, l]) => `${l} ${count(id)}`).join(' · ')}`);

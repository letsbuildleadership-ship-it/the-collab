// Enterprise Leadership Infrastructure™ from one source (content/enterprise-leadership.json):
//  - content/quests/eli-*.json                       the collection's open quests (free to start, analysed with Membership)
//  - content/quest-phases.json                       each quest's four-phase build guide (eli-* entries only)
//  - pages/enterprise-leadership-infrastructure.html  the .LLab™ collection: five pillars × The IV Phases™
//  - pages/enterprise.html                           the corporate Enterprise Offering (four engagement categories, inquiry)
// Page shell copied from facilitator-guide.html; run `node scripts/build-nav.mjs` afterwards. Idempotent.
// Run: node scripts/build-enterprise-leadership.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const eli = JSON.parse(read('content/enterprise-leadership.json'));
const esl = JSON.parse(read('content/enterprise-library.json'));
const pricing = JSON.parse(read('content/pricing.json'));
const products = new Map(pricing.products.map((p) => [p.key, p]));
const libTools = new Map(esl.tools.map((t) => [t.key, t]));
const methods = new Map(esl.methodologies.map((m) => [m.key, m]));
const pillars = new Map(eli.pillars.map((p) => [p.n, p]));
const PHASES = esl.phases.map((p) => `Phase ${p.roman} · ${p.name}`);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ul = (items) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
const INQUIRY = 'mailto:hello@wearethellab.com?subject=Enterprise%20Inquiry%20%C2%B7%20Enterprise%20Leadership%20Infrastructure%E2%84%A2';

// ---------- validation + quests ----------
const overlayPath = path.join(root, 'content/quest-phases.json');
let overlayText = fs.readFileSync(overlayPath, 'utf8').replace(/,\n    "eli-[^"]+": \{\n      "guide": \[\n(?:        \[.*\],?\n)+      \]\n    \}/g, '');
const guides = [];
for (const t of eli.tools) {
  if (!pillars.has(t.pillar)) throw new Error(`${t.key}: unknown pillar ${t.pillar}`);
  for (const k of t.related) if (!products.has(k)) throw new Error(`${t.key}: related ${k} is not in pricing.json`);
  for (const k of t.methods) if (!methods.has(k)) throw new Error(`${t.key}: unknown method ${k}`);
  if (libTools.has(t.key) || (products.has(t.key) && products.get(t.key).line !== eli.name)) throw new Error(`${t.key}: duplicates existing IP`);
  const quest = {
    key: t.key, open: false, collection: 'eli', title: t.name, phase: PHASES[t.phase], archetype: 'workbook',
    intro: `A tool from Enterprise Leadership Infrastructure™ (Pillar ${t.pillar} · ${pillars.get(t.pillar).name}). ${t.purpose} It applies ${t.methods.map((k) => methods.get(k).name).join(' and ')} (established, third-party methods) inside The IV Phases™. A structured self-assessment, not a validated psychometric instrument.`,
    pdfTitle: t.name, minAnswered: 0.6, scaleHint: esl.scaleHint,
    methods: t.methods.map((k) => methods.get(k).name), related: t.related, upsell: null, bands: esl.bands,
    nodes: t.nodes.map(([type, phase, prompt], i) => {
      const n = { id: `n${i + 1}`, section: PHASES[phase], phase, type: type === 's' ? 'scale' : 'text', prompt };
      if (type === 's') Object.assign(n, { min: 1, max: 5 });
      return n;
    }),
    closing: { id: 'commit', type: 'text', prompt: t.closing },
  };
  fs.writeFileSync(path.join(root, `content/quests/${t.key}.json`), `${JSON.stringify(quest, null, 1)}\n`);
  guides.push(`    ${JSON.stringify(t.key)}: {\n      "guide": [\n${t.guide.map((g) => `        ${JSON.stringify(g).replace('","', '", "')}`).join(',\n')}\n      ]\n    }`);
}
for (const [n, keys] of Object.entries(eli.existing)) for (const k of keys) if (!products.has(k) && !libTools.has(k)) throw new Error(`existing ${n}: ${k} not found`);
const end = overlayText.lastIndexOf('\n  }\n}');
overlayText = `${overlayText.slice(0, end)},\n${guides.join(',\n')}${overlayText.slice(end)}`;
JSON.parse(overlayText);
fs.writeFileSync(overlayPath, overlayText);

// ---------- shared shell ----------
const shell = read('pages/facilitator-guide.html');
const head = shell.slice(0, shell.indexOf('<main>'));
const foot = shell.slice(shell.indexOf('</main>') + '</main>'.length);
const style = `<style>
  .esl-grid2, .esl-grid3, .esl-grid4, .esl-grid5 { display: grid; gap: 1rem; margin-top: 2rem; }
  .esl-grid2 { grid-template-columns: repeat(2, minmax(0, 1fr)); } .esl-grid3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .esl-grid4 { grid-template-columns: repeat(4, minmax(0, 1fr)); } .esl-grid5 { grid-template-columns: repeat(5, minmax(0, 1fr)); }
  .esl-card { border: 1px solid var(--hairline-strong); border-radius: 18px; padding: 1.4rem 1.5rem; background: rgba(15,29,19,.72); }
  .esl-card h3 { margin: .35rem 0 .6rem; color: #fdf6ec; font-size: 1.2rem; }
  .esl-card p, .esl-card li { color: var(--white-dim); line-height: 1.6; }
  .esl-card strong, .esl-card em, .esl-card a { color: #fdf6ec; }
  .esl-card ul { padding-left: 1.1rem; margin: .4rem 0 0; }
  .esl-kick { margin: 0; font-size: .78rem; letter-spacing: .12em; text-transform: uppercase; font-weight: 800; color: #fdf6ec; }
  .esl-num { font-size: 2.4rem; font-weight: 800; color: #fdf6ec; line-height: 1; }
  .esl-tag { display: inline-block; margin: .6rem .3rem 0 0; font-size: .78rem; font-weight: 800; color: #fdf6ec; border: 1px solid var(--hairline-strong); border-radius: 999px; padding: .15rem .6rem; }
  .esl-tool dl { display: grid; grid-template-columns: 11rem minmax(0, 1fr); gap: .5rem 1.25rem; margin: 1rem 0 0; }
  .esl-tool dt { font-weight: 800; color: #fdf6ec; } .esl-tool dd { margin: 0; color: var(--white-dim); line-height: 1.6; } .esl-tool dd ul { margin: 0; }
  .esl-tool .hero-cta-row { margin-top: 1.25rem; gap: .6rem; }
  .esl-matrix { width: 100%; border-collapse: collapse; margin-top: 2rem; font-size: .92rem; }
  .esl-matrix th, .esl-matrix td { border: 1px solid var(--hairline-strong); padding: .7rem .8rem; vertical-align: top; color: var(--white-dim); text-align: left; }
  .esl-matrix th { color: #fdf6ec; font-weight: 800; background: rgba(15,29,19,.72); }
  .esl-matrix a { color: #fdf6ec; text-decoration: underline; }
  .esl-scroll { overflow-x: auto; }
  .esl-note { margin-top: 2rem; max-width: 70ch; color: var(--white-dim); line-height: 1.6; }
  @media (max-width: 1100px) { .esl-grid5 { grid-template-columns: repeat(3, minmax(0, 1fr)); } .esl-grid4 { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (max-width: 700px) { .esl-grid2, .esl-grid3, .esl-grid4, .esl-grid5 { grid-template-columns: 1fr; } .esl-tool dl { grid-template-columns: 1fr; } .esl-tool dt { margin-top: .4rem; } .esl-matrix { min-width: 640px; } }
</style>
</head>`;
const top = (slug, title, desc) => head
  .replace(/<title>[^<]*<\/title>/, `<title>${title} — The Co.LLab™</title>`)
  .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(desc)}`)
  .replace(/(<link rel="canonical" href=")[^"]*/, `$1https://wearethellab.com/pages/${slug}.html`)
  .replace(/(<meta property="og:title" content=")[^"]*/, `$1${title} — The Co.LLab™`)
  .replace(/(<meta property="og:url" content=")[^"]*/, `$1https://wearethellab.com/pages/${slug}.html`)
  .replace(/<style>[\s\S]*?<\/style>\s*<\/head>/, style)
  .replace('data-page="facilitator-guide"', `data-page="${slug}"`);

const nameOf = (k) => (products.get(k) || libTools.get(k)).name;
const hrefOf = (k) => (products.has(k) ? `all-products.html#ip-${k}` : `enterprise-systems-library.html#${k}`);
const linkOf = (k) => `<a href="${hrefOf(k)}">${esc(nameOf(k).replace(/^The \.LLab /, ''))}</a>`;
const toolLink = (t) => `<a href="#${t.key}">${esc(t.name.replace(/^The \.LLab /, ''))}</a>`;
const hierarchy = eli.hierarchy.map(([n, c, h], i) => `<div class="esl-card"><p class="esl-kick">Level ${i + 1}</p><h3><a href="${h}">${esc(n)}</a></h3><p>${esc(c)}</p></div>`).join('');
const hero = (eyebrow, h1, sub, ctas) => `
  <section class="hero" style="padding-bottom: clamp(1.5rem, 4vw, 2.5rem);">
    <div class="glow"></div>
    <div class="wrap" style="position:relative;">
      <p class="eyebrow">${eyebrow}</p>
      <h1 class="display" style="margin-top:1.25rem; font-size:clamp(2.2rem, 5.5vw, 4.4rem);">${h1}</h1>
      <p class="subhead" style="margin-top:1.25rem; max-width:48rem;">${sub}</p>
      <div class="hero-cta-row" style="margin-top:2rem;">${ctas}</div>
    </div>
  </section>`;
const band = (id, eyebrow, h2, body, sub = '') => `
  <section class="band" id="${id}">
    <div class="wrap">
      <p class="eyebrow">${eyebrow}</p>
      <h2 class="headline" style="margin-top:1.25rem; max-width:28ch;">${h2}</h2>${sub ? `\n      <p class="subhead" style="margin-top:1rem; max-width:62ch;">${sub}</p>` : ''}
      ${body}
    </div>
  </section>`;
const attribution = `<p class="esl-note" id="attribution"><strong>Our IP and established methods are kept separate.</strong> Enterprise Leadership Infrastructure™, The IV Phases™ of Leadership Infrastructure™, Omnidirectional Enterprise™, the Infrastructure Snapshot™, the Infrastructure Analysis™ and every .LLab™ tool are Co.LLab™ intellectual property. Systems Thinking, Agile, ITIL®, COBIT®, Lean, Change Management, DevOps, Six Sigma, OKRs and Knowledge Management belong to their authors and owners and are used as reference practices; The Co.LLab™ is not affiliated with, endorsed by or accredited by any of them and offers no certification. The assessments are structured self-assessments; they have not been scientifically validated.</p>`;

// ---------- page 1: the .LLab™ collection ----------
const n = eli.tools.length;
const pillarCards = eli.pillars.map((p) => {
  const mine = eli.tools.filter((t) => t.pillar === p.n);
  return `<div class="esl-card" id="pillar-${p.n}"><p class="esl-num">${p.n}</p><h3>${esc(p.name)}</h3><p><em>${esc(p.question)}</em></p>${ul(p.focus)}<p style="margin-top:.8rem;"><strong>New in this collection</strong></p><ul>${mine.map((t) => `<li>${toolLink(t)}</li>`).join('')}</ul><p style="margin-top:.8rem;"><strong>Existing .LLab™ IP it connects to</strong></p><ul>${eli.existing[p.n].map((k) => `<li>${linkOf(k)}</li>`).join('')}</ul></div>`;
}).join('');
const matrix = `<div class="esl-scroll"><table class="esl-matrix"><thead><tr><th>Pillar</th>${PHASES.map((p) => `<th>${esc(p)}</th>`).join('')}</tr></thead><tbody>${eli.pillars.map((p) => `<tr><th>${p.n} · ${esc(p.name)}</th>${PHASES.map((ph, i) => {
  const items = [...eli.tools.filter((t) => t.pillar === p.n && t.phase === i).map(toolLink), ...eli.existing[p.n].filter((k) => (products.get(k)?.phase || PHASES[libTools.get(k)?.phase]) === ph).map(linkOf)];
  return `<td>${items.join('<br />') || '—'}</td>`;
}).join('')}</tr>`).join('')}</tbody></table></div>`;
const toolCards = eli.tools.map((t) => {
  const p = pillars.get(t.pillar);
  return `
        <article class="esl-card esl-tool" id="${t.key}">
          <p class="esl-kick">Pillar ${t.pillar} · ${esc(p.name)} · ${esc(PHASES[t.phase])}</p>
          <h3 style="font-size:1.45rem;">${esc(t.name)}</h3>
          <span class="esl-tag">${esc(t.kind)}</span><span class="esl-tag">Co.LLab™ IP</span>
          <dl>
            <dt>Purpose</dt><dd>${esc(t.purpose)}</dd>
            <dt>Intended audience</dt><dd>${esc(t.audience)}</dd>
            <dt>Methodology</dt><dd>${esc(t.methodology)}</dd>
            <dt>Instructions for use</dt><dd>${ul(t.instructions)}</dd>
            <dt>Assessment process</dt><dd>${t.nodes.filter((x) => x[0] === 's').length} statements rated 1–5 and ${t.nodes.filter((x) => x[0] === 't').length} written answers, arranged across The IV Phases™, ending with one dated commitment.</dd>
            <dt>Scoring logic</dt><dd>Ratings are summed to a score from 8 to 40 and placed in a band (Emerging, Developing, Established, Embedded). The phase with the lowest average is where to build first. Written answers are kept as evidence and used, not scored.</dd>
            <dt>Organizational application</dt><dd>${esc(PHASES[t.phase])} of an enterprise implementation; use it in a facilitated session (see <a href="#facilitation">the facilitation format</a>) and re-take it to compare against your baseline.</dd>
            <dt>Measurement criteria</dt><dd>${esc(t.measures)}</dd>
            <dt>Related Co.LLab™ IP</dt><dd><ul>${t.related.map((k) => `<li>${linkOf(k)} (${esc(products.get(k).price_display)})</li>`).join('')}</ul></dd>
            <dt>Access</dt><dd>${esc(products.get(t.key).price_display)} to keep, or included with The .LLab Membership™ (full Infrastructure Analysis™ and PDF report). Use across an enterprise comes with an <a href="enterprise.html#engagements">Enterprise tier</a>.</dd>
          </dl>
          <div class="hero-cta-row">
            <a class="pill pill--solid" href="all-products.html#ip-${t.key}">${products.get(t.key).payment_link ? `Buy · ${esc(products.get(t.key).price_display)}` : 'Available soon'} <span class="arrow">→</span></a>
            <a class="pill" href="products.html#compare">Included with Membership</a>
          </div>
        </article>`;
}).join('');
const implementation = eli.implementation.map(([ph, when, verb, copy]) => `<div class="esl-card"><p class="esl-kick">${esc(when)}</p><h3>${esc(verb)} · ${esc(ph)}</h3><p>${esc(copy)}</p></div>`).join('');
const facilitation = eli.facilitation.map(([h, c]) => `<div class="esl-card"><p class="esl-kick">${esc(h)}</p><p>${esc(c)}</p></div>`).join('');
const access = eli.access.map(([h, k, c]) => `<div class="esl-card"><p class="esl-kick">${esc(k)}</p><h3>${esc(h)}</h3><p>${esc(c)}</p></div>`).join('');
const methodUse = esl.methodologies.map((m) => {
  const used = eli.tools.filter((t) => t.methods.includes(m.key));
  return `<div class="esl-card"><h3>${esc(m.name)}</h3><p>${esc(m.contributes)}</p>${used.length ? `<p style="margin-top:.6rem;"><strong>Applied in:</strong> ${used.map(toolLink).join(', ')}</p>` : `<p style="margin-top:.6rem;"><strong>Applied in:</strong> <a href="enterprise-systems-library.html#method-${m.key}">The .LLab Enterprise Systems Library™</a></p>`}</div>`;
}).join('');

const collectionTitle = 'Enterprise Leadership Infrastructure™';
const collectionMain = `<main>${hero('The .LLab™ · IP Collection', `Enterprise Leadership <strong>Infrastructure™.</strong>`,
  `The Co.LLab™'s body of intellectual property for leadership, talent, teams and organizational development: five strategic pillars, built through The IV Phases™ of Leadership Infrastructure™, with ${n} new interactive tools you work in your Member Portal™ alongside the .LLab™ IP you already know.`,
  `<a class="pill pill--solid" href="#tools">See the ${n} tools <span class="arrow">→</span></a><a class="pill" href="#pillars">The five pillars</a><a class="pill" href="#matrix">Pillars × Phases</a><a class="pill" href="enterprise.html">For organizations</a>`)}
${band('architecture', 'Where it sits', 'Six levels. <strong>One architecture.</strong>', `<div class="esl-grid3">${hierarchy}</div>`, 'Enterprise Leadership Infrastructure™ is Level 3: the IP itself. The .LLab™ is where it is developed, accessed and applied; Enterprise Implementation is where it is brought into organizations.')}
${band('pillars', 'The five strategic pillars', 'Five dimensions. <strong>Not five products.</strong>', `<div class="esl-grid5">${pillarCards}</div>`, 'Each pillar is a strategic dimension of the same enterprise. The tools below are mapped to a pillar and a phase so you build in order.')}
${band('matrix', 'The IV Phases™ mapping', 'Every tool, <strong>in its pillar and phase.</strong>', matrix, 'New tools in this collection and existing .LLab™ IP, together. Start in Phase I in the pillar where your enterprise is weakest.')}
${band('tools', `The collection · ${n} tools`, 'Usable now, <strong>connected to your own answers.</strong>', `<div class="esl-grid2" style="grid-template-columns:1fr;">${toolCards}</div>`, 'Each tool is a guided quest in your Member Portal™. Your entries are analysed by fixed rules against The IV Phases™, and the .LLab™ IP that builds on each tool is ordered by the phase where your answers show the most to build. Retake any tool to compare against your earlier result.')}
${band('implementation', 'Organizational implementation guide', 'Twenty-six weeks, <strong>four phases.</strong>', `<div class="esl-grid4">${implementation}</div>`, 'The sequence The Co.LLab™ uses in enterprise engagements. A leadership team can follow it on its own with an Enterprise tier.')}
${band('facilitation', 'Team facilitation format', 'One hour. <strong>One decision.</strong>', `<div class="esl-grid5">${facilitation}</div>`, 'For any tool used with a team. The facilitator works from the spread of ratings, never the average, and from the enterprise, never the person.')}
${band('methodologies', 'Established methodologies', 'Proven methods, <strong>applied inside The IV Phases™.</strong>', `<div class="esl-grid2">${methodUse}</div>${attribution}`)}
${band('membership', 'Access', 'Preview, practise, <strong>apply.</strong>', `<div class="esl-grid4">${access}</div><div class="hero-cta-row" style="margin-top:2rem;"><a class="pill pill--solid" href="login.html#join">Join free <span class="arrow">→</span></a><a class="pill" href="products.html#compare">Compare Membership and the Library Card</a><a class="pill" href="enterprise.html#engagements">Enterprise tiers</a></div>`)}
  <section class="next-links" aria-label="Continue">
    <div class="wrap">
      <p class="eyebrow">Continue</p>
      <div class="next-grid"><a href="enterprise.html"><span>The Co.LLab™ Enterprise</span><em>→</em></a><a href="enterprise-systems-library.html"><span>The .LLab Enterprise Systems Library™</span><em>→</em></a><a href="all-products.html"><span>The .LLab Products™</span><em>→</em></a></div>
    </div>
  </section>
</main>`;
fs.writeFileSync(path.join(root, 'pages/enterprise-leadership-infrastructure.html'),
  `${top('enterprise-leadership-infrastructure', collectionTitle, `Enterprise Leadership Infrastructure™: The Co.LLab™ IP collection for leadership, talent, teams and organizational development, built on five strategic pillars and The IV Phases™, with ${n} interactive tools in The .LLab™.`)}${collectionMain}${foot}`);

// ---------- page 2: the Enterprise Offering ----------
const tiers = new Map((pricing.enterprise_tiers || []).map((t) => [t.letter, t]));
const termLabel = (m) => (m >= 1200 ? 'Life of the enterprise' : `${m} months`);
const engagements = eli.engagements.map((e) => { const t = tiers.get(e.letter); return `<div class="esl-card" id="engagement-${e.letter.toLowerCase()}"><p class="esl-kick">Tier ${t.rank} · ${esc(e.phases)}</p><p class="esl-num" style="margin-top:.4rem;">${e.letter}</p><h3>${esc(e.name)}</h3><p class="esl-num" style="font-size:1.8rem;">${esc(t.price_display)}</p><p><strong>${esc(t.people_label || `Up to ${t.people} people`)} · ${esc(termLabel(t.term_months))}</strong></p><p style="margin-top:.6rem;">${esc(e.copy)}</p>${ul(e.includes)}<div class="hero-cta-row" style="margin-top:1rem;"><a class="pill pill--solid" href="${t.payment_link}" target="_blank" rel="noopener">Order <span class="arrow">→</span></a><a class="pill" href="${INQUIRY}">Talk to us first</a></div></div>`; }).join('');
const entTitle = 'The Co.LLab™ Enterprise';
const entMain = `<main>${hero('Strategic Partnership™ · The Co.LLab™ Enterprise', `Leadership infrastructure, <strong>built into your organization.</strong>`,
  `The Co.LLab™ brings Enterprise Leadership Infrastructure™ into organizations to develop leaders, teams, talent and the systems that let an enterprise keep its value through growth and transition.`,
  `<a class="pill pill--solid" href="${INQUIRY}">Start an enterprise inquiry <span class="arrow">→</span></a><a class="pill" href="#engagements">The four engagements</a><a class="pill" href="#ownership">Ownership &amp; use</a>`)}
${band('engagements', 'Four engagement categories', 'Assess. Develop. Lead. <strong>Preserve.</strong>', `<div class="esl-grid4">${engagements}</div>`, esc(eli.pricing._note))}
${band('ip', 'The IP behind the work', 'The .LLab™ develops the IP. <strong>Enterprise applies it.</strong>', `<div class="esl-grid5">${eli.pillars.map((p) => `<div class="esl-card"><p class="esl-num">${p.n}</p><h3><a href="enterprise-leadership-infrastructure.html#pillar-${p.n}">${esc(p.name)}</a></h3><p><em>${esc(p.question)}</em></p></div>`).join('')}</div><div class="hero-cta-row" style="margin-top:2rem;"><a class="pill" href="enterprise-leadership-infrastructure.html">Explore the IP collection <span class="arrow">→</span></a><a class="pill" href="enterprise-architecture.html">Strategic Enterprise Architecture</a></div>`, 'Every engagement uses the same five pillars, IV Phases™ and tools members use in The .LLab™, applied by The Co.LLab™ with your executives, leadership teams, managers and employees.')}
${band('ownership', 'Ownership and use', 'We own it. <strong>You use it.</strong>', `<div class="esl-grid4">${eli.access.map(([h, k, c]) => `<div class="esl-card"><p class="esl-kick">${esc(k)}</p><h3>${esc(h)}</h3><p>${esc(c)}</p></div>`).join('')}</div><p class="esl-note">The Co.LLab™ owns Enterprise Leadership Infrastructure™ and every .LLab™ tool. Your enterprise uses them for the people and term of its tier, under <a href="ip-license.html" style="text-decoration:underline;">The Co.LLab IP™ License &amp; Terms of Use</a>. Ownership never transfers.</p>${attribution}`)}
${band('inquiry', 'Enterprise inquiry', 'Tell us where your <strong>enterprise is going.</strong>', `<div class="esl-grid3"><div class="esl-card"><p class="esl-kick">1 · Order</p><p>Choose a tier. Your tools are in your Member Portal™ the moment payment clears, with an email of first steps and a link to book your kickoff.</p></div><div class="esl-card"><p class="esl-kick">2 · Add your people</p><p>Enter their emails in your portal. Each person is emailed their access and first steps.</p></div><div class="esl-card"><p class="esl-kick">3 · Follow the phases</p><p>Each phase arrives by email when it is due, with the tools, the facilitation format and a working session to book. A written engagement agreement confirms scope and schedule.</p></div></div><div class="hero-cta-row" style="margin-top:2rem;"><a class="pill pill--solid" href="${INQUIRY}">Email an enterprise inquiry <span class="arrow">→</span></a><a class="pill" href="contact.html">Contact Us</a></div><p class="esl-note">Enterprise sits beside <a href="partnership.html" style="text-decoration:underline;">Partnership™</a> under Strategic Partnership™: Partnership builds The Co.LLab™ with us; Enterprise builds leadership infrastructure inside your enterprise. Individuals start with <a href="products.html" style="text-decoration:underline;">The .LLab™</a>.</p>`)}
  <section class="next-links" aria-label="Continue">
    <div class="wrap">
      <p class="eyebrow">Continue</p>
      <div class="next-grid"><a href="enterprise-leadership-infrastructure.html"><span>Enterprise Leadership Infrastructure™</span><em>→</em></a><a href="partnership.html"><span>Partnership™</span><em>→</em></a></div>
    </div>
  </section>
</main>`;
fs.writeFileSync(path.join(root, 'pages/enterprise.html'),
  `${top('enterprise', entTitle, 'The Co.LLab™ Enterprise: Enterprise Assessment, Enterprise Development, Leadership & Team Infrastructure and Enterprise Preservation, built on Enterprise Leadership Infrastructure™ and The IV Phases™.')}${entMain}${foot}`);
console.log(`built ${guides.length} eli quests, enterprise-leadership-infrastructure.html and enterprise.html`);

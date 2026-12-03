// The .LLab Enterprise Systems Library™ from one source (content/enterprise-library.json):
//  - content/quests/lib-*.json        the library's open quests (free to start, analysed with Membership)
//  - content/quest-phases.json         each quest's four-phase build guide
//  - pages/enterprise-systems-library.html  the public page (architecture, methodology map, tools, access)
// The page shell (head, header, ribbon, footer) is copied from facilitator-guide.html; run
// `node scripts/build-nav.mjs` afterwards so the menus mark this page. Idempotent.
// Run: node scripts/build-enterprise-library.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const lib = JSON.parse(read('content/enterprise-library.json'));
const pricing = JSON.parse(read('content/pricing.json'));
const products = new Map(pricing.products.map((p) => [p.key, p]));
const membership = pricing.memberships.find((m) => m.key === 'membership');
const methods = new Map(lib.methodologies.map((m) => [m.key, m]));
const PHASES = lib.phases.map((p) => `Phase ${p.roman} · ${p.name}`);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---------- quests ----------
const overlayPath = path.join(root, 'content/quest-phases.json');
// The overlay is hand-formatted (one guide row per line), so library entries are written as text
// at its end, in the same style, replacing any earlier library entries; the rest is left untouched.
let overlayText = fs.readFileSync(overlayPath, 'utf8').replace(/,\n    "lib-[^"]+": \{\n      "guide": \[\n(?:        \[.*\],?\n)+      \]\n    \}/g, '');
const guides = [];
let built = 0;
for (const t of lib.tools) {
  for (const k of t.related) if (!products.has(k)) throw new Error(`${t.key}: related ${k} is not in pricing.json`);
  for (const k of t.methods) if (!methods.has(k)) throw new Error(`${t.key}: unknown method ${k}`);
  if (t.existing) { if (!products.has(t.key)) throw new Error(`${t.key}: existing IP not in pricing.json`); continue; }
  const quest = {
    key: t.key,
    open: true,
    library: true,
    title: t.name,
    phase: PHASES[t.phase],
    archetype: 'workbook',
    intro: t.intro,
    pdfTitle: t.name,
    minAnswered: 0.6,
    scaleHint: lib.scaleHint,
    methods: t.methods.map((k) => methods.get(k).name),
    related: t.related,
    upsell: null,
    bands: lib.bands,
    nodes: t.nodes.map(([type, phase, prompt], i) => {
      const n = { id: `n${i + 1}`, section: `${PHASES[phase]}`, phase, type: type === 's' ? 'scale' : 'text', prompt };
      if (type === 's') Object.assign(n, { min: 1, max: 5 });
      return n;
    }),
    closing: { id: 'commit', type: 'text', prompt: t.closing },
  };
  fs.writeFileSync(path.join(root, `content/quests/${t.key}.json`), `${JSON.stringify(quest, null, 1)}\n`);
  guides.push(`    ${JSON.stringify(t.key)}: {\n      "guide": [\n${t.guide.map((g) => `        ${JSON.stringify(g).replace('","', '", "')}`).join(',\n')}\n      ]\n    }`);
  built += 1;
}
const end = overlayText.lastIndexOf('\n  }\n}');
overlayText = `${overlayText.slice(0, end)},\n${guides.join(',\n')}${overlayText.slice(end)}`;
JSON.parse(overlayText);
fs.writeFileSync(overlayPath, overlayText);

// ---------- page ----------
const shell = read('pages/facilitator-guide.html');
const head = shell.slice(0, shell.indexOf('<main>'));
const foot = shell.slice(shell.indexOf('</main>') + '</main>'.length);
const title = 'The .LLab Enterprise Systems Library™';
const desc = 'The IV Phases™ of Leadership Infrastructure™ with established enterprise methodologies (Systems Thinking, Lean, ITIL®, COBIT®, DevOps, Agile, Six Sigma, OKRs, Change Management, Knowledge Management) applied inside each phase, and seven interactive assessments in the Member Portal™.';
const style = `<style>
  .esl-layers { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1rem; margin-top: 2rem; counter-reset: layer; }
  .esl-card { border: 1px solid var(--hairline-strong); border-radius: 18px; padding: 1.4rem 1.5rem; background: rgba(15,29,19,.72); }
  .esl-card h3 { margin: .35rem 0 .6rem; color: #fdf6ec; font-size: 1.2rem; }
  .esl-card p, .esl-card li { color: var(--white-dim); line-height: 1.6; }
  .esl-card strong, .esl-card em { color: #fdf6ec; }
  .esl-kick { margin: 0; font-size: .78rem; letter-spacing: .12em; text-transform: uppercase; font-weight: 800; color: #fdf6ec; }
  .esl-tag { display: inline-block; margin-top: .8rem; font-size: .78rem; font-weight: 800; color: #fdf6ec; border: 1px solid var(--hairline-strong); border-radius: 999px; padding: .15rem .6rem; }
  .esl-phases { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1rem; margin-top: 2rem; }
  .esl-phases ul { padding-left: 1.1rem; margin: .4rem 0 0; }
  .esl-methods { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; margin-top: 2rem; }
  .esl-origin { font-size: .92rem; }
  .esl-tools { display: grid; gap: 1.25rem; margin-top: 2rem; }
  .esl-tool dl { display: grid; grid-template-columns: 11rem minmax(0, 1fr); gap: .5rem 1.25rem; margin: 1rem 0 0; }
  .esl-tool dt { font-weight: 800; color: #fdf6ec; }
  .esl-tool dd { margin: 0; color: var(--white-dim); line-height: 1.6; }
  .esl-tool dd ul { margin: 0; padding-left: 1.1rem; }
  .esl-tool .hero-cta-row { margin-top: 1.25rem; gap: .6rem; }
  .esl-access { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1rem; margin-top: 2rem; }
  .esl-note { margin-top: 2rem; max-width: 70ch; color: var(--white-dim); line-height: 1.6; }
  @media (max-width: 1000px) { .esl-layers, .esl-phases, .esl-access { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (max-width: 700px) { .esl-layers, .esl-phases, .esl-methods, .esl-access { grid-template-columns: 1fr; } .esl-tool dl { grid-template-columns: 1fr; } .esl-tool dt { margin-top: .4rem; } }
</style>
</head>`;
const top = head
  .replace(/<title>[^<]*<\/title>/, `<title>${title} — The Co.LLab™</title>`)
  .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(desc)}`)
  .replace(/(<link rel="canonical" href=")[^"]*/, '$1https://wearethellab.com/pages/enterprise-systems-library.html')
  .replace(/(<meta property="og:title" content=")[^"]*/, `$1${title} — The Co.LLab™`)
  .replace(/(<meta property="og:url" content=")[^"]*/, '$1https://wearethellab.com/pages/enterprise-systems-library.html')
  .replace(/<style>[\s\S]*?<\/style>\s*<\/head>/, style)
  .replace('data-page="facilitator-guide"', 'data-page="enterprise-systems-library"');

const ul = (items) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
const methodName = (k) => methods.get(k).name;
const toolHref = (t) => (t.existing ? `all-products.html#ip-${t.key}` : `quest.html?key=${t.key}`);
const relatedLinks = (t) => t.related.filter((k) => !(t.existing && k === t.key)).map((k) => `<a href="all-products.html#ip-${k}" style="text-decoration:underline;">${esc(products.get(k).name)}</a> <span class="esl-origin">(${esc(products.get(k).phase)}, ${esc(products.get(k).price_display)})</span>`);

const layers = lib.layers.map((l, i) => `
        <div class="esl-card">
          <p class="esl-kick">Layer ${i + 1} · ${esc(l.role)}</p>
          <h3><a href="${l.href}">${esc(l.name)}</a></h3>
          <p>${esc(l.copy)}</p>
          <span class="esl-tag">${l.ours ? 'Co.LLab™ IP' : 'Established third-party methods'}</span>
        </div>`).join('');

const phases = lib.phases.map((p, i) => `
        <div class="esl-card">
          <p class="esl-kick">Phase ${p.roman}</p>
          <h3>${esc(p.name)}</h3>
          <p><em>${esc(p.question)}</em></p>
          <p style="margin-top:.8rem;"><strong>Methods applied</strong></p>
          ${ul(p.methods.map((k) => (k === 'agile' && p.use ? `${methodName(k)} (${p.use.toLowerCase()})` : methodName(k))))}
          <p style="margin-top:.8rem;"><strong>Practices built</strong></p>
          ${ul(p.practices)}
          <p style="margin-top:.8rem;"><strong>Library tools</strong></p>
          <ul>${lib.tools.filter((t) => t.phase === i).map((t) => `<li><a href="#${t.key}" style="text-decoration:underline;">${esc(t.name.replace(/^The \.LLab /, ''))}</a></li>`).join('')}</ul>
        </div>`).join('');

const methodCards = lib.methodologies.map((m) => {
  const where = lib.phases.filter((p) => p.methods.includes(m.key)).map((p) => `Phase ${p.roman}`);
  return `
        <div class="esl-card" id="method-${m.key}">
          <p class="esl-kick">${esc(where.join(' · '))}</p>
          <h3>${esc(m.name)}</h3>
          <p><strong>${esc(m.focus)}.</strong> ${esc(m.contributes)}</p>
          <p class="esl-origin" style="margin-top:.6rem;"><strong>Source:</strong> ${esc(m.origin)}</p>
        </div>`;
}).join('');

const tools = lib.tools.map((t) => {
  const access = t.existing
    ? `Co.LLab™ IP. Included with <a href="products.html#compare" style="text-decoration:underline;">${esc(membership.name)}</a>, or buy it to keep (${esc(products.get(t.key).price_display)}).`
    : 'Free to start with a free account: your Infrastructure Snapshot™. The full Infrastructure Analysis™, PDF report and IP matched to your weakest phase are part of Membership.';
  const methodLine = t.methods.length ? t.methods.map((k) => `<a href="#method-${k}" style="text-decoration:underline;">${esc(methodName(k))}</a>`).join(', ') : 'The IV Phases™ (Co.LLab™ IP)';
  const rel = relatedLinks(t);
  return `
        <article class="esl-card esl-tool" id="${t.key}">
          <p class="esl-kick">${esc(t.spans ? `${PHASES[t.phase]} · ${t.spans}` : PHASES[t.phase])}</p>
          <h3 style="font-size:1.45rem;">${esc(t.name)}</h3>
          <dl class="esl-lead">
            <dt>Purpose</dt><dd>${esc(t.purpose)}</dd>
          </dl>
          <details class="cb-more"><summary>How it works</summary>
          <dl>
            <dt>Methodology</dt><dd>${esc(t.methodology)} <br /><span class="esl-origin">Draws on: ${methodLine}.</span></dd>
            <dt>What you bring</dt><dd>${ul(t.inputs)}</dd>
            <dt>Assessment criteria</dt><dd>${esc(t.criteria)}</dd>
            <dt>What you get</dt><dd>${access}</dd>
            <dt>Put it to work</dt><dd>${ul(t.guidance)}</dd>
            ${rel.length ? `<dt>IP that builds on it</dt><dd><ul>${rel.map((r) => `<li>${r}</li>`).join('')}</ul></dd>` : ''}
          </dl>
          </details>
          <div class="hero-cta-row">
            <a class="pill pill--solid" href="${toolHref(t)}">${t.existing ? 'Look inside' : 'Start free in my portal'} <span class="arrow">→</span></a>
            ${t.existing ? '<a class="pill" href="products.html#compare">Compare access</a>' : '<a class="pill" href="login.html#join">Join free</a>'}
          </div>
        </article>`;
}).join('');

const who = lib.positioning.who.map(([h, c]) => `<div class="esl-card"><h3>${esc(h)}</h3><p>${esc(c)}</p></div>`).join('');
const builds = lib.positioning.builds.map(([h, p]) => `<li><strong>${esc(h)}</strong> · ${esc(p)}</li>`).join('');
const toolCount = lib.tools.length;

const main = `<main>
  <section class="hero" style="padding-bottom: clamp(1.5rem, 4vw, 2.5rem);">
    <div class="glow"></div>
    <div class="wrap" style="position:relative;">
      <p class="eyebrow">The .LLab™ · Methodology &amp; Enterprise Systems</p>
      <h1 class="display" style="margin-top:1.25rem; font-size:clamp(2.2rem, 5.5vw, 4.4rem);">Proven methods, <strong>built into The IV Phases™.</strong></h1>
      <p class="subhead" style="margin-top:1.25rem; max-width:48rem;">${esc(lib.name)} puts established enterprise methodologies to work inside The Co.LLab™'s own architecture, The IV Phases™ of Leadership Infrastructure™, with ${toolCount} interactive assessments you work in your Member Portal™. For enterprise founders, owners planning an exit or transfer, executives, and organizations in a leadership or ownership transition.</p>
      <div class="hero-cta-row" style="margin-top:2rem;">
        <a class="pill pill--solid" href="#tools">See the ${toolCount} tools <span class="arrow">→</span></a>
        <a class="pill" href="#phases-methods">The methodology map</a>
        <a class="pill" href="#membership">How it connects to Membership</a>
      </div>
    </div>
  </section>

  <section class="band" id="architecture" style="padding-top:0;">
    <div class="wrap">
      <p class="eyebrow">The architecture</p>
      <h2 class="headline" style="margin-top:1.25rem; max-width:26ch;">Four layers. <strong>The IV Phases™ hold the methods, not the other way round.</strong></h2>
      <div class="esl-layers">${layers}
      </div>
    </div>
  </section>

  <section class="band" id="phases-methods">
    <div class="wrap">
      <p class="eyebrow">Methodology Integration Layer</p>
      <h2 class="headline" style="margin-top:1.25rem; max-width:26ch;">Which method serves <strong>which phase.</strong></h2>
      <p class="subhead" style="margin-top:1rem; max-width:62ch;">Each phase keeps its own question. The methods are tools for answering it.</p>
      <div class="esl-phases">${phases}
      </div>
      <h3 class="headline" style="margin-top:3rem; font-size:clamp(1.4rem,3vw,2rem);">The ${lib.methodologies.length} reference methodologies</h3>
      <div class="esl-methods">${methodCards}
      </div>
      <p class="esl-note" id="attribution"><strong>Established methods and Co.LLab™ IP are kept separate.</strong> The methodologies above belong to their authors and owners; the explanations here are our own and reproduce no certification material. The Co.LLab™ is not affiliated with, endorsed by or accredited by AXELOS, PeopleCert, ISACA, Motorola or any certification body, and offers no certification in these methods. Omnidirectional Enterprise™, The IV Phases™, Leadership Infrastructure™, the Infrastructure Snapshot™, the Infrastructure Analysis™ and every .LLab™ tool are Co.LLab™ intellectual property.</p>
    </div>
  </section>

  <section class="band" id="tools">
    <div class="wrap">
      <p class="eyebrow">The library · ${toolCount} tools</p>
      <h2 class="headline" style="margin-top:1.25rem; max-width:26ch;">Practical, interactive, <strong>and connected to your own answers.</strong></h2>
      <p class="subhead" style="margin-top:1rem; max-width:62ch;">Each tool is a guided quest in your Member Portal™. What you enter is analysed against that tool's method, and the .LLab™ IP that builds on it is matched to the phase where you have the most to build.</p>
      <div class="esl-tools">${tools}
      </div>
    </div>
  </section>

  <section class="band" id="membership">
    <div class="wrap">
      <p class="eyebrow">The IP and Membership</p>
      <h2 class="headline" style="margin-top:1.25rem; max-width:26ch;">The IP is the method. <strong>Membership is where it works on your enterprise.</strong></h2>
      <p class="subhead" style="margin-top:1rem; max-width:62ch;">The library and every .LLab™ product are the intellectual and practical foundation of The .LLab Membership™, not a separate shelf of documents. One private record in your portal connects them.</p>
      <div class="esl-access">
        <div class="esl-card"><p class="esl-kick">No account</p><h3>Read and download</h3><p>This page, every <a href="all-products.html" style="text-decoration:underline;">Look inside</a> preview and the free-tool PDFs.</p></div>
        <div class="esl-card"><p class="esl-kick">Free account</p><h3>Work the library</h3><p>Every library assessment, saved as you go, with your Infrastructure Snapshot™: score, band, what is working, how much to build and the next IP to look at.</p></div>
        <div class="esl-card"><p class="esl-kick">${esc(membership.name)}</p><h3>The full analysis</h3><p>The Infrastructure Analysis™ of every assessment, the PDF report, Phase Readiness across The IV Phases™, retake comparisons, check-ins at 30, 90 and 365 days, and every IV Phases™ product unlocked (${esc(membership.plans.map((p) => p.price_display).join(' or '))}).</p></div>
        <div class="esl-card"><p class="esl-kick">Buy to keep</p><h3>One product</h3><p>Any .LLab™ product on its own, with its guided quest and its own analysis, from <a href="all-products.html" style="text-decoration:underline;">The .LLab Products™</a>.</p></div>
      </div>
      <h3 class="headline" style="margin-top:3rem; font-size:clamp(1.4rem,3vw,2rem);">How what you enter becomes recommendations</h3>
      <div class="esl-methods">
        <div class="esl-card"><p class="esl-kick">Your entries</p><p>Your ratings and written answers stay exactly as you wrote them, private to your account (shared only with a team you choose to join).</p></div>
        <div class="esl-card"><p class="esl-kick">The analysis</p><p>Fixed rules read them against the tool's method and The IV Phases™: low ratings and thin answers become the build list, each with the evidence from your own words.</p></div>
        <div class="esl-card"><p class="esl-kick">Matched IP</p><p>Each tool names the .LLab™ products that build on it, ordered by the phase where your answers show the most to build, with a link to each Look inside.</p></div>
        <div class="esl-card"><p class="esl-kick">Carried forward</p><p>Mission, vision, purpose and values you have already written are offered back in later tools, never filled in for you, and every finished tool adds to Phase Readiness.</p></div>
      </div>
      <div class="hero-cta-row" style="margin-top:2rem;">
        <a class="pill pill--solid" href="login.html#join">Join free <span class="arrow">→</span></a>
        <a class="pill" href="products.html#compare">Compare access</a>
        <a class="pill" href="all-products.html#how-ip-works">How the IP works in The .LLab™</a>
      </div>
    </div>
  </section>

  <section class="band" id="who">
    <div class="wrap">
      <p class="eyebrow">Who it is for</p>
      <h2 class="headline" style="margin-top:1.25rem; max-width:26ch;">For enterprises in growth, <strong>or in transition.</strong></h2>
      <div class="esl-access">${who}</div>
      <div class="esl-card" style="margin-top:1.25rem;">
        <p class="esl-kick">What the library builds</p>
        <ul style="margin-top:.6rem;">${builds}</ul>
      </div>
      <p class="esl-note">Enterprises that want The Co.LLab™ to build this with them work through <a href="partnership.html" style="text-decoration:underline;">Partnership™</a>.</p>
    </div>
  </section>

  <section class="next-links" aria-label="Continue">
    <div class="wrap">
      <p class="eyebrow">Continue</p>
      <div class="next-grid"><a href="all-products.html"><span>The .LLab Products™</span><em>→</em></a><a href="partnership.html"><span>Partnership™</span><em>→</em></a></div>
    </div>
  </section>
</main>`;

fs.writeFileSync(path.join(root, 'pages/enterprise-systems-library.html'), `${top}${main}${foot}`);
console.log(`built ${built} library quests and pages/enterprise-systems-library.html`);

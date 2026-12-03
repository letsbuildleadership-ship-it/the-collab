// Builds pages/creator-build.html (The .LLab Creator Business Build™) from
// content/creator-build/index.json, using pages/creator.html as the shell for
// the head, header, model ribbon and footer. The page carries only the public
// outline (titles and one-line summaries); the documents themselves are served
// by netlify/functions/creator-build.js after a server-side access check.
// It also builds what each part sells, from the same sources: the licensed PDF of
// every part in content/pricing.json (line "creator-build") in content/library/,
// and its guided quest in content/quests/ (one prompt pair per Build Roadmap step,
// one prompt per guide without steps).
// Run: node scripts/build-creator-build.mjs && node scripts/build-nav.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const idx = JSON.parse(fs.readFileSync(path.join(root, 'content/creator-build/index.json'), 'utf8'));
const shell = fs.readFileSync(path.join(root, 'pages/creator.html'), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const require = createRequire(import.meta.url);
const cb = require('../netlify/functions/lib/creator-build.js');
const reg = JSON.parse(fs.readFileSync(path.join(root, 'content/pricing.json'), 'utf8'));
const PARTS = reg.products.filter((p) => p.line === 'creator-build');
const covers = (p, sectionId) => (p.build_sections || []).some((x) => x === '*' || x === sectionId);
const partFor = (sectionId) => PARTS.find((p) => !(p.build_sections || []).includes('*') && covers(p, sectionId));
const COMPLETE = PARTS.find((p) => (p.build_sections || []).includes('*'));
const shortName = (p) => p.name.replace(/^The \.LLab Creator Business Build™ · /, '');

const PHASE_OF = { start: 0, oe: 0, 'phase-1': 0, 'phase-2': 1, toolkit: 1, 'phase-3': 2, lab: 2, 'phase-4': 3, methods: 3, library: 3 };
const PHASE_LABEL = ['Phase I · Foundations', 'Phase II · Infrastructure Planning & Management', 'Phase III · Internal Operating Systems', 'Phase IV · Preservation'];

// The build map: A (the idea) through The IV Phases™ to Z (the enterprise, built and connected), each phase with the part that sells it.
const PHASE_LINE = ['Know who you are and what you stand on.', 'Decide what to build and how it connects.', 'Build the systems that make it run.', 'Make it last beyond any one person.'];
const PHASE_SEC = ['phase-1', 'phase-2', 'phase-3', 'phase-4'];
const ROMAN = ['I', 'II', 'III', 'IV'];
// Purchase goes straight to the part's Stripe Payment Link (as on the shop); before a link exists it opens the shop card.
const buyHref = (p) => p.payment_link && !p.stripe_pending ? `href="${esc(p.payment_link)}" target="_blank" rel="noopener"` : `href="all-products.html#ip-${p.key}"`;
const partChip = (p, label) => p ? `<a class="cb-chip" ${buyHref(p)} data-ip="all-products.html#ip-${p.key}"><span>${esc(label || shortName(p))}</span><b>${esc(p.price_display)}</b></a>` : '';
const ACROSS = ['oe', 'toolkit', 'lab', 'methods'].map(partFor).filter(Boolean);
const OUTCOME = ['A formed, registered enterprise with its identity set.', 'Banking, domain, workspace and records in place.', 'Website, payments and customer operations running.', 'Security, governance and continuity built to last.'];
const buildMap = `
  <section class="cb-map" id="build" aria-labelledby="build-h">
    <div class="wrap">
      <p class="eyebrow">Omnidirectional Enterprise™ · The IV Phases™</p>
      <h2 class="headline" id="build-h" style="margin-top:1rem; max-width:22ch;">From A to <strong>Z.</strong></h2>
      <p class="cb-map-sub">A is the idea. Z is your enterprise: built, operating and connected.</p>
      <ol class="cb-journey">
        <li class="cb-end"><span class="cb-end-mark">A</span><span><small>Start</small>Your idea</span></li>${[0, 1, 2, 3].map((i) => `
        <li class="cb-phase">
          <p class="cb-phase-head"><span class="cb-badge">${ROMAN[i]}</span><span><small>Phase ${ROMAN[i]}</small>${esc(PHASE_LABEL[i].replace(/^Phase [IV]+ · /, ''))}</span></p>
          <p class="cb-phase-line">${esc(PHASE_LINE[i])}</p>
          <p class="cb-outcome"><small>You leave with</small>${esc(OUTCOME[i])}</p>
          ${partChip(partFor(PHASE_SEC[i]), 'Purchase')}
        </li>`).join('')}
        <li class="cb-end cb-end--z"><span class="cb-end-mark">Z</span><span><small>Built</small>Your enterprise, connected to <a href="omnidirectional-enterprise.html">Omnidirectional Enterprise™</a> and built to join <a href="community.html">The Co.LLab+ Marketplace™</a> <em>(in development)</em></span></li>
      </ol>
      <ul class="cb-stats" aria-label="What is inside">
        <li><b>IV</b><span>Phases</span></li>
        <li><b>${idx.sections.filter((s) => s.id !== 'library').reduce((n, s) => n + s.docs.length, 0)}</b><span>Guides</span></li>
        <li><b>${idx.resources.length}</b><span>Worksheets &amp; templates</span></li>
        <li><b>1</b><span>Enterprise, built</span></li>
      </ul>
      <div class="cb-across">
        <p class="cb-across-label">Across every phase</p>
        <div class="cb-chip-row">${ACROSS.map((p) => partChip(p)).join('')}</div>
      </div>
      ${COMPLETE ? `<div class="cb-complete">
        <p><strong>${esc(shortName(COMPLETE))}</strong> · A to Z, one license · <b>${esc(COMPLETE.price_display)}</b></p>
        <a ${buyHref(COMPLETE)} data-ip="all-products.html#ip-${COMPLETE.key}" class="pill pill--solid">Purchase <span class="arrow">→</span></a>
      </div>` : ''}
      <p class="cb-access" id="cb-access" role="status">${esc(idx.access.public_message)}</p>
      <div class="hero-cta-row" id="cb-access-actions" style="margin-top:1.25rem;">
        <a href="login.html" class="pill">Sign in <span class="arrow">→</span></a>
        <a href="products.html#membership" class="pill pill--solid">The .LLab Membership™ <span class="arrow">→</span></a>
      </div>
    </div>
  </section>`;

const TITLE = idx.title;
const DESC = 'An implementation library inside The .LLab Creators™: form, set up, build and run a digital business in order, with The IV Phases™ and Omnidirectional Enterprise™. 49 guides, 25 resources.';
const PAGE_URL = 'https://wearethellab.com/pages/creator-build.html';

let head = shell.slice(0, shell.indexOf('<main>'));
head = head
  .replace(/<title>[^<]*<\/title>/, `<title>${esc(TITLE)} — The Co.LLab™</title>`)
  .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(DESC)}`)
  .replace(/(<link rel="canonical" href=")[^"]*/, `$1${PAGE_URL}`)
  .replace(/(<meta property="og:title" content=")[^"]*/, `$1${esc(TITLE)} — The Co.LLab™`)
  .replace(/(<meta property="og:description" content=")[^"]*/, `$1${esc(DESC)}`)
  .replace(/(<meta property="og:url" content=")[^"]*/, `$1${PAGE_URL}`)
  .replace(/(<meta name="twitter:title" content=")[^"]*/, `$1${esc(TITLE)} — The Co.LLab™`)
  .replace(/(<meta name="twitter:description" content=")[^"]*/, `$1${esc(DESC)}`)
  .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">
${JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebPage', '@id': `${PAGE_URL}#webpage`, url: PAGE_URL, name: TITLE, description: DESC, inLanguage: 'en-US', isPartOf: { '@id': 'https://wearethellab.com/#website' }, about: { '@id': 'https://wearethellab.com/#organization' }, breadcrumb: { '@id': `${PAGE_URL}#breadcrumb` } },
      { '@type': 'BreadcrumbList', '@id': `${PAGE_URL}#breadcrumb`, itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'The Co.LLab™', item: 'https://wearethellab.com/' },
        { '@type': 'ListItem', position: 2, name: 'The .LLab Creators', item: 'https://wearethellab.com/pages/creator.html' },
        { '@type': 'ListItem', position: 3, name: TITLE, item: PAGE_URL },
      ] },
    ],
  }, null, 2)}
</script>`);
const tail = shell.slice(shell.indexOf('</main>')).replace('<script src="../js/oe-figures.js" defer></script>\n', '').replace('</body>', '<script src="../js/creator-build.js" defer></script>\n</body>');

const nav = idx.sections.map((s) => `
          <li><a href="#sec-${s.id}">${esc(s.title)}</a></li>`).join('');

const sections = idx.sections.map((s) => `
        <section class="cb-section" id="sec-${s.id}" aria-labelledby="sec-${s.id}-h">
          <h3 id="sec-${s.id}-h">${esc(s.title)}</h3>
          <p class="cb-section-sum">${esc(s.summary)}</p>${(() => { const p = s.docs.every((d) => d.public) ? null : partFor(s.id); return p ? `
          <p class="cb-part">${partChip(p, 'Purchase')}<span>or The .LLab Membership™</span></p>` : s.id === 'library' && COMPLETE ? `
          <p class="cb-part">${partChip(COMPLETE, 'Purchase')}<span>or The .LLab Membership™</span></p>` : ''; })()}
          <details class="cb-more"${s.id === 'start' ? ' open' : ''}><summary>${s.docs.length === 1 ? 'See what is inside' : `See the ${s.docs.length} guides`}</summary>
          <ul class="cb-doc-list">${s.docs.map((d) => `
            <li data-doc="${d.id}"><a href="#doc=${d.id}"><span class="cb-doc-title">${esc(d.title)}</span><span class="cb-doc-sum">${esc(d.summary)}</span>${d.public ? '<span class="cb-tag">Open to all</span>' : '<span class="cb-tag cb-tag--member">Part or Membership</span>'}</a></li>`).join('')}
          </ul>
          </details>
        </section>`).join('');

const cats = [...new Set(idx.resources.map((r) => r.category))];
const resources = cats.map((c) => `
          <div class="cb-res-group">
            <h4>${esc(c)}</h4>
            <ol class="cb-res-list">${idx.resources.filter((r) => r.category === c).map((r) => `
              <li value="${r.number}"><a href="#res=${r.id}">${esc(r.title)}</a> <span>${esc(r.phase)}</span></li>`).join('')}
            </ol>
          </div>`).join('');

const partRows = PARTS.map((p) => `
            <li><a ${buyHref(p)} data-ip="all-products.html#ip-${p.key}"><span class="cb-doc-title">${esc(shortName(p))}</span><span class="cb-doc-sum">${esc(p.phase)}</span><span class="cb-tag cb-tag--member">Purchase · ${esc(p.price_display)}</span></a></li>`).join('');

const main = `<main>

  <section class="hero" style="padding-bottom: clamp(1.5rem, 4vw, 2.5rem);">
    <div class="glow"></div>
    <div class="wrap" style="position:relative;">
      <p class="eyebrow">The .LLab Creators™ · Creator Infrastructure™</p>
      <h1 class="display" style="margin-top:1.5rem; font-size:clamp(2.1rem, 6vw, 5rem);">From formation to an <em>operating</em> <strong>digital enterprise.</strong></h1>
      <p class="subhead" style="margin-top:2rem;">Form it. Build it. Run it. Preserve it. From A to Z, on The IV Phases™.</p>
      <div class="hero-cta-row">
        <a href="#doc=start-introduction" class="pill pill--solid">Start Here, free <span class="arrow">→</span></a>
        <a href="#build" class="pill">See the build <span class="arrow">→</span></a>
      </div>
    </div>
  </section>

${buildMap}

  <section class="cb-library" id="library" aria-label="${esc(TITLE)}">
    <div class="wrap cb-layout">
      <nav class="cb-toc" aria-label="Collection contents">
        <p class="eyebrow">Contents</p>
        <ol>${nav}
          <li><a href="#build">The build map</a></li>
          <li><a href="#parts">Parts &amp; prices</a></li>
          <li><a href="#resources">All 25 resources</a></li>
        </ol>
      </nav>
      <div class="cb-main">
        <article class="cb-reader" id="cb-reader" hidden aria-live="polite"></article>
        <div class="cb-outline" id="cb-outline">
          <p class="eyebrow">The collection</p>
          <h2 class="headline" style="margin-top:1rem; max-width:24ch;">Every guide. <strong>In build order.</strong></h2>
${sections}
          <section class="cb-section" id="parts" aria-labelledby="parts-h">
            <h3 id="parts-h">Buy it in parts, or complete</h3>
            <p class="cb-section-sum">Each part: licensed to keep, with its PDF and guided quest in your Member Portal.</p>
            <ul class="cb-doc-list">${partRows}
            </ul>
          </section>
          <section class="cb-section" id="resources" aria-labelledby="resources-h">
            <h3 id="resources-h">The 25 resources</h3>
            <p class="cb-section-sum">PDF to print, Markdown to edit, CSV for tables.</p>
            <details class="cb-more"><summary>See the 25 resources</summary>
${resources}
            </details>
          </section>
          <p class="cb-legal">Educational material, not legal, tax, accounting, banking or financial advice. Requirements vary by state and country. Third-party methodologies and platforms belong to their owners; no listing is a referral or affiliate link. Read <a href="#doc=start-guardrails">Educational Use, Professional Advice &amp; Disclosures</a>.</p>
        </div>
      </div>
    </div>
  </section>

  <section class="next-links" aria-label="Continue">
    <div class="wrap">
      <p class="eyebrow">Continue</p>
      <div class="next-grid"><a href="creator.html"><span>The .LLab Creators™</span><em>→</em></a><a href="products.html#membership"><span>The .LLab Membership™</span><em>→</em></a></div>
    </div>
  </section>
`;

fs.writeFileSync(path.join(root, 'pages/creator-build.html'), head + main + tail);
console.log('wrote pages/creator-build.html');

// ---------- What each part sells: its PDF and its guided quest ----------
// Guides that are worked as a hands-on build get their own quest prompts instead of the generic one.
const DOC_PROMPTS = {
  'w-afternoon': ['The Afternoon Website Setup: what is your live site address, on what date did the setup check show every line green, and did your test purchase download (or book) and refund cleanly?'],
};
const DATE = new Date('2026-12-03T00:00:00Z');
const plain = (t) => String(t).replace(/\*\*|`/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim();
const docsOf = (p) => idx.sections.filter((s) => s.id !== 'start' && covers(p, s.id)).flatMap((s) => s.docs.filter((d) => !d.generated).map((d) => ({ ...d, section: s.id, sectionTitle: s.title })));

// Each part carries its work through the other three phases of The IV Phases™ (two prompts each).
const CARRY = {
  'omnidirectional-architecture': [
    [1, 'Which accounts, records and tools must exist for each Current you chose (for example a business bank account for Licensing revenue)?'],
    [1, 'Who owns the administration of each Current, and where are its records kept?'],
    [2, 'Which weekly system moves value through your strongest Current: the offer, the platform, and who runs it?'],
    [2, 'How will a customer, collaborator or community member take part in each Current without you improvising?'],
    [3, 'Which Current must keep working if you step away for a month, and what would it need?'],
    [3, 'What will you measure each quarter to know each Current still creates value?'],
  ],
  foundations: [
    [1, 'Which bank account, records system and domain does your new business need next, and by when?'],
    [1, 'Where will the formation documents, EIN letter and registrations be kept, and who can reach them?'],
    [2, 'How will customers find, buy and receive your first product or service once the business is formed?'],
    [2, 'Which tools or platforms will run the business model you chose?'],
    [3, 'Which filings, renewals and reports does your structure require each year, and when are they due?'],
    [3, 'If you could not run the business tomorrow, who would need the formation records, and how would they find them?'],
  ],
  infrastructure: [
    [0, 'Which decision from Phase I (structure, model or customer) does this infrastructure serve?'],
    [0, 'What does your business promise its customers that this setup must protect?'],
    [2, 'Which systems will run on this base first: website, payments, membership or customer support?'],
    [2, 'Who on your team, or which service, runs each account day to day?'],
    [3, 'How are logins, recovery codes and records backed up, and who can recover them?'],
    [3, 'Which subscriptions and renewals does this setup create, and when will you review their cost against revenue?'],
  ],
  toolkit: [
    [0, 'What does your business model need from its tools: selling products, services, a membership, or all three?'],
    [0, 'Which platform choices follow from your legal structure and from where your customers are?'],
    [2, 'How will the platforms you chose connect: website, payments, email and customer records?'],
    [2, 'Which tasks will automation or AI handle, and which stay with a person on your team?'],
    [3, 'What is the monthly and yearly cost of your platform stack, and when will you review it against revenue?'],
    [3, 'How would you move your data, domain and content to another platform if you had to?'],
  ],
  'operating-systems': [
    [0, 'Which promise to customers does each system you are building keep?'],
    [0, 'Which products and services does the website sell first, and to whom?'],
    [1, 'Which accounts and records from Phase II does each system depend on?'],
    [1, 'Where is the documentation for each system kept, and who on your team can reach it?'],
    [3, 'How will you know a system has failed: payments, delivery, membership or support?'],
    [3, 'What would someone need to run these systems for a month without you?'],
  ],
  'website-build-lab': [
    [0, 'Which model fits your business: Model A (products and services) or Model B (with membership), and why?'],
    [0, 'Who is the website for first, and what must it help those customers do?'],
    [1, 'Which domain, hosting, repository and accounts does the site need before the build starts?'],
    [1, 'Where will the site plan, sitemap and content drafts be kept?'],
    [3, 'Who tests the website after each change, and what do they check?'],
    [3, 'How will the site be backed up and rebuilt if the platform or a person on your team changes?'],
  ],
  preservation: [
    [0, 'What must never be lost about this business: its purpose, its customers, its brand or its IP?'],
    [0, 'Which values decide what you keep, change or retire?'],
    [1, 'Which records, accounts and documents need a named backup owner?'],
    [1, 'Where is the master list of accounts, renewals and recovery steps kept?'],
    [2, 'Which weekly and monthly routines keep the website, payments and customer support healthy?'],
    [2, 'How are changes to products, prices and the website recorded and approved?'],
  ],
  methodologies: [
    [0, 'Which method fits the work you do most: services (ITIL®), quality (DMAIC), software (DevOps), building in increments (Agile) or change?'],
    [0, 'What does your business promise its customers that a method must protect?'],
    [1, 'Which project or change will you plan first, with scope, dependencies and milestones?'],
    [1, 'Who on your team owns the change record, and who approves changes?'],
    [2, 'Which service, process or website deployment will you run with the method each week?'],
    [2, 'Which tools or platforms will hold your tickets, tasks or deployment checks?'],
  ],
};
// The deliverable and how to put it to work, in each of the four phases (the "guide" every guided IP carries).
const GUIDE = {
  'omnidirectional-architecture': [
    ['Your Omnidirectional Enterprise™ map: the Source, the Currents you run and who each serves.', 'Choose the one Current to build first.'],
    ['The accounts, records and owner for each chosen Current.', 'Open what the first Current needs before you sell.'],
    ['A weekly system for each Current and who runs it.', 'Run the first Current for one full week and note what broke.'],
    ['A quarterly measure for each Current.', 'Put the first review on the calendar.'],
  ],
  foundations: [
    ['A formed, registered business with its EIN and a documented model.', 'File each step and record it in the Build Log.'],
    ['The bank, records and domain the new business needs next.', 'Open the business bank account (Step E) next.'],
    ['The first offer and how customers will buy it.', 'Write the first product or service description.'],
    ['A calendar of filings, renewals and reports.', 'Add every due date to the shared calendar.'],
  ],
  infrastructure: [
    ['The Phase I decisions this base serves.', 'Check each account against the legal name and EIN.'],
    ['Bank, books, domain, Workspace and the website plan in place.', 'Complete Steps E to J and S in order and verify each.'],
    ['The systems that will run on this base first.', 'Start Step K once the base is verified.'],
    ['Backed-up logins, recovery steps and a renewal list.', 'Store the recovery codes in a password manager today.'],
  ],
  toolkit: [
    ['The platform needs that follow from your model and structure.', 'Mark which Toolkit categories you need now.'],
    ['A chosen platform for each category, with costs confirmed.', 'Confirm each price on the provider’s own page.'],
    ['A map of how the platforms connect.', 'Connect payments to the website in test mode first.'],
    ['A cost review date and an exit plan for each platform.', 'Export your data from each platform once to prove you can.'],
  ],
  'operating-systems': [
    ['The promise each system keeps for customers.', 'Name the first product the website will sell.'],
    ['The accounts and records each system depends on.', 'Check that every Phase II dependency is verified.'],
    ['A working website, payments, delivery, membership and support.', 'Run one purchase end to end in test mode.'],
    ['Failure signals and a run book for a month without you.', 'Write the run book and store it with the records.'],
  ],
  'website-build-lab': [
    ['The chosen model (A or B) and who the site is for.', 'Write the one action the home page asks for.'],
    ['Domain, hosting, repository and accounts ready for the build.', 'Set up the repository and deploy a blank page.'],
    ['A tested site built in small increments.', 'Work through the launch testing plan (Step X).'],
    ['A test routine and a rebuild plan.', 'Schedule the first monthly site check.'],
  ],
  preservation: [
    ['What must never be lost, written down.', 'Share it with the person who would carry on.'],
    ['A master list of accounts, owners and backups.', 'Name a backup owner for each critical account.'],
    ['Routines and change records that keep the business healthy.', 'Put the weekly and monthly routines on the calendar.'],
    ['Security, governance, continuity and improvement on a schedule.', 'Run the first quarterly review (Step Y).'],
  ],
  methodologies: [
    ['The method that fits your work, and why.', 'Pick one method to apply first.'],
    ['A planned project or change with an owner and an approval.', 'Open a change record for your next change.'],
    ['One service, process or deployment run with the method.', 'Run it for one cycle and record the result.'],
    ['A DMAIC review of a process that is not performing.', 'Measure the process before you change it.'],
  ],
  complete: [
    ['A formed business with its model and Currents documented (Steps A to D).', 'Start Step A and keep the Build Log.'],
    ['The administrative and technical base in place (Steps E to J and S).', 'Verify each account before you build on it.'],
    ['An operating website, payments, membership and support (Steps K to X).', 'Test end to end before launch.'],
    ['Maintenance, security, governance and improvement on a schedule (Step Y).', 'Run the first quarterly review.'],
  ],
};

for (const p of PARTS) {
  const docs = docsOf(p);
  const docIds = new Set(docs.map((d) => d.id));
  const resources = idx.resources.filter((r) => docIds.has(r.doc));
  const start = (p.build_sections || []).includes('*') ? idx.sections.find((s) => s.id === 'start').docs.filter((d) => d.id !== 'start-guardrails') : [];
  const chunks = [];
  const add = (title, sub, src) => chunks.push(`<!-- pagebreak -->\n<!-- doc: ${title} | ${sub} -->\n${src}`);
  for (const d of start) add(d.title, 'Start Here', cb.readSource('doc', d.id));
  for (const d of docs) add(d.title, d.sectionTitle, cb.readSource('doc', d.id));
  for (const r of resources) add(`Resource ${r.number} · ${r.title}`, `${r.phase} · ${r.category}`, cb.readSource('resource', r.id));
  add('Educational Use, Professional Advice & Disclosures', 'Read before you apply any part of this collection', cb.readSource('doc', 'start-guardrails'));
  const intro = [
    p.description, '',
    `**${docs.length} guides${resources.length ? ` · ${resources.length} resources` : ''}.** ${p.phase}.`, '',
    '## Inside this part', '',
    ...docs.map((d) => `- ${d.title}: ${d.summary}`),
    ...(resources.length ? ['', '## Resources', '', ...resources.map((r) => `- Resource ${r.number} · ${r.title} (${r.category})`)] : []),
    '', '> Work it as a guided quest in your Member Portal: your answers save as you go and the Infrastructure Analysis™ reads them. Read it online, with links, at wearethellab.com/pages/creator-build.html.',
  ].join('\n');
  const buf = await cb.toPdf(p.name, `${p.phase} · Omnidirectional Enterprise™ · The IV Phases™`, `${intro}\n${chunks.join('\n')}`, {
    date: DATE,
    cover: { eyebrow: 'THE .LLAB CREATOR BUSINESS BUILD™', title: shortName(p), subtitle: shortName(p) === p.phase ? 'Omnidirectional Enterprise™ · The IV Phases™' : p.phase, items: docs.map((d) => d.title) },
  });
  fs.writeFileSync(path.join(root, 'content/library', p.pdf_file), buf);

  // Guided quest: each Build Roadmap step asks for its deliverable and its check; a guide without
  // steps asks what you will put in place; CARRY takes the part through the other three phases.
  // Ids come from the step letter, the guide id and the carry index, so saved answers survive a rebuild.
  const slugOf = p.key.replace(/^business-build-/, '');
  const nodes = [];
  for (const d of docs) {
    const src = cb.readSource('doc', d.id) || '';
    const steps = [...src.matchAll(/^### (Step ([A-Y])) · (.+)$/gm)];
    const phase = PHASE_OF[d.section] ?? 0;
    if (DOC_PROMPTS[d.id]) { DOC_PROMPTS[d.id].forEach((prompt, i) => nodes.push({ id: i ? `g-${d.id}-${i + 1}` : `g-${d.id}`, section: d.title, phase, prompt })); continue; }
    if (!steps.length) { nodes.push({ id: `g-${d.id}`, section: d.title, phase, prompt: `${d.title}: what will you put in place from this guide, who owns it, and by when?` }); continue; }
    for (const m of steps) {
      const next = src.indexOf('\n### ', m.index + 4);
      const body = src.slice(m.index, next > 0 ? next : undefined);
      const del = (body.match(/\*\*Completion deliverable:\*\*\s*(.+)/) || [])[1];
      const first = del ? plain(del).split(/(?<=\.)\s/)[0] : '';
      const section = `${m[1]} · ${m[3]}`;
      nodes.push({ id: `step-${m[2].toLowerCase()}`, section, phase, prompt: first && first.length <= 140 ? `${m[1]} deliverable: ${first} Where is yours kept, and on what date was it finished?` : `${m[1]} · ${m[3]}: is its completion deliverable done? Where is it kept, and on what date was it finished?` });
      nodes.push({ id: `step-${m[2].toLowerCase()}-check`, section, phase, prompt: `${m[1]}: how did you verify it, and what was the result?` });
    }
  }
  (CARRY[slugOf] || []).forEach(([phase, prompt], i) => nodes.push({ id: `carry-${i + 1}`, section: `Carry it through · ${PHASE_LABEL[phase]}`, phase, prompt }));
  const complete = (p.build_sections || []).includes('*');
  const quest = {
    key: p.key, title: p.name, phase: complete ? 'The IV Phases™ · The complete build' : p.phase, archetype: 'workbook',
    intro: p.description, pdfTitle: p.name, minAnswered: 0.6, upsell: null,
    nodes: nodes.map((n) => ({ id: n.id, section: n.section, phase: n.phase, type: 'text', prompt: n.prompt })),
    closing: { id: 'commit', type: 'text', prompt: 'The next step of the build we will complete, who will own it, and by when:' },
    guide: GUIDE[slugOf],
    ...(nodes.length > 40 ? { shortPath: nodes.filter((n) => /^step-[a-y]$/.test(n.id)).map((n) => n.id) } : {}),
  };
  if (!quest.guide || quest.guide.length !== 4) throw new Error(`${p.key}: write its four-phase guide in GUIDE`);
  fs.writeFileSync(path.join(root, 'content/quests', `${p.key}.json`), `${JSON.stringify(quest, null, 2)}\n`);
  console.log(`${p.pdf_file}: ${Math.round(buf.length / 1024)} KB · quest ${nodes.length} steps`);
}

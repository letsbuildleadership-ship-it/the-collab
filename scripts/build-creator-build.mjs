// Builds pages/creator-build.html (The .LLab Creator Business Build™) from
// content/creator-build/index.json, using pages/creator.html as the shell for
// the head, header, model ribbon and footer. The page carries only the public
// outline (titles and one-line summaries); the documents themselves are served
// by netlify/functions/creator-build.js after a server-side access check.
// Run: node scripts/build-creator-build.mjs && node scripts/build-nav.mjs
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const idx = JSON.parse(fs.readFileSync(path.join(root, 'content/creator-build/index.json'), 'utf8'));
const shell = fs.readFileSync(path.join(root, 'pages/creator.html'), 'utf8');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const TITLE = idx.title;
const DESC = 'An implementation library inside The .LLab Creators™: form, set up, build and run a digital business in order, with The IV Phases™ and Omnidirectional Enterprise™. 48 guides, 25 resources.';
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
          <p class="cb-section-sum">${esc(s.summary)}</p>
          <ul class="cb-doc-list">${s.docs.map((d) => `
            <li data-doc="${d.id}"><a href="#doc=${d.id}"><span class="cb-doc-title">${esc(d.title)}</span><span class="cb-doc-sum">${esc(d.summary)}</span>${d.public ? '<span class="cb-tag">Open to all</span>' : '<span class="cb-tag cb-tag--member">Members</span>'}</a></li>`).join('')}
          </ul>
        </section>`).join('');

const cats = [...new Set(idx.resources.map((r) => r.category))];
const resources = cats.map((c) => `
          <div class="cb-res-group">
            <h4>${esc(c)}</h4>
            <ol class="cb-res-list">${idx.resources.filter((r) => r.category === c).map((r) => `
              <li value="${r.number}"><a href="#res=${r.id}">${esc(r.title)}</a> <span>${esc(r.phase)}</span></li>`).join('')}
            </ol>
          </div>`).join('');

const main = `<main>

  <section class="hero" style="padding-bottom: clamp(2rem, 5vw, 3rem);">
    <div class="glow"></div>
    <div class="wrap" style="position:relative;">
      <p class="eyebrow">The .LLab Creators™ · ${esc(idx.subtitle)}</p>
      <h1 class="display" style="margin-top:1.5rem; font-size:clamp(2.1rem, 6vw, 5rem);">From formation to an <em>operating</em> <strong>digital enterprise.</strong></h1>
      <p class="subhead" style="margin-top:2rem;">${esc(TITLE)} teaches the build in order: what to do, why, which tools, how to configure and connect them, how to check each step, and what you hold when it is done.</p>
      <div class="hero-cta-row">
        <a href="#doc=start-introduction" class="pill pill--solid">Start Here, free <span class="arrow">→</span></a>
        <a href="#library" class="pill">See everything inside <span class="arrow">→</span></a>
      </div>
    </div>
  </section>

  <section class="band cb-facts" aria-label="What is inside">
    <div class="wrap">
      <ul class="cb-fact-row">
        <li><b>48</b><span>guides in ten sections</span></li>
        <li><b>A–Y</b><span>build steps, each in ten parts</span></li>
        <li><b>25</b><span>worksheets, templates and checklists</span></li>
        <li><b>2</b><span>website models: with and without membership</span></li>
      </ul>
      <p class="cb-access" id="cb-access" role="status">${esc(idx.access.public_message)}</p>
      <div class="hero-cta-row" id="cb-access-actions" style="margin-top:1.25rem;">
        <a href="login.html" class="pill">Sign in <span class="arrow">→</span></a>
        <a href="products.html#membership" class="pill pill--solid">See The .LLab Membership™ <span class="arrow">→</span></a>
      </div>
    </div>
  </section>

  <section class="cb-library" id="library" aria-label="${esc(TITLE)}">
    <div class="wrap cb-layout">
      <nav class="cb-toc" aria-label="Collection contents">
        <p class="eyebrow">Contents</p>
        <ol>${nav}
          <li><a href="#resources">All 25 resources</a></li>
        </ol>
      </nav>
      <div class="cb-main">
        <article class="cb-reader" id="cb-reader" hidden aria-live="polite"></article>
        <div class="cb-outline" id="cb-outline">
          <p class="eyebrow">The collection</p>
          <h2 class="headline" style="margin-top:1rem; max-width:24ch;">Ten sections. <strong>One build, in order.</strong></h2>
${sections}
          <section class="cb-section" id="resources" aria-labelledby="resources-h">
            <h3 id="resources-h">The 25 resources</h3>
            <p class="cb-section-sum">Each one works on its own and names the phase and guide it belongs to. Members download a PDF to print, a Markdown copy to edit, and a CSV for tables.</p>
${resources}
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

// One source for the site header menu and the footer menu: rewrites both on
// every page so they always match. Run after adding or renaming a page:
//   node scripts/build-nav.mjs
// The top menu is the site index; the footer holds secondary, contact, legal and social links.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

// Top menu. A group is a dropdown; an item is [page, exact page title, optional short menu label];
// a string item is a section heading inside a dropdown. `cls` keeps the classes main.js and the tests expect.
// Every page of the site is reachable from this menu; the footer only carries secondary links.
export const MENU = [
  { label: 'Home', href: '/' },
  { label: 'The Co.LLab™', id: 'nav-menu-about', cls: 'nav-more nav-group', items: [
    'The enterprise',
    ['about', 'About The Co.LLab™'],
    ['enterprise-architecture', 'The Co.LLab™ Strategic Enterprise Architecture', 'Strategic Enterprise Architecture'],
    ['glossary', 'The Co.LLab™ Glossary'],
    ['careers', 'Careers'],
    'The Co.LLab+™',
    ['community', 'The Co.LLab+ Marketplace™'],
    ['agriculture', 'The Co.LLab+™ Agriculture'],
  ] },
  { label: 'Omnidirectional Enterprise™', id: 'nav-menu-oe', cls: 'nav-more nav-group', items: [
    ['omnidirectional-enterprise', 'Omnidirectional Enterprise Systems™', 'The Models'],
    ['oe-business-model', 'Omnidirectional Enterprise Systems™ · The Enterprise System Model', 'The Enterprise System Model'],
    ['oe-goal', 'Omnidirectional Enterprise Systems™ · Goal and Measures', 'Goal and Measures'],
    ['oe-research', 'Omnidirectional Enterprise Systems™ · Research', 'Research'],
  ] },
  { label: 'The .LLab™', id: 'nav-more-menu', cls: 'nav-more', items: [
    'Memberships',
    ['products', 'The .LLab™', 'The .LLab™ Home'],
    ['collaborating-companies', 'The .LLab Collaborating Enterprises'],
    ['changelog', 'What Changed'],
    'Enterprise Creators',
    ['creator', 'The .LLab Creators™'],
    ['creator-build', 'The .LLab Creator Business Build™'],
    ['creator#visual-arts', 'The .LLab Visual Arts™', 'The .LLab Visual Arts™'],
    ['creator#audio-arts', 'The .LLab Audio Arts™', 'The .LLab Audio Arts™'],
    ['creator#performing-arts', 'The .LLab Performing Arts™', 'The .LLab Performing Arts™'],
    ['creator#literary-arts', 'The .LLab Literary Arts™', 'The .LLab Literary Arts™'],
    ['creator#film-video', 'The .LLab Film & Video™', 'The .LLab Film & Video™'],
    ['creator#design', 'The .LLab Design™', 'The .LLab Design™'],
    ['creator#digital-social-media', 'The .LLab Digital & Social Media™', 'The .LLab Digital & Social Media™'],
    ['creator#craft-handmade', 'The .LLab Craft & Handmade™', 'The .LLab Craft & Handmade™'],
    ['creator#culinary-arts', 'The .LLab Culinary Arts™', 'The .LLab Culinary Arts™'],
    ['creator#education-thought-leadership', 'The .LLab Education & Thought Leadership™', 'The .LLab Education & Thought Leadership™'],
    ['creator#interactive-emerging-media', 'The .LLab Interactive & Emerging Media™', 'The .LLab Interactive & Emerging Media™'],
    ['creator#engineers', 'The .LLab Engineers™', 'The .LLab Engineers™'],
    'Products',
    ['all-products', 'The .LLab Products™'],
    ['enterprise-leadership-infrastructure', 'The .LLab Enterprise Leadership Infrastructure™'],
    ['enterprise-systems-library', 'The .LLab Enterprise Systems Library™'],
    ['facilitator-guide', 'The .LLab Team Quest Facilitator Guide™'],
    ['atelier', 'The .LLab Atelier™'],
    ['efficiency-architecture', 'The .LLab Efficiency Architecture™'],
    ['commercial-transport', 'The .LLab Transport™'],
    ['technology', 'Technology · The .LLab Legacy Ventures™'],
    ['impact', 'The .LLab Impact™'],
    'Research',
    ['think', 'The .LLab R.A.T.™ · Research And Theory'],
    ['journal', 'The .LLab Journal™'],
    ['library', 'The .LLab Library™'],
    ['legacy-library', 'The .LLab Legacy Library™'],
  ] },
  { label: 'Strategic Partnership™', id: 'nav-menu-partnership', cls: 'nav-more nav-group', items: [
    ['partnership', 'Partnership™', 'The .LLab Partnership™'],
    'For enterprises',
    ['partnership#why-partner', 'Why Partner With Us', 'The .LLab Why Partner With Us'],
    ['partnership#tiers', 'Partnership Levels & Pricing', 'The .LLab Partnership Levels & Pricing'],
    ['partnership#included', "What Your Enterprise Gets", "The .LLab What Your Enterprise Gets"],
    ['partnership#partner-ip', 'Partnership IP', 'The .LLab Partnership IP'],
    'Partner with confidence',
    ['partnership#terms', 'Clear Terms', 'The .LLab Clear Terms'],
    ['partnership#partner-wall', 'Our Partners', 'The .LLab Partners'],
    'The Co.LLab™ Enterprise',
    ['enterprise', 'The Co.LLab™ Enterprise', 'The .LLab Enterprise™'],
    ['enterprise#engagements', 'Assessment, Development, Leadership & Team, Preservation', 'The .LLab Four Tiers'],
    ['enterprise-leadership-infrastructure', 'The .LLab Enterprise Leadership Infrastructure™', 'The .LLab IP Behind the Work'],
    ['enterprise#ownership', 'Ownership & Use', 'The .LLab Ownership & Use'],
    ['contact', 'Contact Us', 'Talk to Us About The .LLab Partnership™'],
  ] },
  { label: 'Founders Organization™', id: 'nav-menu-founders', cls: 'nav-more nav-group', items: [
    ['founders', 'The Co.LLab Founders Organization™', 'The Co.LLab Founders Organization™'],
    ['founders-purpose', 'The Co.LLab Founders Organization™ · Purpose', 'Purpose'],
    ['founders-strategy', 'The Co.LLab Founders Organization™ · Investment Strategy', 'Investment Strategy'],
  ] },
  { label: 'Get in touch', id: 'nav-menu-contact', cls: 'nav-more nav-group', items: [
    ['contact', 'Contact Us'],
    ['contact#founder', 'Meet the Founder'],
    ['careers', 'Careers', 'Careers · Build With Us'],
  ] },
];

// Sections listed here keep the order written above instead of being sorted.
const KEEP_ORDER = new Set(['Enterprise Creators']);

// Every dropdown section is alphabetical, by the name shown, ignoring a leading "The" and the
// .LLab / Co.LLab brand prefix (otherwise nearly every item would sort under T).
const sortKey = (it) => (it[2] || it[1]).replace(/^The\s+/i, '').replace(/^(\.LLab|Co\.LLab\+?)(™)?\s*/i, '').replace(/^The\s+/i, '').toLowerCase();
for (const g of MENU) {
  if (!g.items) continue;
  const out = []; let run = []; let keep = false;
  const flush = () => { out.push(...(keep ? run : run.sort((a, b) => sortKey(a).localeCompare(sortKey(b))))); run = []; };
  for (const it of g.items) { if (typeof it === 'string') { flush(); keep = KEEP_ORDER.has(it); out.push(it); } else run.push(it); }
  flush(); g.items = out;
}

// Footer: secondary links only (the full site index is the top menu).
// [page(#hash), label]; a page starting with mailto:/https: is used as-is.
export const FOOTER = [
  { label: 'Explore', items: [
    ['all-products', 'The .LLab Products™'],
    ['journal-preview', 'The .LLab Journal™ · Free Preview'],
    ['omnidirectional-enterprise#legacy-wall', 'Omnidirectional Legacy Wall'],
    ['glossary', 'The Co.LLab™ Glossary'],
    ['changelog', 'What Changed'],
  ] },
  { label: 'Members', items: [
    ['login', 'Member Login'],
    ['login#join', 'Join free'],
    ['login#forgot-password', 'Forgot password?'],
    ['account', 'Member Portal™'],
  ] },
  { label: 'Contact', items: [
    ['contact', 'Contact Us'],
    ['mailto:hello@wearethellab.com', 'hello@wearethellab.com'],
    ['mailto:support@wearethellab.com', 'support@wearethellab.com'],
    ['contact#card', 'Digital business card'],
    ['careers', 'Careers'],
  ] },
  { label: 'Legal', items: [
    ['ip-license', 'IP License & Terms of Use'],
    ['partnership#terms', 'Clear Terms'],
  ] },
  { label: 'Follow', items: [
    ['https://www.instagram.com/theco.llab_/', 'Instagram · @theco.llab_'],
    ['https://www.youtube.com/@wearethellab', 'YouTube · @wearethellab'],
    ['https://www.tiktok.com/@thec0.llab', 'TikTok · @thec0.llab'],
    ['https://www.facebook.com/1430392103492249', 'Facebook · The Co.LLab™'],
  ] },
];

const esc = (s) => s.replace(/&(?!amp;)/g, '&amp;');

function hrefFor(page, isRoot) {
  return isRoot ? `pages/${page}.html` : `${page}.html`;
}

function link(page, label, here, isRoot, hash = '') {
  if (/^(mailto:|https?:)/.test(page)) {
    const ext = page.startsWith('http') ? ' rel="noopener" target="_blank"' : '';
    return `<a href="${page}"${ext}>${esc(label)}</a>`;
  }
  if (page.includes('#')) { [page, hash] = [page.split('#')[0], '#' + page.split('#')[1]]; }
  const cur = page === here && !hash ? ' aria-current="page"' : '';
  return `<a href="${hrefFor(page, isRoot)}${hash}"${cur}>${esc(label)}</a>`;
}

function homeLink(here) {
  return `<a href="/"${here === 'index' ? ' aria-current="page"' : ''}>Home</a>`;
}

// Language menu (Google Website Translator, loaded by js/main.js only when a language is chosen).
export const LANGS = [['en', 'English'], ['es', 'Español'], ['fr', 'Français'], ['pt', 'Português'], ['de', 'Deutsch'], ['it', 'Italiano'],
  ['zh-CN', '中文'], ['ja', '日本語'], ['ko', '한국어'], ['ar', 'العربية'], ['hi', 'हिन्दी'], ['vi', 'Tiếng Việt'], ['tl', 'Tagalog'], ['ht', 'Kreyòl'], ['sw', 'Kiswahili'], ['ru', 'Русский']];

export function navHtml(here, isRoot) {
  const out = ['      <ul class="nav-links">'];
  for (const m of MENU) {
    if (m.href === '/') out.push(`        <li>${homeLink(here)}</li>`);
    else if (m.page) out.push(`        <li>${link(m.page, m.label, here, isRoot)}</li>`);
    else {
      const inGroup = m.items.some((it) => typeof it !== 'string' && it[0].split('#')[0] === here);
      out.push(`        <li class="${m.cls}">`);
      out.push(`          <button type="button" class="nav-more-toggle" aria-expanded="false" aria-controls="${m.id}"${inGroup ? ' data-current' : ''}>${esc(m.label)}</button>`);
      out.push(`          <ul class="nav-more-menu" id="${m.id}">`);
      // Colour fade (orange to gold): in The .LLab™ menu it restarts in every section so its long
      // sections stay even; the other menus fade once from top to bottom.
      const sections = []; let cur = [];
      for (const it of m.items) { if (typeof it === 'string') { if (cur.length) sections.push(cur); cur = []; } else cur.push(it); }
      if (cur.length) sections.push(cur);
      const tone = new Map();
      if (m.id === 'nav-more-menu') {
        for (const sec of sections) sec.forEach((it, i) => tone.set(it, sec.length > 1 ? Math.round((i / (sec.length - 1)) * 100) : 0));
      } else {
        m.items.forEach((it, i) => { if (typeof it !== 'string') tone.set(it, Math.round(i * 7.5 * 10) / 10); });
      }
      for (const it of m.items) {
        if (typeof it === 'string') { out.push(`            <li class="nav-more-head" aria-hidden="true">${esc(it)}</li>`); continue; }
        const [p, l, short] = it;
        out.push(`            <li style="--t:${tone.get(it)}%">${link(p, short || l, here, isRoot)}</li>`);
      }
      out.push('          </ul>');
      out.push('        </li>');
    }
  }
  out.push('        <li class="nav-more nav-lang notranslate" translate="no">');
  out.push('          <button type="button" class="nav-more-toggle" aria-expanded="false" aria-controls="nav-menu-lang" aria-label="Language"><span aria-hidden="true">🌐</span> <span class="lang-current">EN</span></button>');
  out.push('          <ul class="nav-more-menu" id="nav-menu-lang">');
  for (const [code, name] of LANGS) out.push(`            <li><button type="button" class="lang-opt" data-lang="${code}" lang="${code}">${name}</button></li>`);
  out.push('          </ul>');
  out.push('        </li>');
  out.push(`        <li class="nav-signin">${link('login', 'Sign in', here, isRoot)}</li>`);
  out.push('      </ul>');
  return out.join('\n');
}

export function footerHtml(here, isRoot, brandCol) {
  const cols = [brandCol];
  const col = (h, lis) => `      <div class="footer-col">\n        <h4>${esc(h)}</h4>\n        <ul>\n${lis.map((l) => `          <li>${l}</li>`).join('\n')}\n        </ul>\n      </div>`;
  for (const c of FOOTER) cols.push(col(c.label, c.items.map(([p, l]) => link(p, l, here, isRoot))));
  return `<div class="footer-grid footer-grid--menu">\n${cols.join('\n')}\n    </div>\n    `;
}

export function rebuild(html, here, isRoot) {
  html = html.replace(/ {6}<ul class="nav-links">[\s\S]*?<li class="nav-signin">[\s\S]*?<\/li>\s*<\/ul>/, navHtml(here, isRoot));
  const fStart = html.indexOf('<div class="footer-grid');
  const fEnd = html.indexOf('<p class="tax-note">', fStart);
  if (fStart < 0 || fEnd < 0) throw new Error(`${here}: footer not found`);
  const footer = html.slice(fStart, fEnd);
  const brand = /<div class="footer-col">\s*<a href="[^"]*" class="wordmark">[\s\S]*?<\/div>/.exec(footer);
  if (!brand) throw new Error(`${here}: footer brand column not found`);
  return html.slice(0, fStart) + footerHtml(here, isRoot, `      ${brand[0]}`) + html.slice(fEnd);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const files = ['index.html', ...fs.readdirSync(path.join(root, 'pages')).filter((n) => n.endsWith('.html')).map((n) => `pages/${n}`)];
  let n = 0;
  for (const f of files) {
    const p = path.join(root, f);
    const html = fs.readFileSync(p, 'utf8');
    if (!html.includes('<ul class="nav-links">')) continue;
    const here = f === 'index.html' ? 'index' : path.basename(f, '.html');
    const next = rebuild(html, here, f === 'index.html');
    if (next !== html) { fs.writeFileSync(p, next); n++; }
  }
  console.log(`menus rebuilt on ${n} pages`);
}

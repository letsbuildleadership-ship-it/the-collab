// The .LLab Creator Business Build™: loader, renderer and access rule for the
// instructional collection in content/creator-build/. The Markdown sources are
// server-only (blocked from the public web in netlify.toml); members read them
// through netlify/functions/creator-build.js, which renders each document to
// HTML and each resource to a PDF, an editable Markdown copy or a CSV.
const fs = require('fs');
const path = require('path');

const ROOT = (() => {
  const candidates = [
    path.join(__dirname, '..', '..', '..', 'content', 'creator-build'),
    path.join(process.cwd(), 'content', 'creator-build'),
    path.join(process.env.LAMBDA_TASK_ROOT || '', 'content', 'creator-build'),
  ];
  return candidates.find((p) => fs.existsSync(path.join(p, 'index.json'))) || candidates[0];
})();

const index = JSON.parse(fs.readFileSync(path.join(ROOT, 'index.json'), 'utf8'));

const DOCS = [];
for (const s of index.sections) for (const d of s.docs) DOCS.push({ ...d, section: s.id, sectionTitle: s.title });
const DOC_BY_ID = new Map(DOCS.map((d) => [d.id, d]));
const RES_BY_ID = new Map(index.resources.map((r) => [r.id, r]));
const SAFE_ID = /^[a-z0-9-]+$/;

function docById(id) { return SAFE_ID.test(id || '') ? DOC_BY_ID.get(id) || null : null; }
function resourceById(id) { return SAFE_ID.test(id || '') ? RES_BY_ID.get(id) || null : null; }

function readSource(kind, id) {
  const file = path.join(ROOT, kind === 'resource' ? 'resources' : 'docs', `${id}.md`);
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
}

// ---------- Markdown (the small subset the collection uses) ----------
// Blocks: ## / ### / #### headings, paragraphs, - lists, 1. lists, - [ ] checklists,
// > notes, | tables |, ``` code, ---. Inline: **bold**, *em*, `code`, [text](url|doc:id|res:id).
function parse(src) {
  const lines = String(src || '').replace(/\r/g, '').split('\n');
  const blocks = [];
  let i = 0;
  const isBlank = (l) => !l.trim();
  while (i < lines.length) {
    const line = lines[i];
    if (isBlank(line)) { i += 1; continue; }
    if (/^<!--\s*pagebreak\s*-->\s*$/.test(line)) { blocks.push({ type: 'pagebreak' }); i += 1; continue; }
    const dt = line.match(/^<!--\s*doc:\s*(.*?)\s*\|\s*(.*?)\s*-->\s*$/);
    if (dt) { blocks.push({ type: 'doctitle', text: dt[1], sub: dt[2] }); i += 1; continue; }
    if (line.startsWith('```')) {
      const body = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith('```')) { body.push(lines[i]); i += 1; }
      i += 1;
      blocks.push({ type: 'code', text: body.join('\n') });
      continue;
    }
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) { blocks.push({ type: 'h', level: Math.max(2, h[1].length), text: h[2].trim() }); i += 1; continue; }
    if (/^---+\s*$/.test(line)) { blocks.push({ type: 'hr' }); i += 1; continue; }
    if (line.startsWith('>')) {
      const body = [];
      while (i < lines.length && lines[i].startsWith('>')) { body.push(lines[i].replace(/^>\s?/, '')); i += 1; }
      blocks.push({ type: 'note', text: body.join(' ').trim() });
      continue;
    }
    if (line.trim().startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        const cells = lines[i].trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
        if (!cells.every((c) => /^:?-{2,}:?$/.test(c))) rows.push(cells);
        i += 1;
      }
      blocks.push({ type: 'table', rows });
      continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(line)) {
      const ordered = /^\s*\d+\./.test(line);
      const items = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) {
        let text = lines[i].replace(/^\s*([-*]|\d+\.)\s+/, '');
        const sub = /^\s{2,}/.test(lines[i]);
        const subOrdered = /^\s*\d+\./.test(lines[i]);
        let check = false;
        const c = text.match(/^\[( |x)\]\s+(.*)$/i);
        if (c) { check = true; text = c[2]; }
        i += 1;
        while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*]|\d+\.)\s+/.test(lines[i])) { text += ' ' + lines[i].trim(); i += 1; }
        const item = { text, check, sub, subOrdered, children: [] };
        const parent = items[items.length - 1];
        if (sub && parent && !parent.sub) parent.children.push(item); else items.push(item);
      }
      blocks.push({ type: ordered ? 'ol' : 'ul', items });
      continue;
    }
    const body = [];
    while (i < lines.length && !isBlank(lines[i]) && !/^(#{1,4}\s|```|>|\s*\||---+\s*$)/.test(lines[i]) && !/^\s*([-*]|\d+\.)\s+/.test(lines[i])) { body.push(lines[i].trim()); i += 1; }
    blocks.push({ type: 'p', text: body.join(' ') });
  }
  return blocks;
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function hrefFor(target) {
  if (target.startsWith('doc:')) return `#doc=${target.slice(4)}`;
  if (target.startsWith('res:')) return `#res=${target.slice(4)}`;
  if (/^https:\/\//.test(target)) return target;
  if (/^(\.\.\/|\/|[a-z-]+\.html)/.test(target)) return target;
  return '#';
}

function inline(text) {
  let out = esc(text);
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  out = out.replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, label, target) => {
    const t = target.replace(/&amp;/g, '&');
    const href = hrefFor(t);
    const ext = /^https:/.test(href) ? ' rel="noopener" target="_blank"' : '';
    const cls = t.startsWith('res:') ? ' class="cb-res-link"' : '';
    return `<a href="${esc(href)}"${ext}${cls}>${label}</a>`;
  });
  out = out.replace(/(^|\s)(https:\/\/[^\s<]+?)([.,;:)]?(?=\s|$))/g, (m, pre, url, post) => `${pre}<a href="${url}" rel="noopener" target="_blank">${url.replace(/^https:\/\//, '')}</a>${post}`);
  out = out.replace(/_{4,}/g, '<span class="cb-blank" aria-label="blank to fill in"></span>');
  return out;
}

const slug = (s) => String(s).toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);

function toHtml(src) {
  const blocks = parse(src);
  const out = [];
  let inStep = false;
  for (const b of blocks) {
    if (b.type === 'h') {
      const isStep = b.level === 3 && /^Step [A-Y]\b/.test(b.text);
      if (inStep && (b.level <= 3)) { out.push('</section>'); inStep = false; }
      if (isStep) { out.push(`<section class="cb-step" id="${slug(b.text)}">`); inStep = true; }
      out.push(`<h${b.level} id="${slug(b.text)}">${inline(b.text)}</h${b.level}>`);
    } else if (b.type === 'p') out.push(`<p>${inline(b.text)}</p>`);
    else if (b.type === 'note') out.push(`<aside class="cb-note">${inline(b.text)}</aside>`);
    else if (b.type === 'hr') out.push('<hr class="hairline" />');
    else if (b.type === 'code') out.push(`<pre class="cb-code"><code>${esc(b.text)}</code></pre>`);
    else if (b.type === 'table') {
      const [head, ...rows] = b.rows;
      out.push(`<div class="cb-table-wrap"><table class="cb-table"><thead><tr>${head.map((c) => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    } else if (b.type === 'ul' || b.type === 'ol') {
      const checklist = b.items.every((it) => it.check);
      const tag = b.type;
      const li = (it) => `<li>${it.check ? '<span class="cb-box" aria-hidden="true"></span>' : ''}${inline(it.text)}${it.children.length ? sublist(it.children) : ''}</li>`;
      const sublist = (kids) => { const t = kids[0].subOrdered ? 'ol' : 'ul'; return `<${t}>${kids.map(li).join('')}</${t}>`; };
      out.push(`<${tag}${checklist ? ' class="cb-checklist"' : ''}>${b.items.map(li).join('')}</${tag}>`);
    }
  }
  if (inStep) out.push('</section>');
  return out.join('\n');
}

// ---------- CSV: every table in a resource, one after the other ----------
function toCsv(src) {
  const cell = (c) => {
    const v = String(c).replace(/\*\*|`/g, '').replace(/_{4,}/g, '');
    return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
  };
  const tables = parse(src).filter((b) => b.type === 'table');
  return tables.map((t) => t.rows.map((r) => r.map(cell).join(',')).join('\n')).join('\n\n') + '\n';
}

// ---------- PDF ----------
// opts.cover: { eyebrow, title, subtitle, items[] } draws a full cover page first (the product
// PDFs of the parts); opts.date fixes the PDF dates so a rebuilt file only changes with its content.
async function toPdf(title, subtitle, src, opts = {}) {
  const { PDFDocument, StandardFonts, rgb } = require('pdf-lib');
  const INK = rgb(0.086, 0.141, 0.102);
  const ORANGE = rgb(0.8, 0.165, 0.039);
  const MUTED = rgb(0.32, 0.36, 0.33);
  const LINE = rgb(0.75, 0.75, 0.72);
  const W = 612; const H = 792; const M = 54;
  const pdf = await PDFDocument.create({ updateMetadata: !opts.date });
  pdf.setTitle(title);
  if (opts.date) { pdf.setCreationDate(opts.date); pdf.setModificationDate(opts.date); pdf.setProducer('The Co.LLab™'); pdf.setCreator('The Co.LLab™'); }
  pdf.setAuthor('The Co.LLab™: Building Leadership Infrastructure');
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const mono = await pdf.embedFont(StandardFonts.Courier);
  const ok = new Set(font.getCharacterSet());
  const plain = (s) => String(s || '')
    .replace(/\*\*|`/g, '').replace(/(^|\s)\*([^*]+)\*/g, '$1$2')
    .replace(/\[([^\]]+)\]\((https:[^)]+)\)/g, '$1 ($2)').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/→/g, '->').replace(/←/g, '<-').replace(/≥/g, '>=').replace(/≤/g, '<=').replace(/×/g, 'x').replace(/✓/g, 'v')
    .replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/ /g, ' ');
  const safe = (s) => plain(s).replace(/[\r\n\t]+/g, ' ').split('').map((c) => (ok.has(c.codePointAt(0)) ? c : '?')).join('');

  let page; let y; let pageNo = 0;
  const newPage = () => {
    page = pdf.addPage([W, H]);
    pageNo += 1;
    page.drawRectangle({ x: 0, y: H - 40, width: W, height: 40, color: INK });
    page.drawText(safe('The Co.LLab™ · The .LLab Creator Business Build™'), { x: M, y: H - 25, size: 9, font: bold, color: rgb(1, 1, 1) });
    page.drawText(safe(`Educational material, not legal, tax or financial advice · ${pageNo}`), { x: M, y: 28, size: 7.5, font, color: MUTED });
    y = H - 40 - 34;
  };
  const wrap = (text, f, size, width) => {
    const out = []; let line = '';
    for (const word of safe(text).split(' ')) {
      const test = line ? `${line} ${word}` : word;
      if (f.widthOfTextAtSize(test, size) > width && line) { out.push(line); line = word; } else line = test;
    }
    if (line) out.push(line);
    return out;
  };
  const need = (h) => { if (y - h < M + 20) newPage(); };
  const blank = (x, w) => page.drawLine({ start: { x, y: y - 2 }, end: { x: x + w, y: y - 2 }, thickness: 0.6, color: LINE });
  const para = (text, { f = font, size = 10, color = INK, indent = 0, gap = 5 } = {}) => {
    const fills = /_{4,}/.test(text);
    const t = String(text).replace(/_{4,}/g, ' ');
    for (const line of wrap(t, f, size, W - 2 * M - indent)) {
      need(size + 4);
      page.drawText(line, { x: M + indent, y, size, font: f, color });
      y -= size + 4;
    }
    if (fills) { need(18); y -= 6; blank(M + indent, W - 2 * M - indent); y -= 10; }
    y -= gap;
  };

  if (opts.cover) {
    const c = opts.cover;
    const cp = pdf.addPage([W, H]);
    const DARK = rgb(0.059, 0.114, 0.075); const EMBER = rgb(1, 0.376, 0.18); const PAPER = rgb(0.992, 0.965, 0.925);
    cp.drawRectangle({ x: 0, y: 0, width: W, height: H, color: DARK });
    for (let gx = 0; gx <= W; gx += 64) cp.drawLine({ start: { x: gx, y: 0 }, end: { x: gx, y: H }, thickness: 0.4, color: rgb(0.16, 0.22, 0.17) });
    for (let gy = 0; gy <= H; gy += 64) cp.drawLine({ start: { x: 0, y: gy }, end: { x: W, y: gy }, thickness: 0.4, color: rgb(0.16, 0.22, 0.17) });
    let cy = H - 96;
    cp.drawText(safe(c.eyebrow || ''), { x: M, y: cy, size: 10, font: bold, color: EMBER });
    cy -= 22;
    cp.drawRectangle({ x: M, y: cy, width: 40, height: 3, color: EMBER });
    cy -= 46;
    for (const l of wrap(c.title, bold, 30, W - 2 * M)) { cp.drawText(l, { x: M, y: cy, size: 30, font: bold, color: PAPER }); cy -= 36; }
    cy -= 6;
    for (const l of wrap(c.subtitle || '', font, 12, W - 2 * M)) { cp.drawText(l, { x: M, y: cy, size: 12, font, color: EMBER }); cy -= 17; }
    cy -= 22;
    for (const it of c.items || []) {
      const ls = wrap(it, font, 10.5, W - 2 * M - 16);
      if (cy - ls.length * 14 < 120) break;
      cp.drawText('-', { x: M, y: cy, size: 10.5, font: bold, color: EMBER });
      ls.forEach((l) => { cp.drawText(l, { x: M + 16, y: cy, size: 10.5, font, color: PAPER }); cy -= 14; });
      cy -= 4;
    }
    cp.drawText(safe('The Co.LLab™: Building Leadership Infrastructure'), { x: M, y: 70, size: 10, font: bold, color: PAPER });
    cp.drawText(safe('Omnidirectional Enterprise™ · The IV Phases™ · wearethellab.com'), { x: M, y: 54, size: 9, font, color: EMBER });
  }
  newPage();

  para(title, { f: bold, size: 18, gap: 4 });
  if (subtitle) para(subtitle, { size: 10, color: MUTED, gap: 10 });
  page.drawRectangle({ x: M, y: y + 2, width: 28, height: 2.5, color: ORANGE });
  y -= 12;

  for (const b of parse(src)) {
    if (b.type === 'pagebreak') { newPage(); continue; }
    if (b.type === 'doctitle') {
      para(b.text, { f: bold, size: 16, gap: 3 });
      if (b.sub) para(b.sub, { size: 9.5, color: MUTED, gap: 8 });
      page.drawRectangle({ x: M, y: y + 2, width: 28, height: 2.5, color: ORANGE });
      y -= 12;
      continue;
    }
    if (b.type === 'h') {
      need(36); y -= 6;
      para(b.text, { f: bold, size: b.level === 2 ? 13 : b.level === 3 ? 11.5 : 10.5, color: b.level === 2 ? ORANGE : INK, gap: 3 });
    } else if (b.type === 'p') para(b.text);
    else if (b.type === 'note') { para(b.text, { size: 9.5, color: MUTED, indent: 10 }); }
    else if (b.type === 'hr') { need(12); page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 0.5, color: LINE }); y -= 12; }
    else if (b.type === 'code') {
      for (const raw of b.text.split('\n')) for (const line of wrap(raw || ' ', mono, 8.5, W - 2 * M - 12)) { need(12); page.drawText(line, { x: M + 8, y, size: 8.5, font: mono, color: INK }); y -= 11; }
      y -= 6;
    } else if (b.type === 'ul' || b.type === 'ol') {
      const item = (it, n, ordered, indent) => {
        need(14);
        if (it.check) page.drawRectangle({ x: M + indent - 12, y: y - 1, width: 8, height: 8, borderColor: INK, borderWidth: 0.8 });
        else page.drawText(ordered ? `${n + 1}.` : '-', { x: M + indent - 14, y, size: 9.5, font: bold, color: ORANGE });
        para(it.text, { indent, gap: 2 });
        it.children.forEach((c, k) => item(c, k, c.subOrdered, indent + 16));
      };
      b.items.forEach((it, n) => item(it, n, b.type === 'ol', 16));
      y -= 4;
    } else if (b.type === 'table' && b.rows[0].length > 7) {
      // Too wide for a portrait page: print each row as a field/value card (the CSV keeps the grid).
      const [head, ...rows] = b.rows;
      rows.forEach((r, ri) => {
        need(30);
        para(`Row ${ri + 1}${r[0] && !/^_{4,}$/.test(r[0]) ? ` · ${r[0]}` : ''}`, { f: bold, size: 9.5, color: ORANGE, gap: 2 });
        head.forEach((h, ci) => {
          need(16);
          const label = wrap(h, bold, 8.5, 150);
          page.drawText(label[0] || '', { x: M, y, size: 8.5, font: bold, color: INK });
          const v = String(r[ci] || '');
          if (/^_{4,}$/.test(v) || !v) { blank(M + 160, W - 2 * M - 160); y -= 15; }
          else { const lines = wrap(v, font, 8.5, W - 2 * M - 160); lines.forEach((l, li) => { if (li) need(11); page.drawText(l, { x: M + 160, y, size: 8.5, font, color: INK }); y -= 11; }); y -= 4; }
        });
        y -= 8;
      });
    } else if (b.type === 'table') {
      const cols = b.rows[0].length;
      const colW = (W - 2 * M) / cols;
      b.rows.forEach((r, ri) => {
        const cellLines = r.map((c) => wrap(String(c).replace(/_{4,}/g, ' ') || ' ', ri === 0 ? bold : font, 8.5, colW - 8));
        const h = Math.max(...cellLines.map((l) => l.length)) * 11 + 8;
        need(h);
        if (ri === 0) page.drawRectangle({ x: M, y: y - h + 10, width: W - 2 * M, height: h, color: rgb(0.95, 0.93, 0.89) });
        cellLines.forEach((ls, ci) => ls.forEach((l, li) => page.drawText(l, { x: M + ci * colW + 4, y: y - li * 11, size: 8.5, font: ri === 0 ? bold : font, color: INK })));
        y -= h;
        page.drawLine({ start: { x: M, y: y + 10 }, end: { x: W - M, y: y + 10 }, thickness: 0.4, color: LINE });
      });
      y -= 8;
    }
  }
  need(40); y -= 10;
  para('© The Co.LLab™: Building Leadership Infrastructure. Licensed for the licensee\'s own use under the IP License & Terms of Use (wearethellab.com/pages/ip-license.html). Third-party names and methodologies belong to their owners.', { size: 8, color: MUTED });
  return Buffer.from(await pdf.save());
}

// ---------- Access ----------
// A document marked public is open to everyone. Every other section opens with a
// part of the collection that covers it (content/pricing.json: line
// "creator-build", `build_sections`, '*' = the complete collection), owned
// outright or opened by an active membership that unlocks the catalog (The .LLab
// Membership™, or the membership term inside a Partnership™), exactly as the
// other IV Phases™ IP does (download.js). The owner's signed-in session opens
// everything for review.
const pricing = require('./pricing');

function partsFor(sectionId) {
  return pricing.buildParts().filter((p) => (p.build_sections || []).some((x) => x === '*' || x === sectionId));
}

function partInfo(p) {
  return { key: p.key, name: p.name, phase: p.phase, price_display: p.price_display, payment_link: p.payment_link || null, sections: p.build_sections || [], complete: (p.build_sections || []).includes('*') };
}

/** Section ids this viewer can read. */
function unlockedSections({ access, isOwner, membershipStatus }) {
  const all = index.sections.map((s) => s.id);
  if (isOwner) return new Set(all);
  if (!access) return new Set();
  const owned = new Set([...membershipStatus.effectiveEntitlements(access), ...membershipStatus.catalogUnlockKeys(access), ...(index.access.keys || [])]);
  return new Set(all.filter((id) => partsFor(id).some((p) => owned.has(p.key))));
}

function canRead(doc, ctx) {
  if (doc && doc.public) return true;
  if (!doc) return index.sections.every((s) => unlockedSections(ctx).has(s.id));
  return unlockedSections(ctx).has(doc.section);
}

/** Table of contents with lock state per document; never includes protected text. */
function toc(open) {
  const isOpen = (sectionId) => (open instanceof Set ? open.has(sectionId) : !!open);
  const docSection = new Map(DOCS.map((d) => [d.id, d.section]));
  return {
    title: index.title,
    sections: index.sections.map((s) => ({
      id: s.id, title: s.title, summary: s.summary,
      parts: s.docs.every((d) => d.public) ? [] : partsFor(s.id).map((p) => p.key),
      docs: s.docs.map((d) => ({ id: d.id, title: d.title, summary: d.summary, public: !!d.public, locked: !d.public && !isOpen(s.id) })),
    })),
    resources: index.resources.map((r) => ({ id: r.id, number: r.number, title: r.title, category: r.category, phase: r.phase, doc: r.doc, formats: formatsFor(r), locked: !isOpen(docSection.get(r.doc)) })),
    parts: pricing.buildParts().map(partInfo),
  };
}

function formatsFor(r) {
  const src = readSource('resource', r.id) || '';
  return parse(src).some((b) => b.type === 'table') ? ['pdf', 'md', 'csv'] : ['pdf', 'md'];
}

function neighbours(id) {
  const n = DOCS.findIndex((d) => d.id === id);
  const pick = (d) => (d ? { id: d.id, title: d.title } : null);
  return { prev: pick(DOCS[n - 1]), next: pick(DOCS[n + 1]) };
}

// Downloadable kits: a .zip built by scripts/build-website-starter-kit.mjs, opened
// to whoever can read the section it belongs to.
const KITS = { 'website-starter': { section: 'lab', file: 'website-starter-kit.zip' } };
function readKit(id) {
  const k = KITS[id];
  const full = k && path.join(ROOT, 'kits', k.file);
  return full && fs.existsSync(full) ? fs.readFileSync(full) : null;
}

module.exports = { KITS, readKit, ROOT, index, DOCS, docById, resourceById, readSource, parse, toHtml, toCsv, toPdf, canRead, unlockedSections, partsFor, partInfo, toc, neighbours, formatsFor, inline };

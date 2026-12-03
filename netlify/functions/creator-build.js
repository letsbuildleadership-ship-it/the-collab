// The .LLab Creator Business Build™ reader.
//   GET ?toc=1                       table of contents + whether this visitor can read it
//   GET ?doc=<id>                    one document as HTML (public ones open to all)
//   GET ?resource=<id>&format=pdf|md|csv   a resource download (owners of its part)
//   GET ?kit=website-starter          the Website Starter Kit .zip (owners of The Website Build Lab)
// Access is checked on the server from the signed-in record (resolveAccess, the
// parts the customer owns, and the parts an active membership opens), never from
// anything the browser sends. The Markdown sources in
// content/creator-build/ are blocked from the public web (netlify.toml).
const store = require('./lib/store');
const membershipStatus = require('./lib/membership-status');
const { resolveAccess } = require('./lib/access');
const { tokenFromEvent, json } = require('./lib/http');
const { hasSession } = require('./lib/admin-auth');
const cb = require('./lib/creator-build');

async function viewer(event) {
  const isOwner = hasSession(event);
  const token = tokenFromEvent(event);
  if (!token) return { signedIn: false, isOwner, access: null };
  const record = await store.getCustomerByToken(token);
  if (!record) return { signedIn: false, isOwner, access: null };
  return { signedIn: true, isOwner, access: await resolveAccess(record) };
}

function libraryMarkdown() {
  const cats = [...new Set(cb.index.resources.map((r) => r.category))];
  const out = ['Every resource can be used on its own. Each one names the phase and the guide it belongs to. Download a PDF to print, a Markdown copy to edit (it opens in any text editor and imports into Google Docs), or a CSV for the tables (it opens in Google Sheets).', ''];
  for (const c of cats) {
    out.push(`## ${c}`, '', '| # | Resource | Phase | Used in |', '|---|---|---|---|');
    for (const r of cb.index.resources.filter((x) => x.category === c)) {
      const d = cb.docById(r.doc);
      out.push(`| ${r.number} | [${r.title}](res:${r.id}) | ${r.phase} | [${d ? d.title : r.doc}](doc:${r.doc}) |`);
    }
    out.push('');
  }
  out.push('## Reference materials', '');
  for (const id of cb.index.reference || []) { const d = cb.docById(id); if (d) out.push(`- [${d.title}](doc:${id}): ${d.summary}`); }
  return out.join('\n');
}

exports.handler = async (event) => {
  if (event.httpMethod !== 'GET') return json(405, { error: 'Method Not Allowed' });
  const qs = event.queryStringParameters || {};
  const v = await viewer(event);
  const ctx = { ...v, membershipStatus };
  const open = cb.unlockedSections(ctx);
  const unlocked = cb.canRead(null, ctx);
  const noStore = { 'Cache-Control': 'private, no-store' };
  const buyOptions = (sectionId) => cb.partsFor(sectionId).map(cb.partInfo);

  if (qs.toc) {
    return json(200, { ...cb.toc(open), viewer: { signedIn: v.signedIn, unlocked, owner: v.isOwner, sections: [...open] }, access: cb.index.access.public_message }, noStore);
  }

  if (qs.doc) {
    const doc = cb.docById(qs.doc);
    if (!doc) return json(404, { error: 'No such document.' });
    if (!cb.canRead(doc, ctx)) {
      return json(v.signedIn ? 403 : 401, { error: cb.index.access.locked_message, title: doc.title, summary: doc.summary, signedIn: v.signedIn, parts: buyOptions(doc.section) }, noStore);
    }
    const src = doc.generated === 'library' ? libraryMarkdown() : cb.readSource('doc', doc.id);
    if (src == null) return json(404, { error: 'This document is not available yet.' });
    const resources = cb.index.resources.filter((r) => r.doc === doc.id).map((r) => ({ id: r.id, number: r.number, title: r.title, formats: cb.formatsFor(r) }));
    return json(200, { id: doc.id, title: doc.title, summary: doc.summary, section: doc.sectionTitle, html: cb.toHtml(src), resources, ...cb.neighbours(doc.id), unlocked: open.has(doc.section) }, noStore);
  }

  if (qs.resource) {
    const r = cb.resourceById(qs.resource);
    if (!r) return json(404, { error: 'No such resource.' });
    const home = cb.docById(r.doc);
    if (!home || !open.has(home.section)) return json(v.signedIn ? 403 : 401, { error: cb.index.access.locked_message, parts: home ? buyOptions(home.section) : [] }, noStore);
    const src = cb.readSource('resource', r.id);
    if (src == null) return json(404, { error: 'This resource is not available yet.' });
    const base = `${String(r.number).padStart(2, '0')}-${r.id}`;
    const format = qs.format || 'pdf';
    if (format === 'md') {
      return { statusCode: 200, headers: { 'Content-Type': 'text/markdown; charset=utf-8', 'Content-Disposition': `attachment; filename="${base}.md"`, ...noStore }, body: `# ${r.title}\n\n_${r.phase} · The .LLab Creator Business Build™ · Educational material, not legal, tax or financial advice._\n\n${src}` };
    }
    if (format === 'csv') {
      if (!cb.formatsFor(r).includes('csv')) return json(404, { error: 'This resource has no table to export.' });
      return { statusCode: 200, headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${base}.csv"`, ...noStore }, body: cb.toCsv(src) };
    }
    if (format !== 'pdf') return json(400, { error: 'Unknown format.' });
    const buf = await cb.toPdf(r.title, `Resource ${r.number} · ${r.phase} · ${r.category}`, src);
    return { statusCode: 200, headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${base}.pdf"`, ...noStore }, body: buf.toString('base64'), isBase64Encoded: true };
  }

  if (qs.kit) {
    const kit = cb.KITS[qs.kit];
    if (!kit) return json(404, { error: 'No such kit.' });
    if (!open.has(kit.section)) return json(v.signedIn ? 403 : 401, { error: cb.index.access.locked_message, parts: buyOptions(kit.section) }, noStore);
    const buf = cb.readKit(qs.kit);
    if (!buf) return json(404, { error: 'This kit is not available yet.' });
    return { statusCode: 200, headers: { 'Content-Type': 'application/zip', 'Content-Disposition': `attachment; filename="${kit.file}"`, ...noStore }, body: buf.toString('base64'), isBase64Encoded: true };
  }

  return json(400, { error: 'Ask for toc, doc, resource or kit.' });
};

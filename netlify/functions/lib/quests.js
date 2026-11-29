// Quest engine: validates a member's answers and turns them into an outcome —
// what's working, what to build next, and one next move — in collaborative
// language. Questions and result bands come from content/quests/*.json, which
// scripts/build-quests.mjs derives from the free-tool PDFs.
const fs = require('fs');
const { analyze, phaseIndexOfText, phaseIndexOfQuest, PHASES } = require('./quest-analysis');
const path = require('path');
const phaseOverlay = require('../../../content/quest-phases.json').quests;
const pricing = require('./pricing');

// content/quests ships via netlify.toml `included_files`; where it lands differs between
// the repo (lib/ is three levels deep) and the bundled function (one file in netlify/functions),
// so try each known location, like lib/pdf-path.js does for PDFs.
const dir = [
  path.join(__dirname, '../../../content/quests'),
  path.join(__dirname, '../../content/quests'),
  path.join(process.cwd(), 'content/quests'),
  process.env.LAMBDA_TASK_ROOT ? path.join(process.env.LAMBDA_TASK_ROOT, 'content/quests') : null,
].filter(Boolean).find((d) => fs.existsSync(d));
const quests = new Map();
if (!dir) console.error('quests: content/quests not found; quests are unavailable');
const PHASE_SECTION = PHASES.map((p, i) => `The IV Phases™ · ${['I', 'II', 'III', 'IV'][i]} · ${p}`);

// The IV Phases™ integration (content/quest-phases.json): clearer wording, the phase each
// prompt belongs to, new prompts written for this IP in the phases it was missing, a short
// path on long quests, and a four-phase build guide. Applied here, not in the base files,
// so rebuilding a quest from its PDF never loses it and saved answers keep their ids.
// Added prompts are numbered iv1, iv2, … in the order they are listed (append only).
function applyPhases(q, o) {
  if (!o) return q;
  const base = phaseIndexOfQuest(q);
  const drop = new Set(o.drop || []);
  const nodes = q.nodes.filter((n) => !drop.has(n.id)).map((n) => {
    const m = { ...n };
    if (o.fix && o.fix[n.id]) {
      if (!Number.isInteger(m.phase)) m.phase = phaseIndexOfText(`${n.section || ''} ${n.label || ''} ${n.prompt}`, base);
      m.prompt = o.fix[n.id];
    }
    if (o.pin && Number.isInteger(o.pin[n.id])) m.phase = o.pin[n.id];
    return m;
  });
  const extend = [];
  const tail = [];
  (o.add || []).forEach((a, i) => {
    const node = { id: `iv${i + 1}`, type: 'text', phase: a.phase, prompt: a.prompt };
    if (q.archetype !== 'workbook') { extend.push({ ...node, optional: true, label: PHASE_SECTION[a.phase] }); return; }
    const at = a.after ? nodes.findIndex((n) => n.id === a.after) : -1;
    if (at >= 0) nodes.splice(at + 1, 0, { ...node, section: nodes[at].section });
    else tail.push({ ...node, section: PHASE_SECTION[a.phase] });
  });
  tail.sort((x, y) => x.phase - y.phase).forEach((n) => nodes.push(n));
  const ids = new Set(nodes.map((n) => n.id));
  const shortPath = (o.shortPath || []).filter((id) => ids.has(id));
  return { ...q, nodes, extend, shortPath: shortPath.length ? shortPath : undefined, guide: o.guide || null };
}

/** An industry edition: the same quest in another sector's language. Access follows the original. */
function editionOf(q, e) {
  const swap = (t) => e.replace.reduce((s, [from, to]) => s.split(from).join(to), String(t || ''));
  return { ...q, key: e.key, title: e.title, intro: e.intro, direction: e.direction, editionOf: q.key, nodes: q.nodes.map((n) => ({ ...n, prompt: swap(n.prompt) })), closing: { ...q.closing, prompt: swap(q.closing.prompt) } };
}

for (const f of dir ? fs.readdirSync(dir).filter((n) => n.endsWith('.json')) : []) {
  const raw = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  const q = applyPhases(raw, phaseOverlay[raw.key]);
  quests.set(q.key, q);
  ((phaseOverlay[raw.key] || {}).editions || []).forEach((e) => quests.set(e.key, editionOf(q, e)));
}

const MAX_TEXT = 1000;

// Every quest ends by looking outward: an Omnidirectional Enterprise™ moves value in every direction.
const OMNI = {
  id: 'omni',
  type: 'text',
  optional: true,
  label: 'Beyond your own walls',
  prompt: 'Who outside your organization (enterprises, people, creators, communities) could carry, use or be strengthened by this work, and how would value move between you?',
};

const clean = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const lowerFirst = (s) => (s ? s[0].toLowerCase() + s.slice(1) : s);

function publicQuest(q) {
  const { key, title, phase, archetype, intro, nodes, closing, upsell, minAnswered, scaleHint, extend, shortPath, guide, editionOf: edition, direction, methods, library, collection } = q;
  return { key, title, phase, archetype, intro, nodes, closing, omni: OMNI, upsell, minAnswered, scaleHint, extend: extend || [], shortPath: shortPath || null, guide: guide || null, editionOf: edition || null, direction: direction || null, methods: methods || [], library: Boolean(library), collection: collection || null, related: relatedIp(q) };
}

// The .LLab Enterprise Systems Library™ (content/enterprise-library.json): each library quest names the
// .LLab™ products that build on it. They come from the pricing registry (name, phase, price) and link to
// the product's Look inside preview; nothing is sold from here.
const ROMAN = ['I', 'II', 'III', 'IV'];
function relatedIp(q) {
  return (q.related || []).map((k) => pricing.entryForKey(k)).filter(Boolean).map((e) => ({
    key: e.key, name: e.name, phase: e.phase, price: e.price_display || null, phaseIndex: phaseIndexOfQuest({ phase: e.phase }), href: `all-products.html#ip-${e.key}`,
  }));
}

/** Related IP ordered by the member's own phase readiness on this quest: the phase with the most to build first. */
function recommendIp(q, phaseMap) {
  const items = relatedIp(q);
  if (!items.length) return [];
  const rank = (i) => { const p = (phaseMap || [])[i]; const r = p ? readinessOf(p) : null; return { p, r: r === null ? 101 : r }; };
  return items
    .map((it, order) => ({ it, order, ...rank(it.phaseIndex) }))
    .sort((a, b) => a.r - b.r || a.order - b.order)
    .slice(0, 3)
    .map(({ it, p, r }) => ({
      ...it,
      reason: r <= 100
        ? `Phase ${ROMAN[it.phaseIndex]} · ${PHASES[it.phaseIndex]}: ${p.strengths} working and ${p.gaps} to build in your answers. ${it.name} is the .LLab™ IP for this phase.`
        : `Builds on this assessment in Phase ${ROMAN[it.phaseIndex]} · ${PHASES[it.phaseIndex]}.`,
    }));
}

/** The steps a member works on the chosen path: the short path on a long quest, or every step. */
function pathNodes(q, p) {
  if (p === 'short' && q.shortPath) { const s = new Set(q.shortPath); return q.nodes.filter((n) => s.has(n.id)); }
  return q.nodes;
}
const pathOf = (q, p) => (p === 'short' && q.shortPath ? 'short' : 'full');

/** @returns {{ ok: true, answers: object } | { ok: false, error: string }} */
function validateAnswers(q, raw, { complete, path: p } = {}) {
  const answers = {};
  const input = raw && typeof raw === 'object' ? raw : {};
  let answeredNodes = 0;
  const onPath = new Set(pathNodes(q, p).map((n) => n.id));
  for (const node of [...q.nodes, ...(q.extend || []), q.closing, OMNI]) {
    const v = input[node.id];
    const missing = v === undefined || v === null || v === '' || (Array.isArray(v) && node.type !== 'choose');
    if (missing) continue;
    if (node.type === 'check') {
      if (typeof v !== 'boolean') return { ok: false, error: 'Invalid answer.' };
      answers[node.id] = v;
    } else if (node.type === 'scale') {
      if (!Number.isInteger(v) || v < node.min || v > node.max) return { ok: false, error: 'Invalid score.' };
      answers[node.id] = v;
    } else if (node.type === 'choose') {
      if (!Array.isArray(v) || v.length > 40 || v.some((o) => typeof o !== 'string' || !node.options.includes(o))) return { ok: false, error: 'Invalid choice.' };
      const picks = [...new Set(v)];
      if (complete && !node.coverage && (picks.length < node.pickMin || picks.length > node.pickMax)) return { ok: false, error: `Please choose ${node.pickMin === node.pickMax ? node.pickMin : `${node.pickMin} to ${node.pickMax}`}.` };
      answers[node.id] = picks;
    } else {
      if (typeof v !== 'string') return { ok: false, error: 'Invalid answer.' };
      const t = clean(v).slice(0, MAX_TEXT);
      if (t) answers[node.id] = t;
    }
    if (onPath.has(node.id) && answers[node.id] !== undefined) answeredNodes += 1;
  }
  if (complete) {
    const required = Math.ceil((q.minAnswered || 1) * onPath.size);
    if (answeredNodes < required || answers[q.closing.id] === undefined) return { ok: false, error: required === onPath.size ? 'Please answer every step before finishing.' : `Please answer at least ${required} steps and your commitment before finishing.` };
  }
  return { ok: true, answers };
}

/** Optional "dig deeper" notes, keyed by node id. */
function cleanNotes(q, raw) {
  const notes = {};
  const input = raw && typeof raw === 'object' ? raw : {};
  for (const node of q.nodes) {
    if (typeof input[node.id] === 'string') {
      const t = clean(input[node.id]).slice(0, 300);
      if (t) notes[node.id] = t;
    }
  }
  return notes;
}

function bandFor(q, score) {
  for (const b of q.bands || []) {
    const m = String(b.label).match(/(\d+)\s*[–-]\s*(\d+)/);
    if (m && score >= Number(m[1]) && score <= Number(m[2])) return b;
  }
  return null;
}

function outcomeFor(q, answers, p) {
  const a = analyze(p === 'short' && q.shortPath ? { ...q, nodes: pathNodes(q, 'short') } : q, answers);
  const band = bandFor(q, a.score);
  const summary = band
    ? band.copy
    : a.summary || 'You finished the whole quest, and the words are yours. The next step is to put them to work with the people you lead.';
  return {
    score: a.score,
    max: a.max,
    bandLabel: band ? band.label : null,
    summary,
    legacyRead: a.legacyRead,
    phaseMap: a.phaseMap,
    strengths: a.strengths,
    improvements: a.improvements,
    commitment: answers[q.closing.id] || '',
    omni: a.omni,
    nextMove: q.upsell ? `${q.upsell.name} (${q.upsell.price}) ${lowerFirst(q.upsell.copy)}` : '',
    recommendedIp: recommendIp(q, a.phaseMap),
  };
}

// The Infrastructure Snapshot™ a free member gets on a free tool: where they stand and one thing that is working.
// The Infrastructure Analysis™ (the build list, the phase and Omnidirectional reads, the report) is Membership.
function previewFor(o) {
  return {
    score: o.score,
    max: o.max,
    bandLabel: o.bandLabel,
    summary: o.summary,
    working: o.strengths.length,
    toBuild: o.improvements.length,
    oneStrength: o.strengths[0] || '',
    // One pathway, not the analysis: the first .LLab™ product matched to their weakest phase.
    nextIp: o.recommendedIp && o.recommendedIp[0] ? { key: o.recommendedIp[0].key, name: o.recommendedIp[0].name, href: o.recommendedIp[0].href, phase: o.recommendedIp[0].phase } : null,
  };
}


// Historical comparison: each time a member finishes a quest again, the run before it is kept
// (a short summary, never the old answers) so they can see what moved. Numbers only come from
// the two runs' own outcomes; nothing is estimated.
const readinessOf = (p) => ((p.strengths || 0) + (p.gaps || 0) ? Math.round((100 * (p.strengths || 0)) / ((p.strengths || 0) + (p.gaps || 0))) : null);
function runSummary(saved) {
  const o = (saved && saved.outcome) || {};
  return {
    completedAt: saved.completedAt || null,
    path: saved.path || 'full',
    score: o.score === undefined ? null : o.score,
    max: o.max === undefined ? null : o.max,
    bandLabel: o.bandLabel || null,
    strengths: (o.strengths || []).length,
    improvements: (o.improvements || []).length,
    phases: (o.phaseMap || []).map((p) => ({ name: p.name, strengths: p.strengths || 0, gaps: p.gaps || 0, readiness: readinessOf(p) })),
    commitment: String(o.commitment || '').slice(0, 300),
  };
}
function compareRuns(prev, cur) {
  if (!prev || !cur) return null;
  const phases = (cur.phases || []).map((p, i) => {
    const before = (prev.phases || [])[i] || {};
    const from = before.readiness === undefined ? null : before.readiness;
    return { name: p.name, from, to: p.readiness, change: from === null || p.readiness === null ? null : p.readiness - from };
  });
  const scored = prev.score !== null && cur.score !== null && prev.max && cur.max;
  const moved = phases.filter((p) => p.change !== null && p.change !== 0).sort((a, b) => Math.abs(b.change) - Math.abs(a.change));
  let read;
  if (scored && cur.score !== prev.score) read = `Your score moved from ${prev.score} to ${cur.score} of ${cur.max} since ${String(prev.completedAt || '').slice(0, 10)}.`;
  else if (scored) read = `Your score held at ${cur.score} of ${cur.max} since ${String(prev.completedAt || '').slice(0, 10)}.`;
  else read = `Compared with your run on ${String(prev.completedAt || '').slice(0, 10)}:`;
  if (moved.length) read += ` ${moved[0].name} ${moved[0].change > 0 ? 'rose' : 'fell'} ${Math.abs(moved[0].change)} points.`;
  read += ` ${cur.strengths} working (was ${prev.strengths}), ${cur.improvements} to build (was ${prev.improvements}).`;
  return { since: prev.completedAt, score: scored ? { from: prev.score, to: cur.score, max: cur.max } : null, strengths: { from: prev.strengths, to: cur.strengths }, improvements: { from: prev.improvements, to: cur.improvements }, phases, read };
}

module.exports = { recommendIp, relatedIp, runSummary, compareRuns, quests, publicQuest, validateAnswers, cleanNotes, outcomeFor, previewFor, pathNodes, pathOf, applyPhases };

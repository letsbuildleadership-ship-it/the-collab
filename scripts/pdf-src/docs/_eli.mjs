// The .LLab Enterprise Leadership Infrastructure™ product PDFs, built from content/enterprise-leadership.json
// with the same markup as the Foundations kit (write-in lines, 1–5 score dots, ☐ lists).
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { foundationsDoc } from './_foundations-kit.mjs';

const eli = JSON.parse(fs.readFileSync(fileURLToPath(new URL('../../../content/enterprise-leadership.json', import.meta.url)), 'utf8'));
const pricing = JSON.parse(fs.readFileSync(fileURLToPath(new URL('../../../content/pricing.json', import.meta.url)), 'utf8'));
const ROMAN = ['I', 'II', 'III', 'IV'];
const PH = ['Foundations', 'Infrastructure Planning & Management', 'Internal Operating Systems', 'Preservation'];
const e = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function eliDoc(key) {
  const t = eli.tools.find((x) => x.key === key);
  const pr = pricing.products.find((x) => x.key === key);
  const pillar = eli.pillars.find((p) => p.n === t.pillar);
  const [lead, rest] = t.name.replace('The .LLab ', '').split(/ (?=[^ ]+™$)/);
  const steps = [
    { part: 'HOW TO USE THIS TOOL', items: [{ note: `<strong>Intended audience:</strong> ${e(t.audience)}` }, ...t.instructions.map((i) => ({ note: `☐ ${e(i)}` })), { note: `<strong>Methodology:</strong> ${e(t.methodology)} Third-party methods are used as reference practices; The Co.LLab™ claims no ownership of them and offers no certification.` }] },
    ...[0, 1, 2, 3].map((ph) => ({
      part: `PHASE ${ROMAN[ph]} — ${PH[ph].toUpperCase()}`,
      items: [{ scale: t.nodes.filter((n) => n[1] === ph && n[0] === 's').map((n) => e(n[2])) }, ...t.nodes.filter((n) => n[1] === ph && n[0] === 't').map((n) => ({ q: e(n[2]), lines: 3 }))].filter((i) => !i.scale || i.scale.length),
    })),
    { part: 'SCORING', items: [{ note: 'Add your eight ratings for a score from 8 to 40. <strong>8–18 Emerging</strong> · <strong>19–30 Developing</strong> · <strong>31–36 Established</strong> · <strong>37–40 Embedded</strong>. The phase with the lowest average is where to build first. This is a structured self-assessment; it has not been scientifically validated.' }, { fill: ['Total score', 'Band', 'Lowest phase'] }] },
    { part: 'MEASUREMENT CRITERIA', items: [{ note: e(t.measures) }, { q: 'Baseline today, and the date you will re-take this tool:', lines: 2 }] },
    { part: 'FACILITATING WITH A TEAM', items: eli.facilitation.map(([h, c]) => ({ note: `<strong>${e(h)}.</strong> ${e(c)}` })) },
    { part: 'BUILD GUIDE', items: t.guide.map(([out, step], i) => ({ note: `<strong>Phase ${ROMAN[i]}:</strong> ${e(out)} ${e(step)}` })) },
    { part: 'YOUR COMMITMENT', items: [{ q: e(t.closing), lines: 3 }] },
  ];
  return {
    meta: {
      key, outFile: `${key}.pdf`, docTitle: t.name,
      cover: { eyebrow: `${pr.phase} — The .LLab Enterprise Leadership Infrastructure™`, title: `The .LLab ${lead} <strong>${rest.replace('™', '')}</strong>™`, subtitle: e(t.purpose), phase: `${ROMAN[t.phase]} · ${PH[t.phase]}`, price: pr.price_display, footerRight: `Pillar ${t.pillar} · ${pillar.name}` },
    },
    contentHtml: foundationsDoc({ title: t.name, tagline: `The .LLab Enterprise Leadership Infrastructure™ · Pillar ${t.pillar} · ${pillar.name}`, intro: e(t.purpose), steps, principle: e(pillar.question), closing: 'The Co.LLab™ owns this IP; you use it. Use across an enterprise comes with a tier of The Co.LLab™ Enterprise.' }),
  };
}

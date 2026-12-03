// The Co.LLab™ Enterprise emails. Every message is a numbered set of steps with one
// button, in the purchase-confirmation style:
//   steps(record, stepKey)      -> the purchaser's step email (welcome and each phase)
//   inviteEmail(owner, member)  -> a teammate added to the roster
//   ownerNotice(record)         -> The Co.LLab™ is told of each new Enterprise purchase
// STEP_PLAN is the schedule enterprise-steps.js follows (days after purchase).
const pricing = require('./pricing');

const SITE = (process.env.URL || 'https://wearethellab.com').replace(/\/$/, '');
const BOOKING = process.env.ENTERPRISE_BOOKING_URL || 'https://calendly.com/letsbuildleadership';
const CONTACT = 'hello@wearethellab.com';
const PHASES = ['Phase I · Foundations', 'Phase II · Infrastructure Planning & Management', 'Phase III · Internal Operating Systems', 'Phase IV · Preservation'];
const PHASE_KEYS = ['foundations', 'infrastructure-planning', 'operating-systems', 'preservation'];

const esc = (s) => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const accountUrl = (r) => `${SITE}/pages/account.html?token=${encodeURIComponent(r.token)}`;
const questUrl = (k) => `${SITE}/pages/quest.html?key=${encodeURIComponent(k)}`;
const firstName = (r) => (r.name ? String(r.name).trim().split(/\s+/)[0] : null);
const longDate = (iso) => new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

function toolsForPhase(i) {
  return (pricing.registry.products || []).filter((p) => p.line === pricing.ELI_LINE && p.phase_key === PHASE_KEYS[i]);
}

/** When each step goes out, in days after purchase. `minPhases` = lowest tier that gets it. */
const STEP_PLAN = [
  { key: 'welcome', day: 0, minPhases: 1 },
  { key: 'invite', day: 3, minPhases: 1, onlyIf: (e) => !(e.members || []).length },
  { key: 'phase-1', day: 7, minPhases: 1 },
  { key: 'phase-2', day: 45, minPhases: 2 },
  { key: 'phase-3', day: 90, minPhases: 3 },
  { key: 'phase-4', day: 150, minPhases: 4 },
  { key: 'renewal', beforeEndDays: 30, minPhases: 1 },
];

function phaseStep(e, i) {
  const tools = toolsForPhase(i);
  return {
    subject: `${PHASES[i]}: your next step with The Co.LLab™ Enterprise`,
    kicker: PHASES[i],
    title: `Time for ${PHASES[i].split(' · ')[1]}.`,
    intro: `Your ${e.tierLabel} engagement moves into ${PHASES[i]}. Here is what to do now.`,
    steps: [
      `Open each ${PHASES[i]} tool in your Member Portal™ and complete it yourself first: ${tools.map((t) => t.name.replace('The .LLab ', '')).join(', ')}.`,
      'Ask your leadership team to complete the same tools. Their access is already in their portals.',
      'Run one facilitated session per tool: work from the spread of ratings, leave with no more than two actions, each with one owner and a date.',
      `Book your ${PHASES[i]} working session with The Co.LLab™.`,
    ],
    links: [...tools.map((t) => [t.name.replace('The .LLab ', ''), questUrl(t.key)]), ['Book your working session', BOOKING]],
  };
}

function steps(record, stepKey) {
  const e = record.enterprise;
  if (!e) return null;
  let m;
  if (stepKey === 'welcome') {
    const lifetime = (pricing.entryForKey(e.key) || {}).term_months >= 1200;
    m = {
      subject: `Welcome to The Co.LLab™ Enterprise · ${e.tierLabel}`,
      kicker: `Tier ${e.letter} · ${e.tierLabel}`,
      title: 'Your engagement has started.',
      intro: `All four of The IV Phases™, from Foundations to Preservation. Every tool is in your portal now${lifetime ? ', and your enterprise uses them for the life of the enterprise' : `, and your team uses them through ${longDate(e.expiresAt)}`}.`,
      steps: [
        'Sign in to your Member Portal™ with the button below and set a password.',
        `Add your people in the Enterprise panel of your portal (up to ${e.people >= 500 ? 'your whole organization' : e.people}). Each person is emailed their own access.`,
        `Book your kickoff with The Co.LLab™. We confirm scope and schedule in a written engagement agreement.`,
        `Start ${PHASES[0]}: complete the Leadership Bench & Readiness Assessment™ before the kickoff.`,
      ],
      links: [['Book your kickoff', BOOKING], ['Start the first assessment', questUrl('eli-leadership-bench-assessment')]],
    };
  } else if (stepKey === 'invite') {
    m = {
      subject: 'Step 2: add your people to The Co.LLab™ Enterprise',
      kicker: 'Step 2',
      title: 'Bring your leadership team in.',
      intro: 'Your engagement works best when your leaders complete the same tools you do.',
      steps: ['Open the Enterprise panel in your Member Portal™.', 'Enter each person\'s email. They receive their access and their first steps right away.', 'Start with the people who will be in your kickoff.'],
      links: [],
    };
  } else if (/^phase-[1-4]$/.test(stepKey)) {
    m = phaseStep(e, Number(stepKey.slice(-1)) - 1);
  } else if (stepKey === 'renewal') {
    const next = pricing.enterpriseTiers().find((t) => t.rank === (pricing.entryForKey(e.key) || {}).rank + 1);
    m = {
      subject: `Your ${e.tierLabel} term ends ${longDate(e.expiresAt)}`,
      kicker: 'Term ending',
      title: 'Choose what comes next.',
      intro: `Your team's access ends on ${longDate(e.expiresAt)}. The tools you bought stay yours.`,
      steps: [
        next ? `Continue into ${next.tier_label} (${next.price_display}), which adds people, a longer term and deeper engagement.` : 'Renew your tier for another term.',
        'Re-take your Phase I tools now and compare them with your first results in your portal.',
        'Book a review session with The Co.LLab™.',
      ],
      links: [...(next ? [[`${next.tier_label} · ${next.price_display}`, next.payment_link]] : []), ['Book a review session', BOOKING]],
    };
  } else return null;
  return render(record, m);
}

function render(record, m, { to, button = 'Open my Member Portal™', buttonUrl } = {}) {
  const name = firstName(record);
  const url = buttonUrl || accountUrl(record);
  const C = { ink: '#17301d', soft: '#3b4a40', accent: '#e03a12', line: '#eadfd3', bg: '#fdf6ec' };
  const text = [
    name ? `Hi ${name},` : 'Hello,', '', m.intro, '',
    ...m.steps.map((s, i) => `${i + 1}. ${s}`), '',
    ...m.links.map(([l, h]) => `${l}: ${h}`),
    `${button}: ${url}`, 'This link signs you in. Keep it private and do not forward it.', '',
    `Questions? Reply to this email or write to ${CONTACT}.`, '', 'Best,', 'The Co.LLab™: Building Leadership Infrastructure',
  ].join('\n');
  const html = `<!doctype html><html><body style="margin:0;padding:0;background:${C.bg};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.bg};"><tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border:1px solid ${C.line};font-family:Arial,Helvetica,sans-serif;color:${C.ink};">
<tr><td style="background:#0f1d13;padding:22px 32px;border-bottom:4px solid #ff602e;"><span style="font-size:20px;color:#fdf6ec;font-weight:bold;">The Co.LLab™ Enterprise</span></td></tr>
<tr><td style="padding:32px;">
<p style="margin:0 0 6px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:${C.accent};font-weight:bold;">${esc(m.kicker)}</p>
<h1 style="margin:0 0 14px;font-size:26px;line-height:1.25;font-weight:normal;">${esc(m.title)}</h1>
<p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:${C.soft};">${name ? `Hi ${esc(name)}, ` : ''}${esc(m.intro)}</p>
<ol style="margin:0 0 22px;padding-left:22px;color:${C.ink};font-size:15px;line-height:1.6;">${m.steps.map((s) => `<li style="margin:0 0 10px;">${esc(s)}</li>`).join('')}</ol>
${m.links.length ? `<p style="margin:0 0 22px;font-size:14px;line-height:1.9;">${m.links.map(([l, h]) => `<a href="${esc(h)}" style="color:${C.accent};">${esc(l)} →</a>`).join('<br/>')}</p>` : ''}
<p style="margin:0 0 8px;"><a href="${esc(url)}" style="display:inline-block;background:#ff602e;color:#0f1d13;text-decoration:none;font-weight:bold;font-size:14px;letter-spacing:1px;text-transform:uppercase;padding:14px 26px;">${esc(button)}</a></p>
<p style="margin:0 0 22px;font-size:12px;color:#6b7a70;">This button signs you in. Keep this email private and do not forward it.</p>
<p style="margin:0;font-size:12px;line-height:1.6;color:#6b7a70;">The Co.LLab™ owns this IP; your enterprise uses it under the <a href="${SITE}/pages/ip-license.html" style="color:${C.accent};">Co.LLab IP™ License &amp; Terms of Use</a>.</p>
</td></tr>
<tr><td style="padding:16px 32px;border-top:1px solid ${C.line};font-size:12px;color:#6b7a70;">The Co.LLab™: Building Leadership Infrastructure</td></tr>
</table></td></tr></table></body></html>`;
  return { to: to || record.email, subject: m.subject, text, html, replyTo: CONTACT };
}

function inviteEmail(owner, member) {
  const e = owner.enterprise;
  const sponsor = owner.name || owner.email;
  return render(member, {
    subject: `${sponsor} added you to The Co.LLab™ Enterprise`,
    kicker: `${e.tierLabel} · team access`,
    title: 'You have been added to your enterprise\'s engagement.',
    intro: `${sponsor} gave you access to every .LLab Enterprise Leadership Infrastructure™ tool, across all four of The IV Phases™${(pricing.entryForKey(e.key) || {}).term_months >= 1200 ? '' : `, through ${longDate(e.expiresAt)}`}.`,
    steps: [
      'Open your Member Portal™ with the button below and set a password.',
      'Complete the Leadership Bench & Readiness Assessment™ first. Your answers stay private to you unless you join a team.',
      'Bring your results to the facilitated session your leadership team schedules.',
    ],
    links: [['Start the first assessment', questUrl('eli-leadership-bench-assessment')]],
  });
}

function ownerNotice(record) {
  const e = record.enterprise;
  const tier = pricing.entryForKey(e.key) || {};
  return {
    to: process.env.OWNER_NOTIFY_EMAIL || CONTACT,
    subject: `New Enterprise purchase: ${e.tierLabel} (${tier.price_display || ''})`,
    text: [`${record.name || record.email} (${record.email}, Member ID ${record.memberId || '—'}) bought ${tier.name}.`, `Term ends: ${longDate(e.expiresAt)}`, '', 'Automatic: welcome email with steps, team invitations, phase emails on schedule.', 'Yours: send the written engagement agreement and hold the kickoff they book.'].join('\n'),
  };
}

module.exports = { steps, inviteEmail, ownerNotice, STEP_PLAN };

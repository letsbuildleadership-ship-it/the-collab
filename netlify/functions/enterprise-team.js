// The Co.LLab™ Enterprise roster. The purchaser adds people by email; each person gets the
// tier's tools for its term on their own account (created if new) and an email with their
// access and first steps. Nothing to claim, nothing to copy.
//
//   GET                                   -> purchaser roster, or this person's team access
//   POST { action: 'add', emails: [...] } -> purchaser: add people (up to the tier's limit)
//   POST { action: 'remove', email }      -> purchaser: remove a person (access ends immediately)
const store = require('./lib/store');
const pricing = require('./lib/pricing');
const { sendMail } = require('./lib/mailer');
const { inviteEmail } = require('./lib/enterprise-email');
const { json, tokenFromEvent } = require('./lib/http');

const validEmail = (e) => typeof e === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 254;

function view(record, nowIso) {
  const e = record.enterprise;
  const tier = pricing.entryForKey(e.key) || {};
  return {
    role: 'purchaser',
    tierLabel: e.tierLabel,
    letter: e.letter,
    people: e.people,
    peopleLabel: tier.people_label || `Up to ${e.people} people`,
    expiresAt: e.expiresAt,
    lifetime: (tier.term_months || 0) >= 1200,
    active: e.expiresAt > nowIso,
    members: (e.members || []).map((m) => ({ email: m.email, addedAt: m.addedAt })),
    tools: (e.grantedKeys || []).map((k) => ({ key: k, name: (pricing.entryForKey(k) || {}).name || k })),
  };
}

exports.handler = async (event) => {
  const nowIso = new Date().toISOString();
  const token = tokenFromEvent(event);
  const record = token ? await store.getCustomerByToken(token) : null;
  if (!record) return json(401, { error: 'Not signed in.' });

  if (event.httpMethod === 'GET') {
    if (record.enterprise) return json(200, view(record, nowIso));
    const eo = record.enterpriseOf;
    if (eo && eo.expiresAt > nowIso) return json(200, { role: 'member', tierLabel: eo.tierLabel, expiresAt: eo.expiresAt, sponsorName: eo.sponsorName || null });
    return json(200, { role: 'none' });
  }
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method Not Allowed' });

  let body;
  try { body = JSON.parse(event.body || '{}'); } catch (err) { return json(400, { error: 'Invalid request body.' }); }
  const e = record.enterprise;
  if (!e) return json(403, { error: 'Only the Enterprise purchaser can manage the roster.' });
  if (e.expiresAt <= nowIso) return json(409, { error: 'This Enterprise term has ended.' });

  if (body.action === 'add') {
    const emails = [...new Set((Array.isArray(body.emails) ? body.emails : [body.email]).map((x) => String(x || '').trim().toLowerCase()).filter(Boolean))];
    const bad = emails.filter((x) => !validEmail(x));
    if (bad.length) return json(400, { error: `Check these addresses: ${bad.join(', ')}` });
    const members = e.members || [];
    const fresh = emails.filter((x) => x !== record.email && !members.some((m) => m.email === x));
    if (members.length + fresh.length > e.people) return json(409, { error: `Your tier includes up to ${e.people} people. ${Math.max(0, e.people - members.length)} places are left.` });
    for (const email of fresh) {
      const { record: member } = await store.getOrCreateCustomerByEmail(email);
      member.enterpriseOf = { ownerToken: record.token, key: e.key, tierLabel: e.tierLabel, keys: e.grantedKeys, expiresAt: e.expiresAt, sponsorName: record.name || null, addedAt: nowIso };
      await store.saveCustomer(member);
      members.push({ token: member.token, email, addedAt: nowIso });
      try { await sendMail(inviteEmail(record, member)); } catch (err) { console.error('Enterprise invite email failed:', err.message); }
    }
    e.members = members;
    await store.saveCustomer(record);
    return json(200, view(record, nowIso));
  }

  if (body.action === 'remove') {
    const email = String(body.email || '').trim().toLowerCase();
    const m = (e.members || []).find((x) => x.email === email);
    if (!m) return json(404, { error: 'No one with that email is on the roster.' });
    e.members = e.members.filter((x) => x !== m);
    await store.saveCustomer(record);
    const member = await store.getCustomerByToken(m.token);
    if (member && member.enterpriseOf && member.enterpriseOf.ownerToken === record.token) {
      delete member.enterpriseOf;
      await store.saveCustomer(member);
    }
    return json(200, view(record, nowIso));
  }
  return json(400, { error: 'Unknown action.' });
};

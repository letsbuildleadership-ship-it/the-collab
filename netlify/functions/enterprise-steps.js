// Daily (netlify.toml): sends each Enterprise purchaser the next step email that has come
// due (lib/enterprise-email.js STEP_PLAN), once each, only for the phases their tier covers.
// The welcome step goes out from the Stripe webhook at purchase; this run is the safety net.
const store = require('./lib/store');
const { sendMail } = require('./lib/mailer');
const { steps, STEP_PLAN } = require('./lib/enterprise-email');

const DAY = 86400000;

function dueSteps(e, now) {
  const start = new Date(e.purchasedAt).getTime();
  const end = new Date(e.expiresAt).getTime();
  const sent = new Set(e.stepsSent || []);
  return STEP_PLAN.filter((s) => !sent.has(s.key) && (e.phases || 1) >= s.minPhases && (!s.onlyIf || s.onlyIf(e)))
    .filter((s) => (s.beforeEndDays != null ? end - now <= s.beforeEndDays * DAY && end > now && end - start < 50 * 365 * DAY : now - start >= s.day * DAY));
}

async function sendStep(record, key) {
  const msg = steps(record, key);
  if (!msg) return false;
  const out = await sendMail(msg);
  if (out && out.sent === false) return false;
  record.enterprise.stepsSent = [...(record.enterprise.stepsSent || []), key];
  return true;
}

exports.dueSteps = dueSteps;
exports.sendStep = sendStep;

exports.handler = async () => {
  const now = Date.now();
  let sent = 0;
  for (const r of await store.listCustomers()) {
    const e = r.enterprise;
    if (!e || !r.email) continue;
    // One step per person per day, oldest first, so emails never arrive in a pile.
    const [next] = dueSteps(e, now);
    if (!next) continue;
    try {
      if (await sendStep(r, next.key)) { await store.saveCustomer(r); sent += 1; }
    } catch (err) {
      console.error('Enterprise step email failed:', err.message);
    }
  }
  return { statusCode: 200, body: `sent ${sent}` };
};

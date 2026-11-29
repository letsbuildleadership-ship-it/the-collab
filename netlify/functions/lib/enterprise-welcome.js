// Right after an Enterprise purchase is fulfilled: the purchaser's welcome email (numbered
// steps) and a notice to The Co.LLab™. Once per session; errors are logged, never thrown.
const store = require('./store');
const { sendMail } = require('./mailer');
const { steps, ownerNotice } = require('./enterprise-email');

async function sendEnterpriseWelcome(result, session) {
  try {
    const record = result && result.record;
    const e = record && record.enterprise;
    if (!e || e.sessionId !== session.id || (e.stepsSent || []).includes('welcome')) return { sent: false };
    const out = await sendMail(steps(record, 'welcome'));
    if (out && out.sent === false) return out;
    e.stepsSent = [...(e.stepsSent || []), 'welcome'];
    await store.saveCustomer(record);
    try { await sendMail(ownerNotice(record)); } catch (err) { console.error('Enterprise owner notice failed:', err.message); }
    return { sent: true };
  } catch (err) {
    console.error('Enterprise welcome failed:', err.message);
    return { sent: false, error: err.message };
  }
}

module.exports = { sendEnterpriseWelcome };

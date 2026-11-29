// Core entitlement-granting logic, shared by the Stripe webhook (source of
// truth, fires async after payment) and verify-session (synchronous
// fallback used right after checkout, in case the webhook hasn't landed
// yet). Both call fulfillCheckoutSession with the same idempotent effect:
// running it twice for the same session just re-confirms the same grants.
const store = require('./store');
const pricing = require('./pricing');
const membershipStatus = require('./membership-status');

function uniq(arr) {
  return Array.from(new Set(arr));
}

/** Calendar-month add in UTC (Jan 31 + 1 month clamps to the last day of Feb). */
function addMonths(date, months) {
  const d = new Date(date.getTime());
  const day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
  d.setUTCDate(Math.min(day, lastDay));
  return d;
}

/**
 * Omnidirectional Enterprise™ Partnership grant. Fully separate from the
 * The Co.LLab Founders Organization™: no Founder recognition, no Founder discount, no
 * impact allocation. Grants the tier's products permanently
 * (pricing.partnershipGrantKeysFor — never the Founders tiers), and sets
 * every membership active for term_months (12) from purchase with no
 * subscription — membership-status.js enforces the expiry at read time.
 *
 * Idempotent per Checkout Session: the webhook and verify-session both
 * call this, and the term is anchored to the session's own creation time,
 * so a second run re-confirms the same end date rather than extending it.
 *
 * Seats: `seats` counts the purchaser. Additional seat holders are added
 * through single-use invite links (partnership-seats.js) and get access
 * derived from this record at read time (lib/access.js), so removing a
 * seat holder takes effect immediately.
 */
/** Dropdown value for an Omnidirectional Enterprise™ area (Stripe allows letters and digits only). */
function slug(name) {
  return String(name).toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * The Co.LLab™ Enterprise: the purchaser keeps the tier's tools; up to `people`
 * teammates get them for the term (enterprise-team.js). A higher tier never
 * downgrades; the roster and step history carry over.
 */
function applyEnterprise(record, entry, session) {
  const purchasedAt = session.created ? new Date(session.created * 1000) : new Date();
  const expiresAt = addMonths(purchasedAt, entry.term_months || 12).toISOString();
  const prior = record.enterprise || {};
  const keepPrior = prior.key && pricing.entryForKey(prior.key) && (pricing.entryForKey(prior.key).rank || 0) > (entry.rank || 0) && prior.expiresAt > purchasedAt.toISOString();
  const tier = keepPrior ? pricing.entryForKey(prior.key) : entry;
  const keys = pricing.enterpriseGrantKeysFor(tier.key);
  record.enterprise = {
    key: tier.key,
    tierLabel: tier.tier_label,
    letter: tier.letter,
    phases: tier.phases,
    people: tier.people,
    purchasedAt: prior.sessionId === session.id ? prior.purchasedAt : purchasedAt.toISOString(),
    expiresAt: prior.expiresAt && prior.expiresAt > expiresAt ? prior.expiresAt : expiresAt,
    sessionId: session.id,
    grantedKeys: keys,
    members: prior.members || [],
    stepsSent: prior.sessionId === session.id ? prior.stepsSent || [] : [],
  };
  return keys;
}

function applyPartnership(record, entry, session) {
  const purchasedAt = session.created ? new Date(session.created * 1000) : new Date();
  const termMonths = entry.term_months || 12;
  const periodEnd = addMonths(purchasedAt, termMonths).toISOString();
  const productKeys = pricing.partnershipGrantKeysFor(entry.key);
  const prior = record.partnership || {};
  const pendingCancels = [...(prior.pendingSubscriptionCancels || [])];

  for (const membershipKey of pricing.membershipKeys()) {
    const existing = record.memberships[membershipKey];
    // Never cut short a longer term from an earlier Partnership purchase.
    if (existing && existing.source === 'partnership' && existing.currentPeriodEnd > periodEnd) {
      existing.partnershipKey = pricing.partnershipRank(existing.partnershipKey) >= pricing.partnershipRank(entry.key) ? existing.partnershipKey : entry.key;
      continue;
    }
    // The Partnership replaces any paid subscription for this membership:
    // queue it so cancelReplacedSubscriptions stops future billing.
    if (existing && existing.subscriptionId && existing.status === 'active') {
      pendingCancels.push({ subscriptionId: existing.subscriptionId, membershipKey });
    }
    record.memberships[membershipKey] = {
      status: 'active',
      interval: null,
      subscriptionId: null,
      currentPeriodEnd: periodEnd,
      source: 'partnership',
      partnershipKey: entry.key,
    };
  }

  // Two Partnership purchases never downgrade: the higher tier (while its
  // term is live) keeps its label and seats, and the term runs to whichever
  // end date is later. A repeat of the same session changes nothing.
  const priorLive = !!(prior.expiresAt && prior.expiresAt > purchasedAt.toISOString());
  const keepPriorTier = priorLive && pricing.partnershipRank(prior.key) > pricing.partnershipRank(entry.key);
  const keepPriorTerm = !!(prior.expiresAt && prior.expiresAt > periodEnd);
  const tier = keepPriorTier ? pricing.entryForKey(prior.key) : entry;
  record.partnership = {
    key: tier.key,
    tierLabel: tier.tier_label || tier.name,
    sessionId: keepPriorTerm ? prior.sessionId : session.id,
    purchasedAt: keepPriorTerm ? prior.purchasedAt : purchasedAt.toISOString(),
    expiresAt: keepPriorTerm ? prior.expiresAt : periodEnd,
    seats: Math.max(tier.seats || 1, keepPriorTier ? prior.seats || 1 : 0),
    seatHolders: prior.seatHolders || [],
    invites: prior.invites || [],
    grantedKeys: uniq([...(prior.grantedKeys || []), ...productKeys]),
    pendingSubscriptionCancels: pendingCancels,
    canceledSubscriptions: prior.canceledSubscriptions || [],
  };

  return [...productKeys, ...pricing.membershipKeys()];
}

/**
 * @param {object} session - a Stripe Checkout Session (checkout.session.completed
 *   object, or the result of sessions.retrieve).
 * @param {string[]} priceIds - price IDs purchased in this session (from its line items).
 */
async function fulfillCheckoutSession(session, priceIds) {
  const email = (session.customer_details && session.customer_details.email) || session.customer_email;
  if (!email) return null;

  const { token, record } = await store.getOrCreateCustomerForPurchase(email);

  if (session.customer && !record.stripeCustomerId) {
    record.stripeCustomerId = session.customer;
    await store.linkStripeCustomer(session.customer, token);
  }

  // Capture the purchaser's name for the Founder Card / account dashboard,
  // if Stripe collected one on this session. Never overwrites a name we
  // already have with a blank one.
  const sessionName = session.customer_details && session.customer_details.name;
  if (sessionName && !record.name) {
    record.name = sessionName;
  }

  // Owner test purchases (Stripe test mode or the owner test tool) never appear on the Legacy Wall.
  if (session.livemode === false || (session.metadata || {}).purpose === 'owner_test_purchase') record.ownerTest = true;

  const grantedKeys = [];
  const recognitionKeys = [];
  const contributions = [];
  let foundingPaid = 0;
  let wallName = null;
  let giftLevelKey = null;

  for (const priceId of priceIds) {
    // A "give any amount" checkout (give.js) uses an inline price; its key travels in the session metadata.
    const meta = session.metadata || {};
    const giveKey = meta.purpose === 'founder_give' && priceIds.length === 1 && (pricing.entryForKey(meta.key) || {}).custom_amount ? meta.key : null;
    const key = pricing.keyForPriceId(priceId) || giveKey;
    if (!key) continue; // price belongs to an unrelated product on the same Stripe account
    const entry = pricing.entryForKey(key);
    grantedKeys.push(key);

    if (entry.kind === 'membership') {
      const plan = (entry.plans || []).find((p) => p.stripe_price_id === priceId);
      record.memberships[key] = {
        status: 'active',
        interval: plan ? plan.interval : null,
        subscriptionId: session.subscription || null,
        currentPeriodEnd: null,
      };
      if (session.subscription) {
        await store.linkSubscription(session.subscription, token, key);
      }
      for (const bonusKey of pricing.grantsForKey(key)) grantedKeys.push(bonusKey);
    }

    if (entry.kind === 'partnership') {
      for (const k of applyPartnership(record, entry, session)) grantedKeys.push(k);
      const credit = Number((session.metadata || {}).founder_partnership_credit || 0);
      if (credit > 0 && record.founder) {
        record.founder.partnershipCreditUsed = { amount: credit, sessionId: session.id || null, at: new Date().toISOString() };
      }
    }

    if (entry.kind === 'enterprise') {
      for (const k of applyEnterprise(record, entry, session)) grantedKeys.push(k);
    }

    // One-time products (e.g. a Founder level) can include free .LLab products.
    if (entry.kind === 'product') {
      for (const k of pricing.grantsForKey(key)) grantedKeys.push(k);
    }

    // Founding money in this session: a chosen amount (custom price) is
    // recognized at the fixed level it reaches and gets that level's grants.
    if (entry.kind === 'product' && entry.custom_amount) {
      const paid = Math.round(Number(session.amount_total || 0)) / 100;
      // Level reflects everything this person has put in, so repeat contributions can raise it.
      const levelKey = pricing.founderLevelForAmount(pricing.founderPaidTotal(record.founder) + foundingPaid + paid);
      foundingPaid += paid;
      giftLevelKey = levelKey;
      const field = (session.custom_fields || []).find((c) => c.key === 'direct_to');
      const value = (field && field.dropdown && field.dropdown.value) || (session.metadata || {}).direct_to;
      const node = pricing.designationNodes().find((n) => slug(n) === (value === 'businesses' ? 'enterprises' : value)) || null;
      const nameField = (session.custom_fields || []).find((c) => c.key === 'wall_name');
      if (nameField && nameField.text && nameField.text.value && nameField.text.value.trim()) wallName = nameField.text.value.trim().slice(0, 80);
      contributions.push({ key, amount: paid, node, at: new Date().toISOString(), sessionId: session.id || null });
      if (levelKey) {
        recognitionKeys.push(levelKey);
        for (const k of pricing.grantsForKey(levelKey)) grantedKeys.push(k);
      }
    } else if (pricing.founderRankForKey(key)) {
      foundingPaid += pricing.priceDollars(entry) || 0;
      recognitionKeys.push(key);
    }

    // Impact Products: if this key is flagged with a nonprofit partner,
    // record the 10% (or whatever percent is configured) allocation in the
    // auditable ledger. Assumes one line item per checkout session, which
    // holds for every Payment Link on this site today (same assumption the
    // purchases.push amount below already makes).
    const impactKey = entry.custom_amount ? giftLevelKey || key : key;
    const impacts = pricing.impactsForKey(impactKey);
    for (const impact of impacts) {
      if (!impact.partner_key || session.amount_total == null) continue;
      const impactAmount = Math.round((session.amount_total * (impact.percent || 10)) / 100);
      await store.recordImpactAllocation({
        sessionId: session.id,
        priceKey: impactKey,
        partnerKey: impact.partner_key,
        percent: impact.percent || 10,
        grossAmount: session.amount_total,
        impactAmount,
        currency: session.currency || 'usd',
        split: impacts.length > 1,
      });
    }

    record.purchases.push({
      key,
      priceId,
      sessionId: session.id,
      amount: session.amount_total ?? null,
      currency: session.currency || 'usd',
      purchasedAt: new Date().toISOString(),
    });
  }

  // Founder Recognition: any Founder-tier product in this purchase
  // automatically recognizes the purchaser under that Founder level. The
  // Founder Number is assigned once, the first time, and is permanent —
  // buying a higher Founder tier later upgrades the recognized level (and
  // keeps a history of every tier held) without ever reassigning the
  // number or the original recognition date. This never touches pricing —
  // it only records recognition after payment has already completed.
  let highestNewRank = 0;
  let highestNewKey = null;
  for (const key of recognitionKeys) {
    const rank = pricing.founderRankForKey(key);
    if (rank && rank > highestNewRank) {
      highestNewRank = rank;
      highestNewKey = key;
    }
  }
  if (highestNewKey) {
    if (!record.founder) {
      record.founder = {
        founderNumber: await store.nextFounderNumber(),
        level: highestNewKey,
        levelLabel: pricing.founderLevelLabelForKey(highestNewKey),
        rank: highestNewRank,
        recognizedAt: new Date().toISOString(),
        name: record.name || null,
        levels: [highestNewKey],
      };
    } else {
      if (!record.founder.levels) record.founder.levels = [record.founder.level];
      if (!record.founder.levels.includes(highestNewKey)) record.founder.levels.push(highestNewKey);
      if (highestNewRank > (record.founder.rank || 0)) {
        record.founder.level = highestNewKey;
        record.founder.levelLabel = pricing.founderLevelLabelForKey(highestNewKey);
        record.founder.rank = highestNewRank;
      }
      if (record.name && !record.founder.name) record.founder.name = record.name;
    }
  }
  // The name a giver chose for the Legacy Wall (a person or a company) wins over the card name.
  if (wallName && record.founder) record.founder.name = wallName;

  if (contributions.length) {
    // Anyone who gives is recognized: below a founding level, as an Omnidirectional Benefactor™.
    const given = contributions.reduce((sum, c) => sum + c.amount, 0);
    const prior = record.benefactor || {};
    const already = (record.contributions || []).some((c) => contributions.some((n) => n.sessionId && n.sessionId === c.sessionId));
    record.benefactor = {
      since: prior.since || new Date().toISOString(),
      name: prior.name || record.name || null,
      total: (prior.total || 0) + (already ? 0 : given),
    };

    record.contributions = [...(record.contributions || []).filter((c) => !contributions.some((n) => n.sessionId && n.sessionId === c.sessionId)), ...contributions];
  }
  if (record.founder && foundingPaid > 0) {
    const before = record.founder.paid;
    record.founder.paid = (typeof before === 'number' ? before : pricing.founderPaidTotal({ ...record.founder, levels: (record.founder.levels || []).filter((k) => !recognitionKeys.includes(k)) })) + foundingPaid;
  }

  record.entitlements = uniq([...(record.entitlements || []), ...grantedKeys]);
  await store.saveCustomer(record);
  return { token, record, grantedKeys };
}

/**
 * Stop billing on membership subscriptions a Partnership replaced. Each is
 * set to cancel at the end of its current period: the customer keeps what
 * they already paid for and is never charged again (no refund). The
 * eventual customer.subscription.deleted is ignored by revokeMembership
 * while the Partnership term is live. Anything Stripe rejects stays queued
 * and is retried the next time this session is fulfilled.
 *
 * @param {object} result - return value of fulfillCheckoutSession.
 * @param {object} stripe - a Stripe client.
 */
async function cancelReplacedSubscriptions(result, stripe) {
  const record = result && result.record;
  const pending = (record && record.partnership && record.partnership.pendingSubscriptionCancels) || [];
  if (!pending.length) return { canceled: [], failed: [] };

  const canceled = [];
  const failed = [];
  for (const item of pending) {
    try {
      await stripe.subscriptions.update(item.subscriptionId, {
        cancel_at_period_end: true,
        metadata: { canceled_reason: 'replaced_by_partnership', partnership_key: record.partnership.key },
      });
      canceled.push(item);
    } catch (err) {
      // Already canceled or gone in Stripe: nothing left to stop.
      if (err && (err.code === 'resource_missing' || /canceled subscription/i.test(err.message || ''))) {
        canceled.push(item);
      } else {
        console.error(`Could not cancel replaced subscription ${item.subscriptionId}`, err);
        failed.push(item);
      }
    }
  }

  record.partnership.pendingSubscriptionCancels = failed;
  record.partnership.canceledSubscriptions = uniq([
    ...(record.partnership.canceledSubscriptions || []),
    ...canceled.map((c) => c.subscriptionId),
  ]);
  await store.saveCustomer(record);
  return { canceled, failed };
}

/** Recompute entitlements after a membership is revoked (cancellation). */
async function revokeMembership(token, membershipKey) {
  const record = await store.getCustomerByToken(token);
  if (!record) return null;

  const current = record.memberships[membershipKey];
  // A Partnership term replaced this membership's old subscription; a late
  // cancellation of that subscription must not cut the paid term short.
  if (current && current.source === 'partnership' && !membershipStatus.isExpired(current)) {
    return record;
  }

  if (current) {
    current.status = 'canceled';
  }

  // Drop the membership key itself; keep bonus grants only if another
  // still-active membership also grants them.
  const stillActiveGrants = new Set();
  for (const [key, m] of Object.entries(record.memberships)) {
    if (m.status === 'active') {
      for (const g of pricing.grantsForKey(key)) stillActiveGrants.add(g);
    }
  }

  const bonusKeysFromThis = new Set(pricing.grantsForKey(membershipKey));
  record.entitlements = (record.entitlements || []).filter((key) => {
    if (key === membershipKey) return false;
    if (bonusKeysFromThis.has(key) && !stillActiveGrants.has(key)) return false;
    return true;
  });

  await store.saveCustomer(record);
  return record;
}

async function reactivateMembership(token, membershipKey) {
  const record = await store.getCustomerByToken(token);
  if (!record) return null;
  const current = record.memberships[membershipKey];
  if (current) {
    current.status = 'active';
    // A subscription is active again: it, not a lapsed Partnership term,
    // now governs this membership.
    if (current.source === 'partnership' && membershipStatus.isExpired(current)) {
      current.currentPeriodEnd = null;
      delete current.source;
      delete current.partnershipKey;
    }
  }
  record.entitlements = Array.from(
    new Set([...(record.entitlements || []), membershipKey, ...pricing.grantsForKey(membershipKey)])
  );
  await store.saveCustomer(record);
  return record;
}

module.exports = {
  fulfillCheckoutSession,
  revokeMembership,
  reactivateMembership,
  cancelReplacedSubscriptions,
  _addMonths: addMonths,
};

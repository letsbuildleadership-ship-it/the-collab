// Membership expiry, enforced at read time. Subscription memberships carry
// currentPeriodEnd: null and stay active until Stripe tells us otherwise
// (stripe-webhook.js). Term memberships — granted by an Omnidirectional
// Enterprise™ Partnership — carry a fixed currentPeriodEnd and no
// subscription, so nothing ever fires when they lapse: every place that
// reads entitlements must go through these helpers instead of trusting
// `status === 'active'` alone. After expiry, partners renew at the regular
// membership prices (the normal Payment Links in content/pricing.json).
const pricing = require('./pricing');

function nowMs(now) {
  if (now == null) return Date.now();
  return now instanceof Date ? now.getTime() : Number(now);
}

/** Has this membership's fixed term run out? Subscriptions (no currentPeriodEnd) never expire here. */
function isExpired(m, now) {
  if (!m || !m.currentPeriodEnd) return false;
  const end = Date.parse(m.currentPeriodEnd);
  return Number.isFinite(end) && end <= nowMs(now);
}

/** Is this membership record currently granting access? */
function isMembershipActive(m, now) {
  return !!(m && m.status === 'active' && !isExpired(m, now));
}

/**
 * The customer's memberships as they stand right now: a lapsed term
 * membership reads as status 'expired' (with renewal info) rather than
 * 'active'. Never mutates the stored record.
 */
function effectiveMemberships(record, now) {
  const out = {};
  for (const [key, m] of Object.entries((record && record.memberships) || {})) {
    if (m && m.status === 'active' && isExpired(m, now)) {
      out[key] = { ...m, status: 'expired', renewal: renewalFor(key) };
    } else {
      out[key] = m;
    }
  }
  return out;
}

/** Regular-price plans a lapsed partner renews a membership at. */
function renewalFor(key) {
  const entry = pricing.entryForKey(key);
  if (!entry || entry.kind !== 'membership') return null;
  return (entry.plans || []).map((p) => ({ interval: p.interval, price_display: p.price_display, payment_link: p.payment_link }));
}

function activeMembershipKeys(record, now) {
  return Object.entries((record && record.memberships) || {})
    .filter(([, m]) => isMembershipActive(m, now))
    .map(([key]) => key);
}

/**
 * The customer's entitlement keys as they stand right now: membership keys
 * (and bonus grants that came only from a membership) drop out once that
 * membership has lapsed. One-time purchases are never affected.
 */
/**
 * Designated eligible releases a Partnership keeps: products marked
 * partnership_release whose released_at falls inside the term, for tiers
 * with includes_eligible_releases. Computed at read time so a product added
 * to the registry later reaches qualifying partners without a migration.
 */
function partnershipReleaseKeys(record) {
  const p = record && record.partnership;
  if (!p || !p.purchasedAt || !p.expiresAt) return [];
  const tier = pricing.entryForKey(p.key);
  if (!tier || !tier.includes_eligible_releases) return [];
  // A tier can cap its release window below its membership term (a lifetime
  // tier keeps new releases for releases_months only).
  let end = p.expiresAt;
  if (tier.releases_months) {
    const cap = new Date(p.purchasedAt);
    cap.setUTCMonth(cap.getUTCMonth() + tier.releases_months);
    if (cap.toISOString() < end) end = cap.toISOString();
  }
  return pricing.eligibleReleaseKeys(p.purchasedAt, end);
}

function effectiveEntitlements(record, now) {
  const eo = record && record.enterpriseOf;
  const enterpriseKeys = eo && eo.expiresAt > (now ? new Date(now) : new Date()).toISOString() ? eo.keys || [] : [];
  const stored = [...((record && record.entitlements) || []), ...partnershipReleaseKeys(record), ...((record && record.seatGrantedKeys) || []), ...enterpriseKeys];
  const memberships = (record && record.memberships) || {};
  const active = new Set(activeMembershipKeys(record, now));

  const expiredKeys = new Set(
    Object.entries(memberships)
      .filter(([key, m]) => m && m.status === 'active' && !active.has(key))
      .map(([key]) => key)
  );
  if (!expiredKeys.size) return Array.from(new Set(stored));

  // A bonus key stays if a still-active membership grants it, or if it was
  // granted outright (e.g. by a Partnership purchase, recorded in
  // record.partnership.grantedKeys).
  const keep = new Set();
  for (const key of active) for (const g of pricing.grantsForKey(key)) keep.add(g);
  for (const g of (record.partnership && record.partnership.grantedKeys) || []) keep.add(g);
  for (const g of record.seatGrantedKeys || []) keep.add(g);

  const bonusFromExpired = new Set();
  for (const key of expiredKeys) for (const g of pricing.grantsForKey(key)) bonusFromExpired.add(g);

  return Array.from(new Set(stored)).filter((key) => {
    if (expiredKeys.has(key)) return false;
    if (bonusFromExpired.has(key) && !keep.has(key)) return false;
    return true;
  });
}

const RENEWAL_NOTICE_DAYS = 30;

/**
 * End-of-term offer for a Partnership holder. A Partnership is a one-time
 * purchase; when its membership term is within RENEWAL_NOTICE_DAYS of
 * ending (or has ended), the customer is offered every membership we sell
 * at its regular market price — the same Payment Links everyone else uses.
 * Memberships they already pay for by subscription are left out.
 *
 * @returns {{ status: 'active'|'ending-soon'|'ended', expiresAt: string, daysLeft: number,
 *   options: Array<{ key, name, description, plans }> } | null}
 */
function partnershipRenewal(record, now) {
  const p = record && record.partnership;
  if (!p || !p.expiresAt) return null;
  const end = Date.parse(p.expiresAt);
  if (!Number.isFinite(end)) return null;

  const msLeft = end - nowMs(now);
  const daysLeft = Math.max(0, Math.ceil(msLeft / 86400000));
  let status = 'active';
  if (msLeft <= 0) status = 'ended';
  else if (daysLeft <= RENEWAL_NOTICE_DAYS) status = 'ending-soon';

  const memberships = record.memberships || {};
  const options =
    status === 'active'
      ? []
      : pricing.membershipKeys()
          .filter((key) => {
            const m = memberships[key];
            return !(m && m.subscriptionId && isMembershipActive(m, now));
          })
          .map((key) => {
            const entry = pricing.entryForKey(key);
            return { key, name: entry.name, description: entry.description, plans: renewalFor(key) };
          });

  return { status, expiresAt: p.expiresAt, daysLeft, options };
}

/** Does an active (non-expired) membership unlock the full one-time catalog? */
function hasFullCatalog(record, now) {
  return activeMembershipKeys(record, now).some((key) => pricing.unlocksCatalog(key));
}

/**
 * One-time products an active membership opens for this customer: the Four
 * Phases products (Leadership Infrastructure™ Phases I–IV). The Creator line
 * and Blueprint™ issues are bought separately or chosen as TRIARCH™ tier
 * rewards (lib/membership-rewards.js); The Co.LLab Founders Organization™ materials come
 * only with a Founders purchase.
 */
function catalogUnlockKeys(record, now) {
  if (!hasFullCatalog(record, now)) return [];
  return pricing.fourPhasesKeys();
}

module.exports = {
  catalogUnlockKeys,
  partnershipReleaseKeys,
  isExpired,
  isMembershipActive,
  effectiveMemberships,
  effectiveEntitlements,
  activeMembershipKeys,
  hasFullCatalog,
  renewalFor,
  partnershipRenewal,
  RENEWAL_NOTICE_DAYS,
};

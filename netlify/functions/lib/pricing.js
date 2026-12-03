// Loads the canonical product/pricing registry (content/pricing.json) and
// builds lookup maps used by the webhook and delivery functions. The JSON
// file is the single source of truth an admin edits via /admin (Decap CMS);
// this module just indexes it for fast lookups at request time.
const registry = require('../../../content/pricing.json');

const CATALOG_KEY = 'llab-catalog';

function buildIndex() {
  const byKey = new Map();
  const byPriceId = new Map();

  for (const p of registry.products || []) {
    byKey.set(p.key, { ...p, kind: 'product' });
    if (p.stripe_price_id) byPriceId.set(p.stripe_price_id, p.key);
  }

  for (const m of registry.memberships || []) {
    byKey.set(m.key, { ...m, kind: 'membership' });
    for (const plan of m.plans || []) {
      if (plan.stripe_price_id) byPriceId.set(plan.stripe_price_id, m.key);
    }
  }

  // Give any amount (custom amount, sold through give.js rather than a Payment Link).
  for (const g of registry.giving || []) {
    byKey.set(g.key, { ...g, kind: 'product' });
  }

  for (const b of registry.bonus_products || []) {
    byKey.set(b.key, { ...b, kind: 'bonus' });
  }

  // The .LLab Blueprint™ magazine series: indexed so our webhook/download system
  // can grant self-serve access, but deliberately left out of
  // allCatalogProductKeys() below — it's a separate product line, not part
  // of the .LLab IV Phases catalog Membership unlocks or upsells.
  for (const p of registry.blueprint_series || []) {
    byKey.set(p.key, { ...p, kind: 'blueprint' });
    if (p.stripe_price_id) byPriceId.set(p.stripe_price_id, p.key);
  }

  // Partnership IP (one per phase): granted by Partnership tiers, and sold
  // on its own once it has a Stripe price. Not opened by Membership.
  for (const p of registry.partner_ip || []) {
    byKey.set(p.key, { ...p, kind: 'partner-ip' });
    if (p.stripe_price_id) byPriceId.set(p.stripe_price_id, p.key);
  }

  // Omnidirectional Enterprise™ Partnerships: one-time purchases, fully
  // separate from The Co.LLab Founders Organization™ (no founder_rank, no impact,
  // founder_discount_exempt). Left out of paymentLinkMap() so the Founder
  // checkout rewrite never touches these links.
  for (const p of registry.partnerships || []) {
    byKey.set(p.key, { ...p, kind: 'partnership' });
    if (p.stripe_price_id) byPriceId.set(p.stripe_price_id, p.key);
  }

  // The Co.LLab™ Enterprise tiers (A–D), templated on Partnership.
  for (const t of registry.enterprise_tiers || []) {
    byKey.set(t.key, { ...t, kind: 'enterprise' });
    if (t.stripe_price_id) byPriceId.set(t.stripe_price_id, t.key);
  }

  return { byKey, byPriceId };
}

const ELI_LINE = 'The .LLab Enterprise Leadership Infrastructure™';
const PHASE_ORDER = ['foundations', 'infrastructure-planning', 'operating-systems', 'preservation'];
/** Every Enterprise tier integrates all four of The IV Phases™: it grants every .LLab Enterprise Leadership Infrastructure™ tool. */
function enterpriseGrantKeysFor(key) {
  if (!(registry.enterprise_tiers || []).some((x) => x.key === key)) return [];
  return (registry.products || []).filter((p) => p.line === ELI_LINE && PHASE_ORDER.includes(p.phase_key)).map((p) => p.key);
}
function enterpriseTiers() {
  return registry.enterprise_tiers || [];
}

let cached = null;
/** Tests only: rebuild the lookup index after changing the registry. */
function _resetIndex() {
  cached = null;
}

function index() {
  if (!cached) cached = buildIndex();
  return cached;
}

/** Resolve a Stripe price ID to our internal product/membership key. */
function keyForPriceId(priceId) {
  return index().byPriceId.get(priceId) || null;
}

/** Look up the full registry entry for an internal key. */
function entryForKey(key) {
  return index().byKey.get(key) || null;
}

/** Founders Organization payments take card or ACH, the same list as the Partnership Payment Links. */
const FOUNDERS_PAYMENT_METHODS = ['card', 'us_bank_account'];
function isFoundersKey(key) {
  if (key === 'founder-give') return true;
  const entry = entryForKey(key);
  return Boolean(entry && entry.phase_key === 'founders');
}

/** The Co.LLab™ Enterprise tiers pay like Partnerships too: card or ACH. */
const ENTERPRISE_PAYMENT_METHODS = FOUNDERS_PAYMENT_METHODS;
function isEnterpriseKey(key) {
  return (registry.enterprise_tiers || []).some((t) => t.key === key);
}

/** Keys whose checkouts are set to card + ACH, the same list as the Partnership Payment Links. */
function paysLikePartnership(key) {
  return isFoundersKey(key) || isEnterpriseKey(key);
}

/** Bonus product keys automatically granted alongside a membership purchase. */
function grantsForKey(key) {
  const entry = entryForKey(key);
  const level = entry ? null : givingLevelByKey(key);
  return expandGrants((entry ? entry.grants : level && level.grants) || []);
}

/** Grant lists may name whole groups: @four-phases, @creator (the creator line), @blueprint (every issue). */
function expandGrants(list) {
  const out = [];
  for (const k of list) {
    if (k === '@four-phases') out.push(...fourPhasesKeys());
    else if (k === '@creator') out.push(...(registry.products || []).filter((p) => p.line === 'creator').map((p) => p.key));
    else if (k === '@blueprint') out.push(...(registry.blueprint_series || []).map((p) => p.key));
    else out.push(k);
  }
  return [...new Set(out)];
}

/** Does this membership key unlock the full one-time .LLab product catalog? */
function unlocksCatalog(key) {
  const entry = entryForKey(key);
  return !!(entry && entry.unlocks_catalog);
}

/** All one-time product keys (the IV Phases + Founders ladder). */
function allCatalogProductKeys() {
  return (registry.products || []).map((p) => p.key);
}

const FOUR_PHASES = [
  'Phase I · Foundations',
  'Phase II · Infrastructure Planning & Management',
  'Phase III · Internal Operating Systems',
  'Phase IV · Preservation',
];

/**
 * The Four Phases products: the Leadership Infrastructure™ products in
 * Phases I–IV (not the Creator line, not the Founders tiers). This is what
 * The .LLab Membership™ opens while it's active.
 */
function fourPhasesKeys() {
  return (registry.products || []).filter((p) => (FOUR_PHASES.includes(p.phase) && p.line !== 'creator') || p.line === BUILD_LINE).map((p) => p.key);
}

/**
 * The .LLab Creator Business Build™ is sold in parts (one or more sections of
 * the collection each, `build_sections`; '*' = the complete collection) and
 * every part is included with The .LLab Membership™ like the other IV Phases™ IP.
 */
const BUILD_LINE = 'creator-build';
function buildParts() {
  return (registry.products || []).filter((p) => p.line === BUILD_LINE);
}

/** "$1,000" -> 1000; null when there's no dollar price. */
function priceDollars(entry) {
  const m = entry && typeof entry.price_display === 'string' && entry.price_display.replace(/,/g, '').match(/\$(\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : null;
}

/**
 * Products a member can choose as a TRIARCH™ tier reward: every one-time
 * product we sell (catalog + Blueprint™ issues) except the Four Phases
 * products (already in Membership) and the Founders tiers.
 */
function supplementalKeys() {
  const four = new Set(fourPhasesKeys());
  const founders = new Set(founderTierKeys());
  return [...(registry.products || []), ...(registry.blueprint_series || [])]
    .map((p) => p.key)
    .filter((k) => !four.has(k) && !founders.has(k) && priceDollars(entryForKey(k)) != null);
}

/**
 * Resolve any purchasable catalog key (one-time product, blueprint issue, or
 * membership) to a Stripe price id + Checkout mode. Bonus products aren't
 * sold directly (they're granted automatically alongside a membership or
 * Library Card), so they resolve to null here. Used by the owner-only
 * test-checkout endpoint (admin-test-checkout.js) to build a real Checkout
 * Session for any catalog item without hardcoding price ids twice.
 */
function resolvePurchasable(key, interval) {
  const entry = entryForKey(key);
  if (!entry) return null;

  if (entry.kind === 'membership') {
    const plans = entry.plans || [];
    const plan = plans.find((p) => p.interval === interval) || plans[0];
    if (!plan || !plan.stripe_price_id) return null;
    return { priceId: plan.stripe_price_id, mode: 'subscription', interval: plan.interval, name: entry.name };
  }

  if (entry.kind === 'product' || entry.kind === 'blueprint' || entry.kind === 'partnership') {
    if (!entry.stripe_price_id) return null;
    return { priceId: entry.stripe_price_id, mode: 'payment', interval: null, name: entry.name };
  }

  return null; // bonus products: granted automatically, not directly purchasable
}

/** All Partnership tier keys, in registry order (lowest tier first). */
function partnershipKeys() {
  return (registry.partnerships || []).map((p) => p.key);
}

/**
 * Every key a Partnership purchase grants permanently: all one-time
 * products except the Founders tiers, every Blueprint™ issue, and every
 * bonus product. Memberships are granted separately, on a fixed term.
 */
function partnershipGrantKeys() {
  // A product with a future released_at isn't out yet: it reaches qualifying
  // partners only through eligibleReleaseKeys once it's released.
  const released = (p) => !p.released_at || !(Date.parse(p.released_at) > Date.now());
  return [
    ...(registry.products || []).filter((p) => !p.founder_rank && released(p)).map((p) => p.key),
    ...(registry.blueprint_series || []).filter(released).map((p) => p.key),
    ...(registry.bonus_products || []).map((p) => p.key),
    ...(registry.partner_ip || []).map((p) => p.key),
  ];
}

/**
 * Keys a specific Partnership tier grants permanently. 'designated' tiers
 * list theirs in `grants`; 'complete' tiers get the full set
 * (partnershipGrantKeys). Founders tiers are never included either way.
 */
function partnershipGrantKeysFor(key) {
  const entry = entryForKey(key);
  if (!entry || entry.kind !== 'partnership') return [];
  if (entry.grant_scope === 'complete') return partnershipGrantKeys();
  const allowed = new Set(partnershipGrantKeys());
  return (entry.grants || []).filter((k) => allowed.has(k));
}

/** Tier rank (1 = Partner … 4 = Omnidirectional); 0 if not a Partnership. */
function partnershipRank(key) {
  const entry = entryForKey(key);
  return (entry && entry.kind === 'partnership' && entry.rank) || 0;
}

/**
 * Designated eligible releases: products or Blueprint™ issues marked
 * "partnership_release": true whose "released_at" falls inside [startIso, endIso).
 */
function eligibleReleaseKeys(startIso, endIso) {
  const start = Date.parse(startIso);
  const end = Date.parse(endIso);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return [];
  return [...(registry.products || []), ...(registry.blueprint_series || [])]
    .filter((p) => p.partnership_release && !p.founder_rank)
    .filter((p) => {
      const at = Date.parse(p.released_at);
      return Number.isFinite(at) && at >= start && at < end;
    })
    .map((p) => p.key);
}

/** Every membership key (membership, library-card, journal). */
function membershipKeys() {
  return (registry.memberships || []).map((m) => m.key);
}

/** All registered Impact nonprofit partners. */
function impactPartners() {
  return registry.impact_partners || [];
}

/** Look up one Impact partner by key. */
function impactPartnerForKey(partnerKey) {
  return impactPartners().find((p) => p.key === partnerKey) || null;
}

/** { partner_key, percent } if this product/membership key is a designated Impact Product, else null. */
function impactForKey(key) {
  return impactsForKey(key)[0] || null;
}

/** Every charity allocation for a key (a product, a Partnership or a giving level): [{ partner_key, percent }]. */
function impactsForKey(key) {
  const entry = entryForKey(key);
  const level = entry ? null : givingLevelByKey(key);
  const raw = (entry ? entry.impact : level && level.impact) || null;
  return raw ? (Array.isArray(raw) ? raw : [raw]) : [];
}

/** Numeric Founder tier rank (higher = higher tier) if this key is a Founder-level product, else null. */
function founderRankForKey(key) {
  const entry = entryForKey(key);
  if (entry && entry.founder_rank) return entry.founder_rank;
  const level = entry ? null : givingLevelByKey(key);
  return (level && level.rank) || null;
}

/** Giving levels, lowest first: { key, label, min, rank, grants, circle }. Product-backed levels read the product. */
function givingLevels() {
  return (registry.giving_levels || [])
    .map((l) => {
      const p = (registry.products || []).find((x) => x.key === l.key);
      return {
        key: l.key,
        label: l.label || (p && (p.founder_level_label || p.name)) || l.key,
        min: l.min,
        rank: l.rank || (p && p.founder_rank) || 0,
        grants: l.grants || (p && p.grants) || [],
        impact: l.impact || (p && p.impact) || null,
        phase: l.phase || null,
        range: !!l.range,
      };
    })
    .sort((a, b) => a.min - b.min);
}

function givingLevelByKey(key) {
  return givingLevels().find((l) => l.key === key) || null;
}

/** Every recognized level, lowest rank first (for the Legacy Wall). */
function recognitionLevels() {
  return givingLevels().slice().sort((a, b) => a.rank - b.rank);
}

/** Short display label for a Founder tier ("Founder", "Legacy Founder"), falling back to the product name. */
function founderLevelLabelForKey(key) {
  const entry = entryForKey(key);
  if (!entry) {
    const level = givingLevelByKey(key);
    return level ? level.label : key;
  }
  return entry.founder_level_label || entry.name;
}

/** All catalog keys that are Founder-tier products, ordered by rank ascending. */
function founderTierKeys() {
  return (registry.products || [])
    .filter((p) => p.founder_rank)
    .sort((a, b) => a.founder_rank - b.founder_rank)
    .map((p) => p.key);
}

/** Is this key exempt from the automatic Founder 20% discount (e.g. the Founder tiers themselves)? */
function isFounderDiscountExempt(key) {
  const entry = entryForKey(key);
  return !!(entry && entry.founder_discount_exempt);
}

/**
 * Public map of every live Stripe Payment Link on the site to its catalog
 * key (+ interval, for subscriptions) — lets client-side code recognize a
 * "Buy" link it's looking at without hardcoding URLs. Nothing sensitive:
 * payment_link URLs are already public on every page.
 */
function paymentLinkMap() {
  const map = {};
  for (const p of registry.products || []) {
    if (p.payment_link) map[p.payment_link] = { key: p.key, interval: null };
  }
  for (const p of registry.blueprint_series || []) {
    if (p.payment_link) map[p.payment_link] = { key: p.key, interval: null };
  }
  for (const m of registry.memberships || []) {
    for (const plan of m.plans || []) {
      if (plan.payment_link) map[plan.payment_link] = { key: m.key, interval: plan.interval };
    }
  }
  // Partnerships too, so a signed-in Founder gets their Partnership discount.
  for (const p of registry.partnerships || []) {
    if (p.payment_link) map[p.payment_link] = { key: p.key, interval: null };
  }
  return map;
}

/**
 * Founder Partnership credit, in dollars: everything this customer paid for
 * founding levels, credited once toward a Partnership (0 if none or used).
 */
function founderPartnershipCredit(record) {
  if (!record || !record.founder || record.founder.partnershipCreditUsed) return 0;
  return founderPaidTotal(record.founder);
}

/** Dollars a Founder has paid for founding (recorded, or derived from the fixed levels held). */
function founderPaidTotal(founder) {
  if (!founder) return 0;
  if (typeof founder.paid === 'number') return founder.paid;
  const levels = founder.levels || [founder.level];
  return [...new Set(levels)].reduce((sum, k) => sum + (founderRankForKey(k) ? priceDollars(entryForKey(k)) || 0 : 0), 0);
}

/** Omnidirectional Enterprise™ areas a Founder can direct a chosen amount to. */
function designationNodes() {
  return registry.designation_nodes || [];
}

/** The giving level a running total reaches (highest level whose minimum it meets). */
function founderLevelForAmount(dollars) {
  const reached = givingLevels().filter((l) => dollars >= l.min);
  return reached.length ? reached[reached.length - 1].key : null;
}

module.exports = {
  registry,
  CATALOG_KEY,
  keyForPriceId,
  entryForKey,
  grantsForKey,
  unlocksCatalog,
  allCatalogProductKeys,
  FOUR_PHASES,
  fourPhasesKeys,
  BUILD_LINE,
  buildParts,
  priceDollars,
  supplementalKeys,
  impactPartners,
  impactPartnerForKey,
  impactForKey,
  impactsForKey,
  expandGrants,
  resolvePurchasable,
  founderRankForKey,
  founderLevelLabelForKey,
  founderTierKeys,
  isFounderDiscountExempt,
  paymentLinkMap,
  founderPartnershipCredit,
  founderPaidTotal,
  _resetIndex,
  founderLevelForAmount,
  givingLevels,
  givingLevelByKey,
  recognitionLevels,
  designationNodes,
  isFoundersKey,
  isEnterpriseKey,
  paysLikePartnership,
  ENTERPRISE_PAYMENT_METHODS,
  FOUNDERS_PAYMENT_METHODS,
  partnershipKeys,
  partnershipGrantKeys,
  partnershipGrantKeysFor,
  partnershipRank,
  eligibleReleaseKeys,
  membershipKeys,
  enterpriseGrantKeysFor,
  enterpriseTiers,
  ELI_LINE,
};

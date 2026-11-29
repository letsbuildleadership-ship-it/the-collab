// Stripe webhook: the source of truth for fulfillment. Configured in the
// live Stripe account to receive checkout.session.completed,
// checkout.session.async_payment_succeeded/failed (ACH payments),
// customer.subscription.updated/deleted, and invoice.payment_failed for
// every .LLab product, Membership, Library Card, Journal, and Founders
// tier. Runs independently of the pre-existing Blueprint (Google Apps
// Script) webhook on the same Stripe account — both fire on the same
// events without interfering with each other.
const { getStripe } = require('./lib/stripe-client');
const { fulfillCheckoutSession, revokeMembership, reactivateMembership, cancelReplacedSubscriptions } = require('./lib/fulfill');

// 'no_payment_required' is a fully discounted ($0) checkout — still a completed purchase.
const COMPLETED = new Set(['paid', 'no_payment_required']);
const store = require('./lib/store');
const { sendPurchaseConfirmation } = require('./lib/purchase-email');
const { sendEnterpriseWelcome } = require('./lib/enterprise-welcome');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  const signature = event.headers['stripe-signature'] || event.headers['Stripe-Signature'];
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error('STRIPE_WEBHOOK_SECRET is not configured');
    return { statusCode: 500, body: 'Webhook not configured' };
  }

  const rawBody = event.isBase64Encoded ? Buffer.from(event.body, 'base64') : event.body;

  let stripeEvent;
  try {
    const stripe = getStripe();
    stripeEvent = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error('Webhook signature verification failed', err.message);
    return { statusCode: 400, body: `Webhook Error: ${err.message}` };
  }

  try {
    switch (stripeEvent.type) {
      // ACH (bank) payments complete as 'unpaid' and are fulfilled when the
      // money clears: checkout.session.async_payment_succeeded.
      case 'checkout.session.async_payment_failed':
        console.warn('Bank payment failed for checkout session', stripeEvent.data.object.id);
        break;

      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded': {
        const session = stripeEvent.data.object;
        if (!COMPLETED.has(session.payment_status) && session.mode !== 'subscription') break;
        const stripe = getStripe();
        const lineItems = await stripe.checkout.sessions.listLineItems(session.id, { limit: 100 });
        const priceIds = lineItems.data.map((li) => li.price && li.price.id).filter(Boolean);
        const result = await fulfillCheckoutSession(session, priceIds);
        await cancelReplacedSubscriptions(result, stripe);
        // Confirmation email is sent only here (not in verify-session), once per session.
        await sendPurchaseConfirmation(result, session);
        await sendEnterpriseWelcome(result, session);
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = stripeEvent.data.object;
        const link = await store.getSubscriptionLink(subscription.id);
        if (link) await revokeMembership(link.token, link.membershipKey);
        break;
      }

      case 'customer.subscription.updated': {
        const subscription = stripeEvent.data.object;
        const link = await store.getSubscriptionLink(subscription.id);
        if (link) {
          if (subscription.status === 'active' || subscription.status === 'trialing') {
            await reactivateMembership(link.token, link.membershipKey);
          } else if (subscription.status === 'canceled' || subscription.status === 'unpaid') {
            await revokeMembership(link.token, link.membershipKey);
          }
        }
        break;
      }

      case 'invoice.payment_failed': {
        // Grace period: we don't revoke on the first failed payment — Stripe
        // will retry and, if it ultimately gives up, emits
        // customer.subscription.deleted (handled above), which does revoke.
        break;
      }

      default:
        break;
    }
  } catch (err) {
    console.error(`Error handling ${stripeEvent.type}`, err);
    // Return 200 anyway for errors we can't recover from by retrying, to
    // avoid Stripe hammering the endpoint with the same bad event forever.
    // Genuine transient errors (Blobs hiccup, etc.) are rare enough that
    // logging + manual admin follow-up is an acceptable tradeoff here.
    return { statusCode: 200, body: JSON.stringify({ received: true, error: err.message }) };
  }

  return { statusCode: 200, body: JSON.stringify({ received: true }) };
};

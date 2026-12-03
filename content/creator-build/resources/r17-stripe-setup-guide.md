**Phase III · Internal Operating Systems · Used in: Step U · Establish payment processing.** Set up Stripe in test mode, prove everything works, then repeat in live mode. Stripe documentation: https://docs.stripe.com

> Never paste secret keys into chats, documents or GitHub. Keys go only into Netlify environment variables.

## 1 · Account

1. Register at https://dashboard.stripe.com/register with the business email.
2. Turn on two-step authentication (profile → Security).
3. Activate payments: business type, legal name, EIN, address, website, product description, representative details, payout bank account. Stripe reviews this; approval is not guaranteed.
4. Settings → Business → Public details: statement descriptor (recognizable, matches your brand), support email, website, links to Terms and Privacy Policy.
5. Settings → Team: add others only with the lowest role they need.

## 2 · Products and prices (test mode first)

For each catalog row:

1. Product catalog → Add product → name, description, image.
2. Price: one-time or recurring (interval). Currency.
3. Metadata: `product_id` = your catalog ID.
4. Save; copy the price ID into the catalog.

## 3 · Payment Links

1. On the price → Create payment link.
2. Options: collect email (always); collect address only if needed; allow promotion codes if you use them.
3. After payment → Don't show confirmation page → redirect to `https://yourdomain/pages/thank-you.html?product=ID`.
4. Copy the link into the catalog and the link register.

## 4 · Webhook (for automated delivery or membership)

1. Developers → Webhooks → Add endpoint: `https://yourdomain/.netlify/functions/stripe-webhook`.
2. Events: `checkout.session.completed`; for memberships also `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`.
3. Copy the signing secret into Netlify as `STRIPE_WEBHOOK_SECRET`; the secret key as `STRIPE_SECRET_KEY`.
4. Your function must verify the signature on every request and ignore events it has already processed.

## 5 · Customer emails and portal

- Settings → Customer emails: successful payments and refunds on.
- Settings → Billing → Customer portal (subscriptions): allow cancellation, payment method updates; set the return URL to your account page.

## 6 · Test

| Card | Result |
|---|---|
| 4242 4242 4242 4242 | Succeeds |
| 4000 0000 0000 0002 | Declined |
| 4000 0025 0000 3155 | Requires authentication |

Use any future expiry date and any CVC. Confirm: redirect, receipt, record, delivery, webhook 200 (Developers → Webhooks → endpoint → attempts).

## 7 · Go live

1. Switch to live mode. Recreate products, prices, Payment Links and the webhook (test objects do not carry over).
2. Set live keys in Netlify; redeploy.
3. Replace links on the site.
4. Buy the lowest-priced product with your own card; confirm everything; refund it.

## 8 · Ongoing

- Monthly: balance report reconciled to bank deposits; fees recorded.
- Price changes: create a new price, update the link and catalog, archive the old price (do not delete).
- Disputes: respond in the dashboard with evidence before the deadline.

## Link register

| Product ID | Live price ID | Live Payment Link | Thank-you URL | Last tested |
|---|---|---|---|---|
| ____ | ____ | ____ | ____ | ____ |

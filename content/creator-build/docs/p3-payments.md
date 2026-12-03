## Take payments securely

A payment processor handles card data so it never touches your website or files. Stripe is used for The Co.LLab™: every product has a Stripe product and price, and each Buy button opens a Stripe Payment Link (a hosted checkout page). A webhook tells the website when a payment succeeds, which triggers fulfillment.

### Step U · Establish payment processing

1. **Objective:** Create the Stripe account, products, prices and checkout links, and connect payouts to the business bank, tested end to end in test mode before going live.
2. **Required information:** Legal name, EIN, business address, website address, product descriptions and prices (Step R), the bank account for payouts (Step E), the statement descriptor (what appears on customers' card statements), your support email and refund policy.
3. **Required documents:** Product Catalog; [Resource 17](res:r17-stripe-setup-guide); the representative's identity details (entered only in Stripe's secure form).
4. **Recommended platform:** Stripe (used in The Co.LLab™ build). Alternatives: Square, PayPal; or a merchant of record such as Lemon Squeezy or Paddle that also handles sales tax (see [Commerce & Payments](doc:t-payments)).
5. **Direct application link:** https://dashboard.stripe.com/register · Pricing: https://stripe.com/pricing · Payment Links: https://docs.stripe.com/payment-links
6. **Step-by-step instructions:**
   1. Register with the business email and turn on two-step authentication.
   2. Activate the account: business type, legal name, EIN, address, website, industry, product description, representative details, and the payout bank account. Stripe reviews this; approval is not guaranteed.
   3. Settings → Public details: support email, phone (optional), statement descriptor, and links to your website, Terms and Privacy Policy.
   4. Switch to **Test mode**. Create each product (Product catalog → Add product) with its name, description, image, and price (one-time or recurring). Put your catalog ID in the product's metadata (key `product_id`).
   5. For each price, create a Payment Link. Set: collect customer email; after payment, redirect to your thank-you page (for example `https://yourbusiness.com/pages/thank-you.html?product=ID`); optionally allow promotion codes; collect address only if you need it.
   6. Paste each test Payment Link into the matching Buy button on the website (on a branch or deploy preview, not live).
   7. Buy each product with Stripe's test card `4242 4242 4242 4242`, any future expiry, any CVC. Confirm the redirect, the test receipt email and the payment in the dashboard.
   8. Set up the webhook if you deliver automatically (Step V): Developers → Webhooks → add endpoint `https://yourbusiness.com/.netlify/functions/stripe-webhook`, event `checkout.session.completed` (plus `customer.subscription.updated` and `customer.subscription.deleted` for memberships). Store the signing secret and secret key in Netlify environment variables, never in GitHub.
   9. Turn on email receipts (Settings → Customer emails) and set the refund policy text.
   10. When every test passes, repeat steps 4–8 in **Live mode** (test-mode objects do not carry over), replace the links on the site, and make one real low-value purchase and refund it.
   11. Turn on Stripe Tax or another sales tax method if your tax professional says you must collect it.
7. **Configuration requirements:** Two-step authentication; restricted access for anyone else (Settings → Team, least privilege); webhook signature verified in code; secret keys only in Netlify environment variables; statement descriptor recognizable.
8. **Connections to other systems:** Payouts to the bank (Step E); webhook to Netlify functions (Steps V–W); receipts to customers; records to bookkeeping (Step F).
9. **Verification procedure:** In live mode, one real purchase completes, the customer receives the receipt and the product, the payment appears in Stripe, the webhook shows a 200 response, and the payout later matches a bank deposit.
10. **Completion deliverable:** Live products, prices and Payment Links; a link register (product ID → Stripe price ID → Payment Link) in `05 Products & Services / Stripe links`.

**Next:** [Step V · Configure fulfillment](doc:p3-customer-operations).

## One-time vs recurring

| | One-time price | Recurring price |
|---|---|---|
| Stripe object | Price with type "one time" | Price with an interval (month, year) |
| Customer is charged | Once | Each interval until cancelled |
| Use for | Products, fixed-price services, fixed-term or lifetime access | Subscriptions |
| Cancellation | Not applicable; refunds per policy | Customer portal or your account page |

Fixed-term memberships can be sold as a one-time price, with the end date recorded by your website when the payment arrives.

## Customer records

Stripe keeps a customer record for each buyer (email, payments, subscriptions). Your website may keep its own record (what they own, membership status). Keep the Stripe customer ID in your record so the two can be matched. Collect only the data you need, and describe it in your Privacy Policy.

## Reconciliation

Monthly: download the Stripe balance report; check that sales − refunds − fees = payouts; match each payout to a bank deposit; record fees as an expense in the Ledger.

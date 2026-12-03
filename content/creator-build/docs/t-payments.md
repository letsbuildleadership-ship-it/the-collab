## Commerce & payments

Use a secure third-party payment processor so card data never touches your website or files.

### Stripe — Used in The Co.LLab™ build

- **What it does:** Accepts card and other payments; holds products and prices; hosts checkout (Payment Links and Checkout); manages subscriptions and the customer portal; sends receipts; notifies your website by webhook; pays out to your bank.
- **Why useful:** No-code Payment Links for simple stores; full API and webhooks when you automate delivery and membership.
- **Who needs it:** Any business selling online.
- **Setup requirements:** Business details, EIN, bank account, website with policies; account review by Stripe (approval not guaranteed).
- **Pricing:** https://stripe.com/pricing
- **Alternatives:** below.
- **Official website:** https://stripe.com · Docs: https://docs.stripe.com · Guide: [Resource 17](res:r17-stripe-setup-guide)

## Stripe concepts

| Concept | Meaning |
|---|---|
| Product | What you sell (name, description, image, metadata) |
| Price | How much and how often (one-time or recurring) |
| Payment Link | A shareable hosted checkout page for a price |
| Checkout Session | One customer's checkout; created by a Payment Link or by your code |
| Customer | The buyer's record: email, payments, subscriptions |
| Webhook | Stripe's message to your website when something happens (payment completed, subscription cancelled) |
| Customer portal | A Stripe-hosted page where customers manage subscriptions and payment methods |
| Payout | Transfer of your balance to the bank |

## Alternatives

| Platform | Best for | Notes | Official site |
|---|---|---|---|
| Square | In-person plus online sales | Card readers, POS | https://squareup.com |
| PayPal | Customers who prefer PayPal | Can sit alongside Stripe | https://www.paypal.com/business |
| Lemon Squeezy | Digital products and software | Merchant of record: handles sales tax and VAT for you | https://www.lemonsqueezy.com |
| Paddle | Software and digital subscriptions | Merchant of record | https://www.paddle.com |
| Gumroad / Payhip | Simple digital product delivery | Hosted storefront and file delivery | https://gumroad.com · https://payhip.com |
| Shopify | Physical product stores | Full commerce platform | https://www.shopify.com |

A **merchant of record** sells on your behalf and takes on sales tax collection and remittance, for a higher fee. Worth considering if you sell digital products internationally; ask your tax professional.

## Fulfillment, transactions and customer records

- Fulfillment: [Customer Operations](doc:p3-customer-operations).
- Transactions: reconcile monthly ([Banking & Finance](doc:p2-banking-finance)).
- Customer records: keep the processor's customer ID alongside your own record; describe what you store in your Privacy Policy.

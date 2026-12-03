> **Fastest way to a working site:** [The Afternoon Website Setup](doc:w-afternoon) uses the Website Starter Kit to get you live, selling and delivering in about three hours. This guide explains each part in depth.

## Model A: Products & Services, no membership

A business that sells products and services directly. Customers buy without creating an account, and nothing requires membership. This model is complete on its own.

## What Model A includes

| Part | What it is | Built at |
|---|---|---|
| Homepage | Promise, best offers, trust, primary action | Step T |
| About page | Who, why, how you work | Step T |
| Products and services overview | All offers by category | Step T |
| Product categories | One page per category if you have more than about six products | Step T |
| Individual product pages | One per product: description, what is included, format, license, price, Buy | Step T |
| Service pages | Outcome, process, inclusions and exclusions, timeline, price, Book or Enquire | Step T |
| Pricing | On each product and service page (and optionally a pricing summary) | Step T |
| Purchasing | Buy buttons → Stripe Payment Links | Step U |
| Stripe checkout | Hosted, secure; collects email; redirects to thank-you | Step U |
| Payment confirmation | Thank-you page + Stripe receipt | Steps U–V |
| Digital product delivery | Secure download link by email, or manual delivery | Step V |
| Service onboarding | Booking link, intake form, welcome email | Step V |
| Customer communications | Templates: confirmation, delivery, welcome, follow-up, refund | Step V |
| Administrative records | Purchase records, Ledger, support log | Steps F, V |

## Implementation sequence

1. **Catalog:** complete [Resource 15](res:r15-product-catalog-template) and [Resource 16](res:r16-service-development-template) (Step R).
2. **Sitemap:** use the Model A sitemap in [Website Architecture](doc:p2-website-architecture) (Step S).
3. **Build pages** (Step T) using the [Templates](doc:w-templates):
   1. Homepage: hero with the positioning line and one primary button to the shop; three short sections; featured products; Continue links.
   2. About: purpose, story, approach, contact.
   3. Shop: product cards (name, one line, price, button) grouped by category.
   4. Product pages: template P1.
   5. Service pages: template S1.
   6. Contact, Thank you, Privacy, Terms of Sale, Refund policy.
4. **Stripe** (Step U): test-mode products, prices and Payment Links; paste links into Buy buttons; redirect to `/pages/thank-you.html?product=ID`.
5. **Delivery** (Step V): choose manual or automated per product.
6. **Test** (Step X): [Testing & Launch](doc:w-testing).
7. **Go live:** live-mode Stripe objects; replace links; one real purchase and refund.

## Automated digital delivery (as The Co.LLab™ does it)

```
Customer clicks Buy → Stripe Payment Link (hosted checkout)
  → payment succeeds → Stripe redirects to thank-you page
  → Stripe sends webhook checkout.session.completed to
     /.netlify/functions/stripe-webhook
       - verify signature with STRIPE_WEBHOOK_SECRET
       - read the product ID (price ID or metadata)
       - record the purchase (email, product, date, Stripe IDs)
       - email the customer a link to /.netlify/functions/download?product=ID
  → download function checks the purchase record, then sends the file
Paid files: blocked from public URLs in netlify.toml (forced 404)
```

Ask Claude to build these two functions from this description and your catalog, then test every case: paid, unpaid, repeated webhook, wrong product.

## Rules for Model A

- No registration is required for any purchase.
- Every product can be bought on its own page.
- Each product lives on exactly one page; other pages link to it.
- The thank-you page never contains a public link to a paid file.
- Prices appear before checkout, including any recurring element.

## Completion deliverable

A live site where a new visitor can find, understand, buy and receive any product or book any service without contacting you, with the Model A checks in [Checklists](doc:w-checklists) passed.

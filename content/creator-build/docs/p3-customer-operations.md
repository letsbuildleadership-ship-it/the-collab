## After the payment

A sale is complete when the customer has what they paid for, knows what happens next, and can get help. Step V builds that chain for products and services.

### Step V · Configure product and service fulfillment

1. **Objective:** Make every purchase result in delivery (a file, access, a booking or a shipped item) and a clear confirmation, reliably and without manual improvisation.
2. **Required information:** Product Catalog (delivery method per product); service onboarding steps; support email; refund policy.
3. **Required documents:** [Resource 18](res:r18-fulfillment-checklist); [Resource 24](res:r24-operations-checklist).
4. **Recommended platform:** Stripe Payment Links + a Netlify function (automated) or Stripe receipts + manual delivery (low volume). Alternatives: a merchant-of-record platform that delivers files for you (for example Lemon Squeezy, Gumroad, Payhip).
5. **Direct application link:** Stripe webhooks: https://docs.stripe.com/webhooks · Netlify Functions: https://docs.netlify.com/functions/overview/
6. **Step-by-step instructions:**
   1. Choose a delivery method for each product type (table below).
   2. Build the thank-you page: confirms the order, says exactly what happens next and when, gives the support email. It must not contain a public link to a paid file.
   3. **Digital products, automated:** a Netlify function receives Stripe's `checkout.session.completed` webhook, verifies its signature, looks up the product ID, records the purchase, and emails the customer a link to a download function. The download function checks the purchase before sending the file. Paid files are stored where the public cannot reach them (blocked in `netlify.toml` or in private storage).
   4. **Digital products, manual (to start):** when Stripe's payment email arrives, send the file from a Gmail template within your stated time. Write the SOP.
   5. **Services:** the thank-you page links to your booking page (Google Calendar appointment schedule or Calendly) and an intake form (Google Forms). Send a welcome email with the agreement, timeline and what you need from the client.
   6. **Physical products:** record the shipping address from Stripe, pack and ship within the stated time, email tracking.
   7. Write customer email templates: order confirmation, delivery, service welcome, follow-up, refund confirmation.
   8. Set the support routine: support@ inbox checked every business day; reply within the time you promise; log issues in a Sheet.
   9. Test every product with a test-mode purchase and record the results in [Resource 18](res:r18-fulfillment-checklist).
7. **Configuration requirements:** Paid files never publicly reachable; webhook signature verification on; fulfillment idempotent (a repeated webhook does not deliver twice or break); every purchase recorded.
8. **Connections to other systems:** Triggered by Stripe (Step U); records feed bookkeeping (Step F); support feeds the Living IP backlog ([Continual Improvement](doc:p4-improvement)); Model B adds membership access (Step W).
9. **Verification procedure:** For each product, a test purchase delivers correctly; a direct visit to the paid file's address returns "not found"; a support email gets the right template reply.
10. **Completion deliverable:** Fulfillment Checklist completed for every product; SOPs and email templates in `06 Customers & Operations`.

**Next:** [Step W · Configure membership](doc:p3-membership) (Model B) or [Step X · Test and launch](doc:w-testing) (Model A).

| Offer type | Delivery | Confirmation |
|---|---|---|
| Downloadable file | Secure download link by email (automated) or emailed file (manual) | Thank-you page + delivery email |
| Online access (course, library) | Account access granted on payment | Thank-you page + welcome email with sign-in link |
| Service | Booking link + intake form + agreement | Welcome email with timeline |
| Physical item | Shipping | Order email + tracking email |
| Event or workshop | Calendar invitation + details | Confirmation with date, place and what to bring |

## Customer onboarding

The first 48 hours after purchase decide whether a customer feels well served. For each offer, write the onboarding sequence: what they receive immediately, what they receive in 24 hours (a how-to-start note), and when you check in.

## Administrative operations

- Daily: support inbox, new orders.
- Weekly: bookkeeping, fulfillment exceptions, project board.
- Monthly: reconciliation, operations review, backups.
- Quarterly: access review, policy review, price review.

All of these are in the [Business Operations Checklist](res:r24-operations-checklist).

## Automation

Automate in this order, once each manual SOP works: delivery emails → purchase records → support auto-acknowledgement → weekly summary of orders and support. See [AI & Automation](doc:p3-ai-automation) for the principles.

## Test the whole chain before a customer does

Launching means real customers, real money and real data. Test every path a customer can take, in Stripe test mode, before switching to live.

### Step X · Test and launch

1. **Objective:** Prove the website, checkout, delivery and (Model B) membership work end to end, then switch to live mode and launch.
2. **Required information:** Sitemap, catalog, Stripe link register, access matrix (Model B), support templates.
3. **Required documents:** [Resource 10](res:r10-website-development-checklist), [Resource 18](res:r18-fulfillment-checklist), [Resource 20](res:r20-membership-implementation-checklist) (Model B), [Resource 23](res:r23-devops-deployment-checklist).
4. **Recommended platform:** Stripe test mode; a Netlify deploy preview; Chrome DevTools (device mode and Lighthouse); a link checker.
5. **Direct application link:** https://dashboard.stripe.com/test/payments · Stripe testing: https://docs.stripe.com/testing
6. **Step-by-step instructions:**
   1. Run the test plan below in test mode and record each result (pass or fail with notes) in a test log Sheet.
   2. Fix every failure through the normal GitHub process and re-test that case.
   3. Repeat at 390px (phone) and 1440px (desktop) widths.
   4. Ask one person who has never seen the site to buy a test product while you watch silently. Note where they hesitate.
   5. Switch Stripe to live mode: create live products, prices, Payment Links and webhook; set live environment variables in Netlify; replace the links on the site.
   6. Make one real purchase of the lowest-priced product with your own card. Confirm receipt, delivery, records and the webhook. Refund it.
   7. Announce the launch.
   8. Watch orders, support and function logs daily for the first week.
7. **Configuration requirements:** Live keys only in Netlify environment variables; test links removed from the live site; refund policy visible.
8. **Connections to other systems:** Everything built in Phases I–III.
9. **Verification procedure:** Every row in the test plan passes; the real purchase completes and is refunded; the first payout later matches the bank.
10. **Completion deliverable:** Test log with all passes in `04 Website / Testing`; launch date recorded in the decisions log.

**Next:** [Step Y · Maintain and improve](doc:p4-maintenance).

## Test plan

| # | Test | Expected result |
|---|---|---|
| 1 | Open every page from the menu | Loads, correct title, no console errors |
| 2 | Run a link checker | No broken internal or external links |
| 3 | View every page at 390px and 1440px | No horizontal scroll; readable; buttons tappable |
| 4 | Contrast check on text and buttons | AA (4.5:1 body text) |
| 5 | Buy each product with test card 4242 4242 4242 4242 | Redirect to thank-you; receipt email; record created |
| 6 | Declined card 4000 0000 0000 0002 | Checkout shows a decline; no record, no delivery |
| 7 | Receive delivery email for each digital product | Link works for the buyer |
| 8 | Open a paid file's direct address while signed out | Not found |
| 9 | Download link for a product the account does not own | Refused |
| 10 | Resend the same webhook event from Stripe | No duplicate delivery or error |
| 11 | Book each service | Booking confirmed; intake form received; welcome email sent |
| 12 | Contact form or support@ | Message arrives; template reply works |
| 13 | Model B: join with a test card | Account active; welcome email; dashboard shows resources |
| 14 | Model B: protected resource as visitor / free account | Refused |
| 15 | Model B: cancel subscription in the customer portal | Status shows ending date; access ends at period end |
| 16 | Model B: expired fixed term | Member resources refused; owned products kept |
| 17 | Model B: password reset | Email arrives; new password works; old one fails |
| 18 | Roll back a deploy in Netlify and redeploy | Site recovers |

## Launch-day communications

Announce to people who opted in, on your social channels, and to anyone you interviewed in Step A who asked to hear about it. Make no claims of results, scarcity or earnings you cannot support.

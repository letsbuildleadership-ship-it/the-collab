## Membership is a separate experience

A membership gives ongoing, protected value to people who join: a library, tools, community, recurring content or member pricing. In Model B it sits alongside the store; it never replaces it. Anyone can still buy individual products without joining.

### Step W · Configure membership if selected

1. **Objective:** Build a membership with clear value, enrollment, accounts, sign-in, protected resources, status, renewal, cancellation and support, connected to payments.
2. **Required information:** Completed [Resource 19](res:r19-membership-architecture-worksheet): what members get, the arrangement (subscription, fixed term, lifetime, cohort), price, what is protected, renewal and cancellation rules.
3. **Required documents:** Membership Terms (reviewed by an attorney if possible); Privacy Policy updated for accounts; [Resource 20](res:r20-membership-implementation-checklist).
4. **Recommended platform:** One of three approaches (below). The Co.LLab™ uses approach 1.
5. **Direct application link:** Stripe Billing and customer portal: https://docs.stripe.com/customer-management · Netlify Functions: https://docs.netlify.com/functions/overview/
6. **Step-by-step instructions:**
   1. Complete the Membership Architecture Worksheet. Decide what is public, what needs a free account, and what needs a paid membership.
   2. Choose an implementation approach (table below).
   3. Create the membership price in Stripe: recurring for subscriptions; one-time for fixed-term, lifetime or cohort.
   4. Build the public Membership page: what members get, price, terms, Join button.
   5. Build enrollment: Join → Stripe checkout → webhook marks the account active (or creates it) → welcome email with sign-in.
   6. Build sign-in and account creation (email + password with secure hashing, or a hosted provider). Include password reset by email.
   7. Build the member dashboard: welcome, what to do first, resources, account status.
   8. Protect resources on the server: the server checks membership status on every request for protected content and returns nothing if the visitor is not entitled. Hiding links in the page is not protection.
   9. Show membership status: active, renewal date, or end date for fixed terms; expired members lose access to member-only resources but keep anything they bought outright.
   10. Renewal and cancellation: for subscriptions, link to the Stripe customer portal; handle `customer.subscription.updated` and `customer.subscription.deleted` webhooks. For fixed terms, email a renewal notice before the end date.
   11. Support: a member help page and a support address; a written procedure for access problems.
   12. Run every item of [Resource 20](res:r20-membership-implementation-checklist) in test mode.
7. **Configuration requirements:** Passwords never stored in plain text; session cookies HttpOnly and Secure; protected files not publicly reachable; access derived from server-side records, never from anything the browser claims.
8. **Connections to other systems:** Stripe (enrollment, renewal, cancellation), email (welcome, reset, renewal notices), fulfillment (purchased products remain owned), support.
9. **Verification procedure:** Test accounts for: visitor, free account, active member, cancelled member, expired fixed-term member. Each sees exactly what it should, and a direct request for a protected resource by a non-member is refused.
10. **Completion deliverable:** Working membership; completed implementation checklist in `06 Customers & Operations / Membership`.

**Next:** [Step X · Test and launch](doc:w-testing).

## Three implementation approaches

| Approach | How it works | Suits | Watch for |
|---|---|---|---|
| 1 · Own functions (The Co.LLab™ approach) | Netlify functions for sign-up, sign-in, sessions and protected content; a data store (for example Netlify Blobs) for accounts; Stripe webhooks set membership status | Full control; a developer or careful AI-assisted build | You are responsible for security: hashing, sessions, resets, testing |
| 2 · Hosted authentication | A provider (for example Auth0, Clerk, Supabase Auth) handles accounts and sign-in; your functions check the user and their membership | Less security code to write | Provider pricing and limits; still build entitlement checks |
| 3 · Membership platform | A service (for example Memberstack, Outseta) adds accounts, gated pages and Stripe billing to a static site | Fastest to launch | Monthly cost; content protection depends on the platform; data portability |

## Membership arrangements

| Arrangement | Billing | Access ends when | Communicate |
|---|---|---|---|
| Subscription | Monthly or yearly, automatic | The customer cancels and the period ends, or payment fails | Renewal date, how to cancel, before each annual renewal |
| Fixed term | One payment | The term ends | End date, renewal option 30 days before |
| Lifetime | One payment | The offering ends (state the terms honestly) | What "lifetime" means in your terms |
| Cohort | One payment | The program ends | Dates, what remains accessible afterward |

Automatic renewal laws in several U.S. states require clear disclosure of renewal terms and an easy way to cancel. Check the rules where your members live and ask an attorney to review your terms.

## Membership value

Members must get something products alone do not give: ongoing additions, a complete library, tools, community, or member pricing. If the only difference is "everything in one place", say so honestly in the price.

## Model B: Products & Services + Membership

Model B is Model A, complete and unchanged, plus a separate membership environment. Products and services stay independently purchasable; membership adds ongoing value and its own customer experience. Build Model A first, then add B.

## What Model B adds

| Part | What it is |
|---|---|
| Membership homepage | Public page: who it is for, what members get, how it differs from buying products |
| Membership descriptions and offerings | Each benefit described concretely (library, tools, community, member pricing, new releases) |
| Pricing | Membership price and arrangement (subscription, fixed term, lifetime, cohort), with renewal terms stated before checkout |
| Enrollment | Join button → Stripe checkout → account activated |
| Account creation | Email + password (or a hosted provider), email verification |
| Authentication | Sign in, sign out, password reset; session cookie |
| Member dashboard | The member's home: start here, resources, status |
| Protected resources | Content served only after a server-side membership check |
| Access permissions | Rules: visitor, free account, member, expired member, owner |
| Membership status | Active, renewing date, ending date, expired |
| Renewal | Automatic (subscription) or by notice and new purchase (fixed term) |
| Cancellation | Customer portal or account page; access until period end |
| Customer support | Member help page, support address, access-problem procedure |

## Access permissions matrix

| Content | Visitor | Free account | Member | Expired member | Owner |
|---|---|---|---|---|---|
| Public pages and shop | ✓ | ✓ | ✓ | ✓ | ✓ |
| Products they bought | — | ✓ | ✓ | ✓ (kept) | ✓ |
| Free member resources (optional) | — | ✓ | ✓ | ✓ | ✓ |
| Member library | — | — | ✓ | — | ✓ |
| Account page | — | ✓ | ✓ | ✓ (renew) | ✓ |

Fill in your own version in [Resource 19](res:r19-membership-architecture-worksheet).

## Implementation sequence

1. Complete [Resource 19](res:r19-membership-architecture-worksheet).
2. Choose the implementation approach ([Membership](doc:p3-membership)): own functions, hosted authentication, or a membership platform.
3. Create the membership price(s) in Stripe test mode.
4. Build public pages: Membership, Membership Terms, Sign in / Join.
5. Build accounts: sign-up, email verification, sign-in, sign-out, password reset.
6. Connect enrollment: webhook `checkout.session.completed` for the membership price sets status `active` on the account matched by email (or creates it and emails a set-password link).
7. Build the dashboard and protected resources; every protected request checks status on the server.
8. Build status, renewal and cancellation: subscription webhooks update status; customer portal link on the account page; fixed-term end dates checked at read time.
9. Write member emails: welcome, password reset, renewal notice, cancellation confirmation, expiry.
10. Run [Resource 20](res:r20-membership-implementation-checklist) in test mode with five test accounts (visitor, free, member, cancelled, expired).

## How The Co.LLab™ implements it (reference)

The Co.LLab™'s own membership uses Netlify functions for sign-up, sign-in (hashed passwords, HttpOnly session cookie), password reset and email verification; a key-value store for customer records; Stripe webhooks to set membership status and entitlements; and server-side checks before any protected document or file is returned. Fixed-term memberships carry an end date and are treated as expired at read time once it passes. This collection itself is served that way.

## One-time purchases vs membership

| | One-time purchase | Membership |
|---|---|---|
| Customer gets | A specific product, kept | Access to a set of benefits for a period |
| Account needed | No | Yes |
| Ends | Never (licensed to keep) | When the term ends or the subscription is cancelled |
| Billing | Once | Recurring, or once for a term |
| Business promise | Deliver the product | Keep delivering value while active |

## Completion deliverable

Model A fully working, plus a membership where each test account sees exactly what the matrix says, and the checks in [Checklists](doc:w-checklists) and [Resource 20](res:r20-membership-implementation-checklist) pass.

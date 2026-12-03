## Steps A to Y, in order

Work down the table. "Depends on" lists the steps that must be complete first. The guide link holds the full ten-part instructions.

| Step | What you do | Phase | Depends on | Guide |
|---|---|---|---|---|
| A | Establish the business: concept, customer, problem, research, purpose | I | none | [Business Formation](doc:p1-formation) |
| B | Select the legal structure | I | A | [Legal & Administrative Setup](doc:p1-legal-admin) |
| C | Register the business with your state | I | B | [Legal & Administrative Setup](doc:p1-legal-admin) |
| D | Obtain the applicable tax identification (EIN, state tax accounts) | I | C (B for sole proprietors) | [Legal & Administrative Setup](doc:p1-legal-admin) |
| E | Establish business banking | II | C, D | [Banking & Finance](doc:p2-banking-finance) |
| F | Establish business records | II | C, D, E | [Business Administration](doc:p2-administration) |
| G | Purchase a domain | II | A (name chosen) | [Domain & Technology](doc:p2-domain-technology) |
| H | Establish Google Workspace | II | G | [Google Workspace](doc:p2-workspace) |
| I | Configure business email | II | G, H | [Google Workspace](doc:p2-workspace) |
| J | Organize Google Drive | II | H | [Google Workspace](doc:p2-workspace) |
| K | Establish GitHub | III | I (business email) | [Website Engineering](doc:p3-website-engineering) |
| L | Establish Netlify | III | K | [Website Engineering](doc:p3-website-engineering) |
| M | Connect domain and hosting | III | G, L | [Website Engineering](doc:p3-website-engineering) |
| N | Establish Claude | III | I | [AI & Automation](doc:p3-ai-automation) |
| O | Configure Claude project instructions | III | N, A | [AI & Automation](doc:p3-ai-automation) |
| P | Establish Claude Cowork workflows | III | O, J | [AI & Automation](doc:p3-ai-automation) |
| Q | Connect authorized applications through Composio | III | N, H, K | [AI & Automation](doc:p3-ai-automation) |
| R | Design the business model in detail: products, services, prices, Currents | III | A, Phase I model | [Products & Services](doc:p3-products-services) |
| S | Architect the website: plan, sitemap, navigation, visual system, choose Model A or B | II | R | [Website Architecture](doc:p2-website-architecture) |
| T | Build the website | III | K, L, M, S | [Website Engineering](doc:p3-website-engineering) |
| U | Establish payment processing | III | E, R, T | [Payments](doc:p3-payments) |
| V | Configure product and service fulfillment | III | U | [Customer Operations](doc:p3-customer-operations) |
| W | Configure membership (Model B only) | III | U, V | [Membership](doc:p3-membership) |
| X | Test and launch | III | T, U, V (and W) | [Testing & Launch](doc:w-testing) |
| Y | Maintain and improve | IV | X | [Maintenance](doc:p4-maintenance) |

## Why the order matters

- **Legal before tax ID.** An LLC or corporation applies for its EIN after the state has accepted its formation, because the EIN application asks for the entity type and formation date.
- **Entity and EIN before bank.** Banks ask for formation documents and the EIN to open a business account.
- **Domain before email.** Domain email (you@yourbusiness.com) needs DNS records on a domain you own.
- **Business email before platforms.** Open GitHub, Netlify, Stripe and Claude accounts with the business email, so ownership sits with the business, not a personal inbox.
- **Products before prices and checkout.** Stripe products and prices describe something that must already exist, with a defined delivery.
- **Payments before fulfillment and membership.** Fulfillment and membership access are triggered by a confirmed payment.
- **Everything before launch.** Step X tests the whole chain end to end before a real customer touches it.

## Steps that can run in parallel

While you wait on state approval (C) you can do G (domain), H–J (Workspace) and start R (detailed model). While the bank reviews your application (E) you can do K–Q. The table's dependencies show what can safely overlap.

## Phase gates

Before entering the next phase, check the gate in [Methodology Overview](doc:start-methodology). If a gate item is not done, finish it first. Building Phase III on an unfinished Phase I is the most common reason businesses rebuild later.

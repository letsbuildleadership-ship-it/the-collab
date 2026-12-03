## Your domain is your address

The domain (yourbusiness.com) carries your website and your email. Own it in the business's name, protect it, and renew it automatically.

### Step G · Purchase a domain

1. **Objective:** Register the business's domain at a reputable registrar, with privacy, security and automatic renewal.
2. **Required information:** Your chosen business name and two backups; registrant contact details (the business's name, address, phone and business email or, until Step I, a personal email you will replace).
3. **Required documents:** None.
4. **Recommended platform:** Porkbun (used for The Co.LLab™ build guidance). Alternatives: Cloudflare Registrar, Namecheap, Squarespace Domains.
5. **Direct application link:** https://porkbun.com · Pricing: https://porkbun.com/products/domains
6. **Step-by-step instructions:**
   1. Search the name on the registrar. Prefer .com if available and short; otherwise choose an extension that suits your audience (for example .co, .studio, or a country extension).
   2. Avoid hyphens and numbers unless they are part of the name.
   3. Check the first-year price and the renewal price (they can differ).
   4. Create an account using an email address you control long-term. Turn on two-factor authentication immediately.
   5. Register the domain for one or more years. Turn on auto-renew and WHOIS privacy (Porkbun includes it free).
   6. Put the business as the registrant organization.
   7. Turn on the registrar lock (transfer lock) if it is not on by default.
   8. Do not change DNS yet. Workspace (Step H) and Netlify (Step M) will each tell you exactly which records to add.
7. **Configuration requirements:** Auto-renew on, with a payment method that will not expire soon; registrar lock on; 2FA on; account recovery email and phone current.
8. **Connections to other systems:** DNS records here will connect Google Workspace email (Steps H–I) and the Netlify website (Step M).
9. **Verification procedure:** The domain shows in your registrar account as active, locked, private and set to auto-renew, with an expiry date at least a year away.
10. **Completion deliverable:** Domain registered; registration receipt in `03 Technology / Domain`; renewal date in the calendar; registrar added to the Access Register.

**Next:** [Step H · Establish Google Workspace](doc:p2-workspace).

## DNS in plain language

DNS is the domain's directory. Each record tells the internet where something lives:

| Record | What it does | Example use |
|---|---|---|
| A | Points a name to an IP address | Website on the bare domain |
| CNAME | Points a name to another name | www → your site on Netlify |
| ALIAS / ANAME | Like CNAME, allowed on the bare domain at some registrars | Bare domain → Netlify |
| MX | Says which server receives email | Gmail |
| TXT | Holds text for verification and email security | Google verification, SPF, DKIM, DMARC |
| NS | Says which DNS service is in charge | Moving DNS to Netlify DNS (optional) |

Changes can take minutes to hours to spread. Do one change at a time and write it in the Build Log with the date.

## Technology selection

Choose tools for what the business needs now, with a clear path for later. Use [Resource 7](res:r07-technology-stack-worksheet).

**The Co.LLab™ reference stack**

| Need | Tool used in The Co.LLab™ build | Why |
|---|---|---|
| Domain | Porkbun (recommended) | Clear pricing, free WHOIS privacy |
| Email, documents, files | Google Workspace | One login for mail, Drive, Docs, Sheets, Calendar |
| Source code | GitHub | Version history of every change |
| Hosting and serverless functions | Netlify | Deploys from GitHub; functions for checkout and member access |
| Payments | Stripe | Products, prices, Payment Links, webhooks |
| AI-assisted work | Claude, Claude Cowork | Research, writing, development |
| App integrations | Composio | Authorized connections between AI and business apps |

**Selection rules**

- Prefer tools that export your data in standard formats.
- Prefer tools with two-factor authentication and per-user access.
- Count the real monthly cost, including per-user and per-transaction fees.
- One tool per job. Two tools doing the same job doubles the maintenance.
- Write down why you chose each tool and what would make you change.

## Software integrations

List every place data moves between tools (for example Stripe → bank, Stripe → website function → email). For each, note what triggers it, what data moves, and who can see it. Keep the list in `03 Technology / Integrations`. You will build these connections in Phase III and audit them in Phase IV.

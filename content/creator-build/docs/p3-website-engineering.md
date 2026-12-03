> **Fastest way to a working site:** [The Afternoon Website Setup](doc:w-afternoon) uses the Website Starter Kit to get you live, selling and delivering in about three hours. This guide explains each part in depth.

## How the tools relate

| Tool | Job | Holds |
|---|---|---|
| Porkbun (registrar) | Owns the name and its DNS | The domain and DNS records |
| GitHub | Stores the website's files and every change to them | The repository (source of truth) |
| Netlify | Builds and serves the site from GitHub; runs serverless functions | The live site, HTTPS certificate, environment variables |
| Stripe | Takes payments | Products, prices, customers, payments |
| Claude | Helps write, review and change the files | Nothing permanent: you keep the files in GitHub |

The flow: you (or Claude, with your approval) change a file → the change is committed to GitHub → Netlify sees the commit and deploys → the domain at Porkbun points visitors to Netlify.

> Connecting a repository to Netlify publishes files. It does not create checkout, accounts, email or protected content by itself. Each of those is built and connected deliberately (Steps U to W).

### Step K · Establish GitHub

1. **Objective:** Create the business's GitHub account and a private repository to hold the website.
2. **Required information:** Business email; a username for the business (for example yourbusiness-web).
3. **Required documents:** [Resource 11](res:r11-github-setup-guide).
4. **Recommended platform:** GitHub (used in The Co.LLab™ build). Alternatives: GitLab, Bitbucket.
5. **Direct application link:** https://github.com/signup · Pricing: https://github.com/pricing
6. **Step-by-step instructions:**
   1. Sign up with the business email. Choose the free plan unless you need team features.
   2. Turn on two-factor authentication (Settings → Password and authentication). Save the recovery codes in the password manager.
   3. Create a new repository: name it after the domain (for example `yourbusiness-site`), set it to Private, tick "Add a README", choose a .gitignore template (Node) and no license (your site's content is yours).
   4. Create the starting structure: `index.html`, `pages/`, `css/`, `js/`, `assets/img/`, `netlify/functions/` (only if you will use functions), `netlify.toml`.
   5. In Settings → Branches, add a rule protecting `main` (require a pull request before merging) once you work with anyone else or with AI tools that open pull requests.
   6. Turn on secret scanning and push protection where your plan offers them (Settings → Code security).
7. **Configuration requirements:** Private repository; 2FA on; no passwords, API keys or customer data committed, ever. Secrets live in Netlify environment variables.
8. **Connections to other systems:** Netlify deploys from it (Step L); Claude can read and propose changes to it (Steps N–O); Composio may connect it (Step Q).
9. **Verification procedure:** The repository exists, is private, and shows the starting files on the `main` branch.
10. **Completion deliverable:** Repository URL recorded in the Access Register and in `03 Technology / Accounts`.

### Step L · Establish Netlify

1. **Objective:** Connect Netlify to the repository so every change to `main` deploys automatically.
2. **Required information:** GitHub account; repository name; the publish directory (for a plain HTML site, the repository root `.`).
3. **Required documents:** [Resource 12](res:r12-netlify-deployment-guide).
4. **Recommended platform:** Netlify (used in The Co.LLab™ build). Alternatives: Cloudflare Pages, Vercel, GitHub Pages (static only, no functions).
5. **Direct application link:** https://app.netlify.com/signup · Pricing: https://www.netlify.com/pricing/
6. **Step-by-step instructions:**
   1. Sign up with the business email (or "Sign up with GitHub"). Turn on 2FA (User settings → Security).
   2. Add new site (Add new project) → Import an existing project → GitHub → authorize Netlify for only the repository you need.
   3. Choose the repository and branch `main`.
   4. Build command: leave empty for a plain HTML site. Publish directory: `.` (or the folder that holds `index.html`). Functions directory: `netlify/functions`.
   5. Deploy. Netlify gives the site an address like `random-name.netlify.app`. Rename it in Site configuration → Site details.
   6. Add a `netlify.toml` to the repository recording the same settings, so configuration lives in version control.
7. **Configuration requirements:** Build settings recorded in `netlify.toml`; deploy notifications to the business email; only the business account is owner.
8. **Connections to other systems:** Serves the site; runs functions that talk to Stripe (Step U) and member accounts (Step W); holds secrets as environment variables.
9. **Verification procedure:** Change one word in `index.html` on GitHub, commit, and see it live on the `.netlify.app` address within a few minutes.
10. **Completion deliverable:** Live site on the Netlify address; deploy settings documented in `04 Website / Hosting`.

### Step M · Connect domain and hosting

1. **Objective:** Serve the site on your own domain over HTTPS, without breaking email.
2. **Required information:** The domain; the Netlify site; the DNS records Netlify shows you.
3. **Required documents:** Your DNS record list from Step I (so you do not delete email records).
4. **Recommended platform:** Netlify domain management with DNS at Porkbun (or Netlify DNS).
5. **Direct application link:** Netlify: Site configuration → Domain management · Porkbun: Domain Management → DNS
6. **Step-by-step instructions:**
   1. In Netlify: Domain management → Add a domain → enter `yourbusiness.com` → confirm.
   2. Netlify shows the records to add at your registrar. Typically: for the bare domain an A record (or ALIAS) pointing to Netlify's load balancer, and for `www` a CNAME pointing to your `.netlify.app` address. Use exactly what Netlify displays.
   3. In Porkbun DNS, remove the registrar's default parking records for the bare domain and `www` only. Do not touch MX, SPF, DKIM or DMARC records.
   4. Add the records Netlify gave you.
   5. Back in Netlify, wait for verification, then under HTTPS confirm the certificate is provisioned (Netlify uses Let's Encrypt automatically).
   6. Choose the primary domain (bare or www) and let Netlify redirect the other to it.
7. **Configuration requirements:** HTTPS on and forced; one primary domain; email records unchanged.
8. **Connections to other systems:** Stripe success URLs, emails and the business card all use this domain from now on.
9. **Verification procedure:** `https://yourbusiness.com` and `https://www.yourbusiness.com` both load the site with a padlock; a test email still arrives (Step I still passes).
10. **Completion deliverable:** Site live on the domain; DNS records updated in `03 Technology / Domain / DNS records`.

### Step T · Build the website

1. **Objective:** Build every page in the sitemap to the visual system, with working navigation, ready for checkout to be connected.
2. **Required information:** Website plan, sitemap, sketches, visual system and copy (Step S); product catalog (Step R).
3. **Required documents:** [Resource 10](res:r10-website-development-checklist); your Claude master instructions ([Resource 13](res:r13-claude-master-instructions)).
4. **Recommended platform:** GitHub + Netlify, with Claude for drafting and reviewing code. Alternatives: a hosted builder (Squarespace, Wix, Shopify) if you prefer not to manage files; this collection's Model A and B guides still apply to the content and commerce decisions.
5. **Direct application link:** https://github.com · https://claude.ai
6. **Step-by-step instructions:**
   1. Build the shared parts first: `css/base.css` (the visual system as CSS variables and components), the header and footer markup, and `js/main.js` (menu toggle).
   2. Build the homepage using the page pattern ([Website Architecture](doc:p2-website-architecture)).
   3. Build internal pages (About, Contact, legal pages).
   4. Build product category and product pages from the catalog; leave the Buy buttons pointing to `#` until Step U.
   5. Build service pages with process, what is included, price or "from" price, and the booking or enquiry action.
   6. Add page titles, meta descriptions and social preview tags to every page; add `sitemap.xml` and `robots.txt`.
   7. Commit in small pieces with clear messages ("Add About page"). Check each deploy on the live site at desktop and phone widths.
   8. Set up website administration: who may change what, how changes are reviewed (pull requests), and where page copy lives (in the HTML, or in JSON content files the pages read).
7. **Configuration requirements:** Responsive at 390px and 1440px wide; no horizontal scrolling; images compressed and with alt text; AA contrast; every page reachable from the navigation.
8. **Connections to other systems:** Product pages receive Stripe links (Step U); thank-you page receives delivery logic (Step V); Model B adds sign-in (Step W).
9. **Verification procedure:** Run the build section of [Resource 10](res:r10-website-development-checklist): every page loads, every link works, no console errors, and the site passes a phone-width check.
10. **Completion deliverable:** Complete site live on the domain with placeholder checkout; checklist saved in `04 Website / Build`.

**Next:** [Step U · Establish payment processing](doc:p3-payments).

## Working with AI on the code

- Give Claude the master instructions and one task at a time ("Build the About page from this outline using the existing header, footer and CSS").
- Review every change before it is committed. Read the diff; open the deploy preview.
- Ask Claude to explain anything you do not understand before you accept it.
- Never paste secret keys into a chat. Put them in Netlify environment variables yourself.

The full method, including the 14 stages from planning to maintenance and practical exercises, is in the [Website Engineering Method](doc:w-method).

## Domain & website technology

How these fit together: the registrar holds the domain and its DNS; GitHub holds the website's files and their history; Netlify builds and serves the site from GitHub and runs serverless functions; DNS points the domain at Netlify. See [Website Engineering](doc:p3-website-engineering).

### Porkbun — Reference stack (domain registrar)

- **What it does:** Registers domains and hosts their DNS records.
- **Why useful:** Clear first-year and renewal pricing; free WHOIS privacy; straightforward DNS editor; two-factor authentication.
- **Who needs it:** Anyone registering a domain.
- **Setup requirements:** Account with 2FA; payment card; registrant details.
- **Pricing:** https://porkbun.com/products/domains (check the renewal price, not only the first year).
- **Alternatives:** Cloudflare Registrar (https://www.cloudflare.com/products/registrar/), Namecheap (https://www.namecheap.com), Squarespace Domains (https://domains.squarespace.com).
- **Official website:** https://porkbun.com

### GitHub — Used in The Co.LLab™ build (source control)

- **What it does:** Hosts Git repositories: every file of your website and every change to it, with history, branches and pull requests.
- **Why useful:** Nothing is lost; any change can be reviewed and undone; Netlify deploys from it; AI coding tools work with it.
- **Who needs it:** Anyone building the site as files (Model A or B in this methodology).
- **Setup requirements:** Account with the business email; 2FA; a private repository.
- **Pricing:** https://github.com/pricing (the free plan is enough for most small sites).
- **Alternatives:** GitLab (https://gitlab.com), Bitbucket (https://bitbucket.org).
- **Official website:** https://github.com · Guide: [Resource 11](res:r11-github-setup-guide)

### Netlify — Used in The Co.LLab™ build (hosting and deployment)

- **What it does:** Deploys your site from GitHub on every change, serves it over HTTPS on your domain, provides deploy previews, environment variables for secrets, serverless functions (checkout webhooks, member access) and storage options.
- **Why useful:** No servers to manage; automatic HTTPS; one-click rollback.
- **Who needs it:** Sites built as files in GitHub.
- **Setup requirements:** Account; GitHub authorization; DNS access for the domain.
- **Pricing:** https://www.netlify.com/pricing/ (check function, bandwidth and build limits on the free tier).
- **Alternatives:** Cloudflare Pages (https://pages.cloudflare.com), Vercel (https://vercel.com), GitHub Pages (static only, no server functions).
- **Official website:** https://www.netlify.com · Guide: [Resource 12](res:r12-netlify-deployment-guide)

## Registration, DNS, repositories, source control, hosting, deployment, maintenance

| Concept | Plain meaning | Where you do it |
|---|---|---|
| Domain registration | Renting the name, renewed yearly | Registrar |
| DNS | The directory pointing the name at services | Registrar (or Netlify DNS) |
| Repository | The folder of the website's files, with history | GitHub |
| Source control | Recording every change as a commit | GitHub |
| Hosting | Serving the files to visitors | Netlify |
| Deployment | Publishing a new version | Netlify, automatically on merge to `main` |
| Maintenance | Updates, checks, renewals | Phase IV calendar |

## Optional: hosted website builders

If you would rather not manage files, a hosted builder (Squarespace, Wix, Shopify) combines hosting, design and often checkout. Trade-offs: monthly cost, less control, and harder migration later. The business, commerce and membership guidance in this collection still applies.

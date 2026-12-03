**Phase III · Internal Operating Systems · Used in: Steps L and M.** Deploying a GitHub repository to Netlify and connecting your domain. Netlify documentation: https://docs.netlify.com

## 1 · Account

1. Sign up at https://app.netlify.com/signup (with the business email or with GitHub).
2. User settings → Security → enable two-factor authentication.

## 2 · Import the repository

1. Add new site / project → Import an existing project → GitHub.
2. Authorize Netlify on GitHub for **only selected repositories** → choose your website repository.
3. Branch to deploy: `main`.
4. Build command: empty for plain HTML. Publish directory: `.` (or the folder with `index.html`). Functions directory: `netlify/functions`.
5. Deploy. Rename the site (Site configuration → Site details → Change site name).

## 3 · `netlify.toml`

Record the same settings in the repository:

```
[build]
  publish = "."

[functions]
  directory = "netlify/functions"
```

## 4 · Environment variables (secrets)

Site configuration → Environment variables → Add a variable. Use for Stripe keys, webhook secrets and email credentials. Values never go in GitHub. Mark secret values as secret where offered. Redeploy after changing a variable.

## 5 · Connect the domain

1. Domain management → Add a domain → enter your domain → confirm.
2. Netlify shows DNS records. At your registrar, add exactly those (typically an A or ALIAS record for the bare domain and a CNAME for `www` to your `.netlify.app` name).
3. Remove only the registrar's parking records for the bare domain and `www`. Keep all email records (MX, SPF, DKIM, DMARC).
4. Wait for verification. HTTPS → confirm the certificate is issued.
5. Set the primary domain; Netlify redirects the other version.

Alternative: use Netlify DNS by changing the nameservers at your registrar to Netlify's. Then recreate every email record in Netlify DNS before switching.

## 6 · Everyday use

| Task | Where |
|---|---|
| See deploy status and logs | Deploys |
| Preview a pull request | Deploy preview link on the pull request |
| Roll back | Deploys → choose a good deploy → Publish deploy |
| Function logs | Logs → Functions |
| Notifications | Site configuration → Notifications (deploy failed → email) |

## 7 · Verify

- [ ] Commit to `main` deploys automatically
- [ ] Deploy previews appear on pull requests
- [ ] Site loads on your domain with HTTPS, both with and without `www`
- [ ] Email still passes SPF, DKIM, DMARC after DNS changes
- [ ] Rollback tested once

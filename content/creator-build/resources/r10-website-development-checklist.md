**Phase III · Internal Operating Systems · Used in: Step T · Build the website, and Step X.** Work through it while building; complete it fully before launch.

## Foundations

- [ ] Repository private; 2FA on GitHub and Netlify
- [ ] `netlify.toml` holds build, functions, redirects and headers
- [ ] No secrets in the repository (search for "sk_live", "sk_test", "whsec_", "password")
- [ ] `CLAUDE.md` describes the site and its rules
- [ ] Visual system in one stylesheet; components reused

## Structure and navigation

- [ ] Every sitemap page exists
- [ ] Header and footer identical on every page (generated from one source)
- [ ] Menu labels match page titles
- [ ] Each product appears on exactly one page; other pages link to it
- [ ] No orphan pages (every page reachable from the menu or a link)

## Content

- [ ] Every page has a unique title and meta description
- [ ] Prices match the catalog and Stripe
- [ ] No claims of results, earnings, testimonials or scarcity that you cannot support
- [ ] Legal pages published: Privacy, Terms, Refunds (Model B: Membership Terms)
- [ ] Contact details correct

## Accessibility and design

- [ ] Text contrast at least 4.5:1 (body) and 3:1 (large text)
- [ ] Text on photographs sits on a solid or frosted panel
- [ ] All images have alt text; decorative images have empty alt
- [ ] Visible focus outline on links and buttons
- [ ] Page works with keyboard only
- [ ] No horizontal scroll at 390px; layout correct at 1440px

## Performance and SEO

- [ ] Images compressed and sized; lazy-loaded below the fold
- [ ] `sitemap.xml` lists every public page; `robots.txt` present
- [ ] Social preview tags (title, description, image)
- [ ] Private and member pages marked noindex

## Commerce

- [ ] Every Buy button uses the correct Payment Link
- [ ] Thank-you page has no public links to paid files
- [ ] Paid files blocked from public URLs
- [ ] Webhook signature verified

## Final

- [ ] No console errors on any page
- [ ] Link checker: zero broken links
- [ ] Test plan in Testing & Launch passed

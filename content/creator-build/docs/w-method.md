> **Fastest way to a working site:** [The Afternoon Website Setup](doc:w-afternoon) uses the Website Starter Kit to get you live, selling and delivering in about three hours. This guide explains each part in depth.

## Fourteen stages from plan to maintenance

This is the website engineering method used to build The Co.LLab™ site, generalized for any business. Stages 1–7 are planning and building; 8–12 connect and publish; 13–14 test and maintain. Each stage lists its output and an exercise.

| # | Stage | Output | Guide |
|---|---|---|---|
| 1 | Plan the website | Website Planning Worksheet | [Website Architecture](doc:p2-website-architecture) |
| 2 | Create the sitemap | Sitemap | [Resource 9](res:r09-sitemap-template) |
| 3 | Design navigation | Menu and footer lists | Below |
| 4 | Establish the visual system | CSS variables and components | Below |
| 5 | Create the homepage | `index.html` | [Templates](doc:w-templates) |
| 6 | Create internal pages | About, Contact, legal | [Templates](doc:w-templates) |
| 7 | Create product pages | Category and product pages | [Model A](doc:w-model-a) |
| 8 | Establish website administration | Roles, review rule, content location | Below |
| 9 | Connect GitHub | Repository | [Step K](doc:p3-website-engineering) |
| 10 | Connect Netlify | Deploying site | [Step L](doc:p3-website-engineering) |
| 11 | Connect the custom domain | HTTPS on your domain | [Step M](doc:p3-website-engineering) |
| 12 | Deploy the website | Live site | [DevOps](doc:m-devops) |
| 13 | Test functionality | Passed test plan | [Testing & Launch](doc:w-testing) |
| 14 | Maintain the website | Maintenance calendar | [Maintenance](doc:p4-maintenance) |

In practice, stages 9–11 are usually done early (Steps K–M) so every page you build is deployed and checked as you go.

## Stage 3 · Navigation

- Top menu: at most six items, in the order customers think (for example Home · Shop · Services · About · Contact · Sign in).
- Labels match page titles exactly.
- Footer: legal, contact, social, secondary pages.
- Generate the header and footer from one source (a script or include) so every page stays identical. The Co.LLab™ uses one script that rewrites the menus on every page.

**Exercise:** write your menu as a list. Ask someone to find the refund policy and the price of your launch offer using only the menu. Time them.

## Stage 4 · Visual system

Define once in `css/base.css`:

```
:root {
  --bg: #0f1d13;        /* background */
  --text: #ff602e;      /* text: check 4.5:1 contrast with --bg */
  --accent: #ff2e12;
  --font: 'Inter', Arial, sans-serif;
  --space: 1rem;
  --container: 1200px;
}
```

Then components: `.wrap`, `.button`, `.card`, `.eyebrow`, `.headline`. Every page uses only these. New needs become new components at the end of the file, not one-off styles.

**Exercise:** build a single test page showing every component. This is your style sheet in practice.

## Stage 8 · Website administration

Decide and write down:

- Who may change the site (you; collaborators by pull request).
- Where copy lives: in the HTML, or in JSON content files the pages read (easier for non-technical edits).
- The review rule: every change by pull request with a deploy preview, except typo fixes.
- Where secrets live: Netlify environment variables only.

## What connecting a repository does not do

Connecting GitHub to Netlify publishes your files. It does not by itself create:

- Checkout (Stripe products, prices and links: Step U)
- Delivery of paid files (a protected function or platform: Step V)
- Accounts, sign-in or protected pages (Step W)
- Email sending (an email provider and a function)
- Forms that store submissions (Netlify Forms or Google Forms)
- Analytics, backups or monitoring

Each is built and tested on purpose.

## Practical exercises

1. **Deploy loop:** change a word on a branch, open a pull request, check the preview, merge, verify live, roll back, redeploy.
2. **Three-click test:** from the homepage, reach a completed test purchase in three clicks or fewer.
3. **Phone test:** at 390px width, no horizontal scroll, all buttons tappable, text readable.
4. **Broken link hunt:** run a link checker over the live site and fix every result.

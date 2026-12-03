## Preservation starts the day you launch

A launched business decays without maintenance: links break, renewals lapse, software changes, content goes out of date. Phase IV turns maintenance into a calendar.

### Step Y · Maintain and improve

1. **Objective:** Run the website, software, finances and operations on a fixed maintenance schedule, and improve them from evidence.
2. **Required information:** Your platforms (Access Register), deadlines calendar, SOPs, support log, analytics.
3. **Required documents:** [Resource 25](res:r25-preservation-plan); [Resource 24](res:r24-operations-checklist).
4. **Recommended platform:** Google Calendar (recurring events), Google Sheets (maintenance log), Netlify (deploy logs, analytics), Stripe dashboard.
5. **Direct application link:** https://calendar.google.com · https://app.netlify.com
6. **Step-by-step instructions:**
   1. Complete the Preservation and Maintenance Plan ([Resource 25](res:r25-preservation-plan)).
   2. Create recurring calendar events for each cadence below, each linking to its checklist.
   3. Create a Maintenance Log (Sheet): date, task, result, issues, follow-up.
   4. Run the first monthly maintenance within 30 days of launch.
   5. Review the plan every quarter and after any incident.
7. **Configuration requirements:** Every task has an owner and a date; results are logged.
8. **Connections to other systems:** Uses everything built in Phases I–III; feeds [Continual Improvement](doc:p4-improvement).
9. **Verification procedure:** After three months, the Maintenance Log shows every scheduled task completed or explained.
10. **Completion deliverable:** Active plan, calendar and log in `08 Preservation`.

## Maintenance cadence

| Cadence | Website | Software & accounts | Finance & legal | Customers |
|---|---|---|---|---|
| Weekly | Check the live site on phone and desktop; read Netlify deploy notices | Apply app updates | Bookkeeping | Support log review |
| Monthly | Link check; form tests; one test purchase per product type (test mode) | Review Netlify function logs for errors | Reconciliation; tax set-aside | Fulfillment exceptions |
| Quarterly | Content review: prices, dates, claims still true; accessibility spot check | Access review; remove unused integrations; review costs | Policy review; estimated taxes if applicable | Survey or interview three customers |
| Yearly | Full site review against the sitemap; refresh photos and copy | Renew domain (auto), review plans | State report; tax filing; insurance | Review products and prices |

## Website maintenance

- Every change goes through GitHub, with a clear commit message. Never edit the live site any other way.
- Use deploy previews (a branch or pull request) for anything larger than a typo.
- If a deploy breaks the site, roll back in Netlify (Deploys → choose the last good deploy → Publish deploy), then fix forward in GitHub.
- Keep third-party scripts to a minimum; each one is something to maintain and a privacy consideration.

## Software maintenance

- Keep a list of every dependency (libraries in `package.json`, if any). Update them on a schedule and test after updating.
- Read platform change notices from Stripe, Netlify, Google and GitHub; schedule required changes before their deadlines.

## Performance monitoring

Track a few measures monthly: site availability (Netlify status and your own checks), page load on a phone (Lighthouse in Chrome DevTools), checkout conversion (visits to product pages vs. purchases), support response time, and refund rate. Record them in the Maintenance Log so trends are visible.

## Customer support

Promise a response time you can keep (for example two business days), and keep it. Log each issue with a category. Every quarter, look at the most common categories: each is a candidate for a fix, a better page, or a new FAQ entry.

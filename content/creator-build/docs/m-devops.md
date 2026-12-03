## What DevOps is

DevOps is an industry practice, not a single published standard, that joins software development and operations so changes reach users quickly, safely and reliably. Its common elements are version control, automated integration and testing, automated deployment, monitoring and fast recovery. The term emerged around 2009 from practitioners in the software industry.

## DevOps for a small website

The GitHub + Netlify stack gives you most of a DevOps pipeline without extra tools:

| DevOps element | In this stack | Phase |
|---|---|---|
| Version control | Every change is a commit in GitHub, with history | III |
| Branching and review | Work on a branch; open a pull request; review the diff | III |
| Continuous integration | Tests run on each pull request (GitHub Actions, optional) | III |
| Deployment previews | Netlify builds a preview for each pull request | III |
| Continuous deployment | Merging to `main` deploys to the live site | III |
| Configuration as code | `netlify.toml` holds build, headers and redirects | III |
| Secrets management | Netlify environment variables; never in the repository | III–IV |
| Monitoring | Netlify deploy and function logs; uptime checks | IV |
| Recovery | Roll back to a previous deploy in one click | IV |

## A safe change, step by step

1. Create a branch named for the change (`add-faq-page`).
2. Make the change (yourself or with Claude).
3. Open a pull request. Read the diff line by line.
4. Open the Netlify deploy preview. Check on phone and desktop.
5. Run the relevant checks in [Resource 23](res:r23-devops-deployment-checklist).
6. Merge. Watch the production deploy finish.
7. Check the live page. If anything is wrong, roll back first, then fix.
8. Note the change in the changelog if customers will notice it.

## Practical exercise

Make a harmless change through the full process: add a line to the footer on a branch, open a pull request, review the preview, merge, verify, then roll back in Netlify and redeploy the latest. You now know you can recover.

## Automated testing (optional, when the site grows)

When the site has functions (checkout, membership), add automated tests: a test that every page link resolves, a test that paid files are blocked, tests for the webhook and access functions. Run them with GitHub Actions on each pull request. The Co.LLab™ site runs a test suite on every change for the same reason.

## The Co.LLab™ adaptation

**Original adaptation (Co.LLab™):** DevOps practices are introduced at Phase III (build and deploy) and their operating half (monitoring, recovery, maintenance) is scheduled in Phase IV's maintenance calendar, so a non-technical owner runs them as routines. DevOps itself is established industry practice.

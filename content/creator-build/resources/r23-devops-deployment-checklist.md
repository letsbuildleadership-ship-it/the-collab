**Phase III · Internal Operating Systems · Used in: DevOps guide, Website Engineering, Maintenance.** Use for every change to the live website beyond a typo.

## Before

- [ ] Change written down (what and why) in an issue or the decisions log
- [ ] Branch created with a descriptive name
- [ ] Change made; no secrets, keys or customer data in the files
- [ ] Commit messages describe the change

## Review

- [ ] Pull request opened; diff read line by line
- [ ] Automated tests pass (if set up)
- [ ] Deploy preview opened
- [ ] Changed pages checked at 390px and 1440px
- [ ] No console errors on changed pages
- [ ] Links on changed pages work
- [ ] If checkout, delivery or access changed: tested in Stripe test mode
- [ ] If environment variables changed: set in Netlify before merging

## Release

- [ ] Merged to `main`
- [ ] Production deploy finished successfully
- [ ] Live pages checked
- [ ] Function logs checked for new errors (if functions changed)

## Recovery

- [ ] If broken: rolled back to the previous deploy in Netlify first, then fixed forward
- [ ] Incident noted in the Maintenance Log

## Record

- [ ] Changelog updated if customers will notice
- [ ] Catalog or link register updated if prices, products or links changed
- [ ] Branch deleted

## Improve on a schedule, from evidence

Continual improvement means small, regular, measured changes rather than occasional rebuilds. It joins three ideas: the ITIL® continual improvement approach, the Six Sigma DMAIC cycle for problems, and the Living IP Current of Omnidirectional Enterprise™ (your customers' use improves your IP).

## The improvement loop (Co.LLab™ adaptation)

1. **Collect:** support log, customer feedback, analytics, maintenance log, your own notes.
2. **Record:** every idea or problem goes into one Improvement Backlog (Sheet): date, source, description, phase (I–IV), Current affected, size (S/M/L), status.
3. **Decide monthly:** choose at most three items. Decide each: do now, plan for a date, or decline with a reason. Nothing stays undecided.
4. **Do:** make the change through the normal process (GitHub for the site; a new version for a product).
5. **Release and record:** note it in the product's changelog and, for customers, in a public "What changed" page or email.
6. **Check:** after a month, did the measure you expected to change, change?

## Measures worth tracking

| Area | Measure | Source |
|---|---|---|
| Sales | Product page visits → purchases | Analytics + Stripe |
| Delivery | Time from purchase to delivery; delivery failures | Function logs, support log |
| Support | Response time; issues per 100 orders; top categories | Support log |
| Satisfaction | Short survey after delivery; refund rate | Forms, Stripe |
| Membership (Model B) | Active members; cancellations per month; resource use | Your member records, Stripe |
| Website | Load time on phone; errors in function logs | Lighthouse, Netlify |

Pick three to start. A measure you never look at is not worth collecting.

## The quarterly review

Once a quarter, spend two hours on:

- The measures: what moved, what did not.
- The backlog: what was done, what is planned, what was declined.
- The Currents: is value still moving both ways on every line of your value ledger ([Economic Value Creation](doc:oe-value-creation))?
- The phases: is any phase weak? (For example strong products, weak preservation.) Plan one action per weak phase.
- Prices and offers: still right?

Record the review in the decisions log. For a stubborn problem, run a DMAIC project with [Resource 22](res:r22-dmaic-worksheet).

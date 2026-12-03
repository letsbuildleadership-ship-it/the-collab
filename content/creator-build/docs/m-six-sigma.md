## What Six Sigma is

Six Sigma is a data-driven quality improvement method developed at Motorola in the 1980s and widely adopted since. Its improvement cycle for existing processes is **DMAIC**: Define, Measure, Analyze, Improve, Control. Formal Six Sigma training and "belt" certifications are offered by many organizations; this guide is not one of them. It applies DMAIC at small-business scale.

## When to use DMAIC

Use it for a process that already exists and is not performing: deliveries fail, refunds are rising, support takes too long, checkout visitors leave. Do not use it to design something new (that is [Products & Services](doc:p3-products-services) and [Agile](doc:m-agile)).

## DMAIC in a small business

| Stage | Question | Small-business actions | Output |
|---|---|---|---|
| Define | What exactly is the problem, for whom, and what would good look like? | Write the problem statement with numbers; name the customer impact; set a goal; set the scope | Problem statement and goal |
| Measure | How often and how badly does it happen now? | Choose one measure; collect four weeks of data from Stripe, logs or the support Sheet | Baseline |
| Analyze | Why does it happen? | List causes (5 Whys; a simple cause-and-effect sketch); check each against the data | Root cause(s) |
| Improve | What change removes the cause? | Pick the simplest change; test it on a small scale; measure again | Change and new result |
| Control | How do we keep the gain? | Update the SOP; add a check to the monthly review; set an alert | Updated SOP and monitoring |

## Worked example

**Define:** 6 of 120 digital orders last month (5%) did not receive their download email; goal under 1% within two months; scope: digital products only.
**Measure:** four weeks of function logs and support tickets: 5.2% failure; most failures are customers with Outlook addresses.
**Analyze:** 5 Whys: emails landed in junk → the sending domain had no DKIM → DKIM was never set up when email moved to Workspace.
**Improve:** set up DKIM and DMARC ([Google Workspace](doc:p2-workspace)); add the download link to the thank-you page for signed-in buyers.
**Control:** monthly check that SPF, DKIM and DMARC pass; support log category "Delivery" reviewed monthly. After two months: 0.6%.

## The Co.LLab™ adaptation

**Original adaptation (Co.LLab™):** DMAIC is used as the problem-solving routine of Phase IV · Preservation, triggered from the monthly review when a measure in the [Continual Improvement](doc:p4-improvement) list misses its target. The DMAIC method itself is established public practice.

Use [Resource 22](res:r22-dmaic-worksheet) for each project.

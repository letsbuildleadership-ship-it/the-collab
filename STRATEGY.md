# The Co.LLab™ — Strategy on one page
*Enterprise analysis · marketing · commerce. Prices come from `content/pricing.json` (never hand-edit). Deep psychology/ad detail: `docs/marketing-strategy.md`.*

## 0. Governing reference — The Co.LLab™ Strategic Enterprise Architecture
Live at `pages/enterprise-architecture.html`. It governs business development, IP creation, website work, enterprise partnerships and investment materials. Descriptor: **The Co.LLab™: Building Leadership Infrastructure** — an enterprise systems development enterprise connecting leadership, talent, IP, technology and operations.

| Layer | What it is |
|---|---|
| 1 · Omnidirectional Enterprise™ | The governing economic and collaborative model; seven Currents (Collaboration, Licensing, Living IP, Infrastructure, Creative, Sponsorship [coming soon], Impact via the Founders Organization). |
| 2 · Strategic Enterprise Architecture | Five pillars: 01 Leadership & Talent Infrastructure · 02 Organizational Architecture · 03 Operational & Technology Infrastructure · 04 Intellectual Property & Knowledge Systems · 05 Enterprise Value & Legacy. Pillars are areas, **never** membership tiers or products. |
| 3 · The IV Phases™ (Four Phases of Leadership Infrastructure™) | I Foundations · II Infrastructure Planning & Management · III Internal Operating Systems · IV Preservation. Every pillar is operationalized through all four (pillar × phase matrix on the page, each cell → existing .LLab IP). Never rename. |
| 4 · Methodology integration | Systems Thinking, ITIL®, Six Sigma®, DevOps, Agile, Lean, COBIT®, OKRs, Change Management, Knowledge Management — third-party, attributed, mapped to pillar + phase; no certification or ownership claimed. |
| 5 · IP, technology & membership | Quests → Snapshot/Analysis → next step per phase → check-ins/retakes → Legacy Statement. Only describe what is implemented. |
| 6 · Enterprise value & legacy | Performance, institutional knowledge, continuity, transferability, enterprise value. |

**Commercial channels:** Membership · IP Commerce · Enterprise Engagements (delivered through Partnership™ levels as licensed IP) · Strategic Partnerships. The Founders Organization stays outside all four (not a tier, not an investment).
**Rule for new work:** tag every new product, page or offer with its pillar(s) and phase, in addition to node × phase (§2), and add it to the matrix on the architecture page when it ships.

## 1. Enterprise analysis
**What it is:** an enterprise that commercializes proprietary IP (owned by Ashley E. Clasby) as leadership infrastructure, organized by **The IV Phases™**: Foundations → Planning → Operating Systems → Preservation. Core framework: **Omnidirectional Enterprise™** (value moves in every direction between enterprises, nonprofits, communities, people, technology, capital, knowledge + IP, creators).

**Revenue model:** (1) high-ticket one-time **licenses** (Partnerships); (2) recurring **memberships** (.LLab); (3) one-time **founding purchases** that also fund partner nonprofits (Founders Organization); (4) per-product sales (IV Phases, Creator). No equity, returns or earnings are promised.

| Offer | Buyer | Role in the enterprise | Price (registry) |
|---|---|---|---|
| **Partnerships** | Owners/leaders with capital, afraid the vision fades or they're forgotten | **Lead offer**, highest value | $5,000 · $10,000 · $25,000 · $50,000, one-time |
| **.LLab** | Anyone starting out | **Marketing engine + recurring revenue**; every Partnership includes it | Free Portal → Library Card $10/mo · Membership $150/mo (or $1,500/yr) · Journal $150/yr |
| **Founders Organization** | Founders / community supporters | Community economic development; supports partner nonprofits. *Not a membership tier* | $20 · $50 · $350 · $1,000 |
| .LLab Creators™ | Creatives | Same infrastructure applied to creative IP | Product ladder on its page |
| .LLab Impact™ · Technology · Atelier™ · Co.LLab+™ | Community / ventures | Supporting or coming soon | — |

**Strengths:** owned IP, a clear 4-step system, a free front door, no-subscription clarity at the top tier. **Gaps:** no verified social proof yet; Partnership is self-serve at a high ticket, so trust must come from the page; Founders status is "being developed" (pursuing 501(c)(3)) and must stay worded that way.

## 2. Marketing strategy — one operating model
**Rule: no tactic exists outside Omnidirectional Enterprise™ × The IV Phases™.** Every ad, page, offer, email and funnel step is tagged with a **node** (who / which direction value moves: Enterprises, Nonprofits, Communities, People, Products & Services, Technology, Capital, Knowledge + IP, Creators) and a **phase** (I Foundations → awareness · II Infrastructure Planning & Management → consideration · III Internal Operating Systems → purchase · IV Preservation → retention, advocacy, legacy). `marketing/ads/index.json` carries the tags and `npm test` fails if any node or phase is uncovered.

**Positioning:** *Every company starts with a vision. Most lose it.* The Co.LLab™ is the infrastructure that defines, builds and passes it on, licensed as IP. Frame: problem → solution; threat always paired with an action; no promises, no fake scarcity.

**The funnel is the four phases:** I Free Portal + free tools (People) → II Library Card $10/mo → III Membership $150/mo (every IV Phases product) or a Partnership level (Enterprises/Capital) → IV Omnidirectional tier (lifetime, 10 seats), apprentice seats, nonprofit giving, referrals.

| Node → | Phase I · Foundations | Phase II · Infrastructure Planning & Management | Phase III · Internal Operating Systems | Phase IV · Preservation | Home page |
|---|---|---|---|---|---|
| **Enterprises** | ads 01, 09 | ad 10 | ads 08, 11 | — | Partnerships |
| **Capital** | — | ad 04 | ad 05 | ad 02 | Partnership tiers |
| **People** | ad 06 (free join) | Library Card | Membership | — | The .LLab |
| **Creators** | ad 12 | — | — | — | .LLab Creators™ |
| **Products & Services** | — | ad 03 | — | — | The .LLab Products (catalog) |
| **Knowledge + IP** | — | ad 15 | — | — | Think · Journal |
| **Technology** | — | — | ad 14 | — | Technology |
| **Communities** | — | — | — | ad 07 | Founders · Co.LLab+™ |
| **Nonprofits** | — | — | — | ad 13 | .LLab Impact™ |

**Media plan by phase:** I = cold reach (LinkedIn for owners, Meta lookalikes; Creators on image-led feeds) → II = retarget with framework and economic ads → III = conversion ads with price clarity → IV = lifetime/legacy, apprentice and nonprofit stories. **Search** captures intent (succession, legacy planning). **KPIs per phase:** I reach/CTR → II Home→free-join → III free→paid and tier mix → IV renewals, referrals, seats used.

## 3. Commerce strategy
**Ladder:** Free Portal → $10 Library Card → $150 Membership → Partner IP / Partnership. One lead offer per screen; price lists live on their own pages.
**Checkout:** Stripe Payment Links on each offer page (all verified 200); `netlify/functions` handle checkout, webhook fulfillment, account/library entitlements, seats and emails.
**After purchase:** account + Member Portal™, products licensed to keep, seats by single-use invite, memberships by term (Partnership 1/2/3 yr or lifetime), new releases while a member.
**Rules:** change prices only in `content/pricing.json` + Stripe; tests (`npm test`) guard facts and contrast; Founders and Partnership pages never cross-promote in content (shared nav only).

## 4. Next moves (highest value first)
1. Collect and publish **real proof** (testimonials, founder count/impact ledger fills automatically).
2. Add **analytics + UTM** per ad so the funnel KPIs above are measurable.
3. Capture **email** at free join and run a short nurture to the Library Card, then Membership.
4. Fill the empty matrix cells (e.g. Capital × I, Creators × III) with tested ads, and run the first test: loss frame (01) vs legacy frame (02).
5. Reword the two remaining "partnering" lines on Founders if the separation should be total.

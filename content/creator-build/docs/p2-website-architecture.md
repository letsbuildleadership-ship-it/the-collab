## Plan the site before you build it

Website architecture decides what the site must do, which pages it has, how they connect and how it looks. It is done on paper and in a spreadsheet before any code. Do it after [Step R](doc:p3-products-services), because the site exists to carry your products, services and (optionally) membership.

### Step S · Architect the website

1. **Objective:** Produce a website plan, sitemap, navigation, visual system and a decision between Model A and Model B, complete enough that the site can be built without guessing.
2. **Required information:** Business Model Worksheet; product and service catalog ([Resource 15](res:r15-product-catalog-template), [Resource 16](res:r16-service-development-template)); positioning; identity; your Currents.
3. **Required documents:** [Resource 8](res:r08-website-planning-worksheet) and [Resource 9](res:r09-sitemap-template).
4. **Recommended platform:** Google Docs and Sheets for the plan; pen and paper for page sketches. Optional: Figma for visual mock-ups.
5. **Direct application link:** https://docs.google.com · https://sheets.google.com
6. **Step-by-step instructions:**
   1. Complete [Resource 8](res:r08-website-planning-worksheet): goals, audiences, the actions each audience must be able to take, content you have, content you need.
   2. Decide Model A or Model B ([Business Models](doc:oe-business-models)). If unsure, choose A; B can be added later.
   3. List every page in [Resource 9](res:r09-sitemap-template) with its purpose, primary action and the product or content it carries. Each product or idea lives on exactly one page; other pages link to it.
   4. Design navigation: at most six top-level items; the footer carries secondary links (legal, contact, social).
   5. Sketch each page type (home, about, product category, product, service, contact, and for Model B the membership pages) as boxes: header, hero, main points, products, next links, footer.
   6. Define the visual system: colours with contrast ratios, type scale, spacing, buttons, cards, and the rule for text on photographs (always on a solid or frosted panel).
   7. Write the copy outline for each page: headline, one-paragraph promise, sections.
   8. List required legal pages: Privacy Policy, Terms of Use or Sale, Refund policy, and for Model B Membership Terms.
   9. Review the sitemap against the customer journey: can a new visitor go from the homepage to a completed purchase in three clicks or fewer?
7. **Configuration requirements:** Every page has one primary action. Navigation labels match page titles. Text meets WCAG AA contrast (4.5:1 for body text).
8. **Connections to other systems:** The sitemap becomes the folder of HTML files in GitHub (Step T); product pages link to Stripe checkout (Step U); Model B pages need sign-in (Step W).
9. **Verification procedure:** Someone unfamiliar with the business can read the sitemap and sketches and explain what the site sells and how to buy.
10. **Completion deliverable:** Completed Resources 8 and 9, page sketches, visual system and copy outlines in `04 Website / Architecture`.

**Next:** [Step T · Build the website](doc:p3-website-engineering).

## The page pattern

The Co.LLab™ uses a pattern that works for most small business sites:

1. **Header:** wordmark, navigation, sign-in (Model B).
2. **Hero:** one headline, one sentence, one primary button.
3. **The page's own points:** three to five short sections.
4. **Products or offers:** cards with name, one line, price, button.
5. **Continue:** two links to the next most useful pages.
6. **Footer:** secondary links, legal, contact, social.

Opening pages stay short. Long explanation lives on subpages linked from a "Learn more" row.

## Sitemap examples

**Model A**

| Page | Purpose | Primary action |
|---|---|---|
| Home | Promise and best offers | Shop or book |
| About | Trust: who, why | Contact or shop |
| Shop (category) | All products by category | Open a product |
| Product page (one per product) | Describe and sell one product | Buy |
| Services | Services with process and price | Book or enquire |
| Contact | Reach the business | Send message |
| Thank you | Confirm purchase, explain delivery | Download or next step |
| Privacy, Terms, Refunds | Legal | — |

**Model B adds**

| Page | Purpose | Primary action |
|---|---|---|
| Membership | Explain membership value and price | Join |
| Sign in / Join | Account access | Sign in |
| Member dashboard | The member's home | Open resources |
| Member resources | Protected library | Read or download |
| Account | Status, renewal, cancellation | Manage membership |
| Membership terms | Legal | — |

## Visual system worksheet

| Token | Value | Check |
|---|---|---|
| Background colour | ____ | |
| Text colour | ____ | Contrast with background ≥ 4.5:1 |
| Accent colour | ____ | Contrast for large text ≥ 3:1 |
| Heading typeface | ____ | |
| Body typeface | ____ | Body size at least 16px |
| Spacing unit | ____ | Multiples used consistently |
| Button style | ____ | Visible focus outline |

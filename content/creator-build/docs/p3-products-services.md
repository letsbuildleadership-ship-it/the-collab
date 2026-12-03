## Products before prices, prices before checkout

Step R turns the Phase I model into specific offers: what each product or service is, what the customer receives, how it is delivered, what it costs to deliver, its price, and which Current it serves. Only then do you create it in Stripe.

### Step R · Design the business model

1. **Objective:** Define every launch product and service precisely enough to price it, sell it, deliver it and support it.
2. **Required information:** Business Model Worksheet; research on alternatives and prices; your costs; your Currents.
3. **Required documents:** [Resource 15](res:r15-product-catalog-template) and [Resource 16](res:r16-service-development-template).
4. **Recommended platform:** Google Sheets (catalog), Google Docs (service definitions).
5. **Direct application link:** https://sheets.google.com
6. **Step-by-step instructions:**
   1. Copy the Product Catalog template into `05 Products & Services` as a Sheet.
   2. For each product, fill in: ID, name, category, one-line description, what is included, format, delivery method, license terms (personal or business use), price, cost to deliver, margin, phase or stage of the customer journey, Current, status.
   3. For each service, complete a Service Development Template: outcome, scope, inclusions, exclusions, process steps, timeline, inputs needed from the client, price model, terms, onboarding.
   4. Price each offer using three checks: value to the customer, prices of alternatives, and your cost and margin. Record the reason for each price.
   5. Decide the product architecture: entry offer (low price, fast value), core offers, premium offer, and (Model B) what membership adds.
   6. Write the refund and cancellation rule for each offer type.
   7. Make sure each offer actually exists or has a firm creation date before it is sold.
   8. Confirm sales tax treatment of each offer type with your tax professional.
7. **Configuration requirements:** Unique ID per product (used later in Stripe metadata and fulfillment); every product has a delivery method; every service has scope and exclusions.
8. **Connections to other systems:** The catalog drives the sitemap (Step S), Stripe products and prices (Step U), fulfillment (Step V) and membership contents (Step W).
9. **Verification procedure:** For each offer, a stranger can read the catalog row and say what they would get, how, when and for how much.
10. **Completion deliverable:** Completed Product Catalog and Service Development Templates in `05 Products & Services`.

**Next:** [Step S · Architect the website](doc:p2-website-architecture).

## Product architecture

| Layer | Purpose | Example |
|---|---|---|
| Free resource | Show your value; build the email list | A checklist PDF |
| Entry product | First purchase, quick result | A $20 template |
| Core products | The main work | A $100 guide; a $300 toolkit |
| Service | Done-with-you or done-for-you | A fixed-price setup session |
| Premium | Highest value, limited capacity | A three-month engagement |
| Membership (Model B) | Ongoing access and community | Library access, monthly |

Each layer should lead naturally to the next, without forcing it.

## Service architecture

Services fail when scope is vague. Every service needs:

- **Outcome:** what will be true when it is done.
- **Deliverables:** the tangible things handed over.
- **Exclusions:** what is not included, in writing.
- **Process:** the steps and who does what.
- **Timeline:** start, milestones, end.
- **Client inputs:** what you need from them and by when.
- **Change rule:** how extra requests are handled and priced.
- **Agreement:** a short written agreement or terms accepted at checkout (ask an attorney to review your standard terms).

## Licensing terms for digital products

Write, for each digital product, what the buyer may do: use it for themselves or their business; adapt it; not resell or redistribute it; not remove copyright notices. Put the terms on the product page and in your Terms of Sale, and include a short notice inside the file.

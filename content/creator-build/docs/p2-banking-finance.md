## Separate money from day one

A business account keeps business money apart from personal money. That separation makes bookkeeping and taxes simpler and, for an LLC or corporation, helps show the entity is run as a separate business.

> Banking information here is educational, not financial advice. Products, fees, eligibility and FDIC or NCUA coverage arrangements vary and change. Verify every term directly with the institution. No bank listed is a Co.LLab™ partner, and opening an account is never guaranteed.

### Step E · Establish business banking

1. **Objective:** Open a business checking account (and optionally a savings account for taxes and reserves) in the business's legal name, and connect it to bookkeeping.
2. **Required information:** Legal name, EIN, formation date and state, business address and phone, business email, ownership percentages, the industry and expected monthly deposits, and each owner's personal identity details (entered directly in the bank's secure application only).
3. **Required documents:** Formation document (Step C); EIN confirmation letter (Step D); operating agreement (often requested for LLCs); government ID for each owner with 25% or more ownership and the controlling person; trade name certificate if operating under a DBA.
4. **Recommended platform:** Compare at least three: an online business account (Novo was considered in building The Co.LLab™), a local bank or credit union, and one other online option. Use [Resource 4](res:r04-banking-comparison-worksheet).
5. **Direct application link:** Apply only on the institution's own website or in a branch. Novo: https://www.novo.co · Find a credit union: https://mapping.ncua.gov · Check an institution's FDIC status: https://banks.data.fdic.gov/bankfind-suite/bankfind
6. **Step-by-step instructions:**
   1. Fill in [Resource 4](res:r04-banking-comparison-worksheet) for three institutions: fees, minimum balances, eligibility, insurance arrangement, ACH and wire, limits, integrations, support.
   2. If the provider is a financial technology platform rather than a bank, find its partner bank on its website and confirm that bank's FDIC status in BankFind. (Example: Novo states on its site that its banking services are provided by Middlesex Federal Savings, F.A., Member FDIC. Confirm current details with Novo.)
   3. Choose one and gather the documents above as PDFs.
   4. Apply on the institution's official site. Enter personal and identity details only in the bank's secure form; never email them.
   5. Answer verification requests promptly. Approval is at the institution's discretion and can take from minutes to several days.
   6. When approved, turn on two-factor authentication, set up account alerts (large transactions, low balance) and order a debit card if needed.
   7. Open a second account or sub-account ("Tax reserve") if offered.
   8. Make the first deposit from the owner to the business and record it as an owner contribution in your books.
7. **Configuration requirements:** Account title exactly matches the legal name. Two-factor authentication on. Only authorized people have access, each with their own login (never shared). Statements set to download monthly.
8. **Connections to other systems:** Becomes the payout account in Stripe (Step U), the account linked to accounting software (Step F) and the source for paying platform subscriptions.
9. **Verification procedure:** The account shows the business legal name; a test deposit and a small payment clear; alerts arrive at the business email.
10. **Completion deliverable:** Bank account open; account opening confirmation and fee schedule saved in `02 Finance / Banking` (never store passwords or full account numbers in Drive documents); bank entry added to the Access Register in [Resource 24](res:r24-operations-checklist).

**Next:** [Step F · Establish business records](doc:p2-administration).

## What to compare

| Factor | What to ask |
|---|---|
| Fees | Monthly fee, and how to avoid it; per-transaction, ATM, wire, overdraft and cash-deposit fees |
| Minimum balances | Opening deposit and ongoing minimums |
| Eligibility | Entity types, industries and states accepted; whether non-U.S. owners are accepted |
| Insurance arrangement | Is the institution itself FDIC- or NCUA-insured, or does a partner bank hold deposits? What are the coverage limits? |
| ACH and wire | Can you send and receive ACH and domestic and international wires, and at what cost? |
| Transaction limits | Daily limits on transfers, mobile deposits and card spending |
| Cash | Can you deposit cash, and where? (Online accounts often limit this.) |
| Integrations | Connections to Stripe, accounting software and payment apps |
| Customer support | Hours, channels, and whether you can reach a person |

## Financial tracking

At launch, a simple system run every week beats complex software run never.

**Minimum system (free):**

1. A Google Sheet called "Ledger" with columns: Date, Description, Category, Money in, Money out, Account, Receipt link.
2. Every Friday, download new transactions from the bank (CSV) and paste them in. Categorize each line.
3. Save every receipt as a PDF in `02 Finance / Receipts / YYYY-MM`, and paste its link in the Ledger.
4. At month end, reconcile: the Ledger's closing balance must equal the bank statement's closing balance.

**When to move to accounting software:** when you have more than about 50 transactions a month, employees, inventory, or you need invoicing and sales tax tracking. Options are in [Banking & Financial Infrastructure](doc:t-banking).

## Payment reconciliation

Stripe pays out in batches, net of fees. Reconcile monthly: Stripe payout report total = sales − refunds − fees, and each payout must match a bank deposit. See [Payments](doc:p3-payments).

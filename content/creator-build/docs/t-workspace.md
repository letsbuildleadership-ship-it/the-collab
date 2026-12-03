## Google Workspace — Used in The Co.LLab™ build

- **What it does:** Business email on your domain plus Drive, Docs, Sheets, Forms, Calendar, Meet and an Admin console, under accounts the business owns.
- **Why useful:** One login for administration; the business, not a personal account, owns its email and files; shared drives and access controls.
- **Who needs it:** Any business that wants domain email and organized files. Solo businesses need one user to start.
- **Setup requirements:** A domain (Step G), a payment card, access to DNS to verify the domain and set up email.
- **Pricing:** https://workspace.google.com/pricing (per user per month; compare plans for shared drives and storage).
- **Alternatives:** Microsoft 365 Business (https://www.microsoft.com/microsoft-365/business); Zoho Workplace (https://www.zoho.com/workplace/).
- **Official website:** https://workspace.google.com · Admin console: https://admin.google.com

Full setup: [Google Workspace](doc:p2-workspace) and [Resource 5](res:r05-workspace-configuration-guide).

## How to configure and use each feature

### Gmail

Configure: MX, SPF, DKIM, DMARC; signature; shared addresses (support@, hello@) as Groups or aliases; labels for Customers, Orders, Billing, Vendors; filters that label Stripe and Netlify notifications. Use: templates (Settings → Advanced → Templates) for common replies; never send credentials or card data by email.

### Drive

Configure: a shared drive or business-owned top folder with the numbered structure from [Resource 6](res:r06-drive-organization-template); default sharing restricted. Use: one home per document; file the same day.

### Docs

Configure: templates for briefs, SOPs, proposals and policies (stored in `00 Admin & Build Log / Templates`). Use: version history (File → Version history) for important documents; suggestions mode for reviews.

### Sheets

Configure: Ledger, Product Catalog, Access Register, Support Log, Maintenance Log, Improvement Backlog; freeze header rows; data validation for categories. Use: one source of truth per list; link to it, do not copy it.

### Forms

Configure: intake and application forms with responses to a Sheet in the right folder; collect email; restrict to what you need; no sensitive data (no passwords, account numbers, government ID numbers). Use: service onboarding, customer surveys, event registration.

### Calendar

Configure: a "Business deadlines" calendar with every filing, renewal and tax date and reminders; appointment schedules for client bookings (available on many Workspace plans; check yours). Use: recurring maintenance events linked to their checklists.

### Meet

Configure: host controls on; admit-only for client calls. Use: client sessions, collaborator meetings; record only with participants' consent.

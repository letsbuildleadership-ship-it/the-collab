## One home for administration

Google Workspace gives the business its own accounts for email (Gmail on your domain), files (Drive), documents (Docs, Sheets, Forms), scheduling (Calendar) and meetings (Meet), owned by the business rather than a personal account. Check current plans and prices at https://workspace.google.com/pricing.

### Step H · Establish Google Workspace

1. **Objective:** Create the business's Google Workspace account on its domain and verify that the business owns the domain.
2. **Required information:** Business name, number of users, the owner's name, the domain from Step G, a current contact email, a payment card.
3. **Required documents:** None.
4. **Recommended platform:** Google Workspace (used in The Co.LLab™ build). Alternative: Microsoft 365 Business.
5. **Direct application link:** https://workspace.google.com
6. **Step-by-step instructions:**
   1. Click "Get started", enter the business name and number of employees.
   2. Choose "Yes, I have one I can use" and enter your domain.
   3. Create your administrator account (for example you@yourbusiness.com). Use a strong unique password stored in a password manager.
   4. Choose a plan and enter payment details.
   5. In the Admin console (https://admin.google.com) follow the prompt to verify the domain. Google gives you a TXT record.
   6. In Porkbun: Domain Management → your domain → DNS → add a TXT record with host blank (or @) and the value Google gave you. Save.
   7. Return to the Admin console and click Verify. If it fails, wait 15–60 minutes and try again.
   8. Turn on 2-Step Verification for the admin account (Security → Authentication → 2-Step Verification), then enforce it for all users.
   9. Add a second super administrator recovery method (recovery phone and email) so you cannot be locked out.
7. **Configuration requirements:** 2-Step Verification enforced; admin recovery info set; billing contact correct; organization name matches the legal name.
8. **Connections to other systems:** Required for Step I (email), Step J (Drive) and for signing up to GitHub, Netlify, Stripe and Claude with the business email.
9. **Verification procedure:** The Admin console shows the domain as verified, and you can sign in to Gmail at you@yourbusiness.com.
10. **Completion deliverable:** Active Workspace account; Workspace added to the Access Register; plan and billing date in `03 Technology / Accounts` (no passwords).

### Step I · Configure business email

1. **Objective:** Make domain email deliver reliably and be trusted by other mail providers.
2. **Required information:** The mailboxes and shared addresses you need (for example hello@, support@, billing@).
3. **Required documents:** None.
4. **Recommended platform:** Gmail in Google Workspace.
5. **Direct application link:** https://admin.google.com · Google's email authentication help: https://support.google.com/a/answer/174124
6. **Step-by-step instructions:**
   1. MX record: in the Admin console's Gmail setup, Google shows the MX record to add. In Porkbun add it exactly (currently a single MX record pointing to `smtp.google.com`; use what the console shows). Delete any other MX records the registrar added by default.
   2. SPF: add a TXT record at the root: `v=spf1 include:_spf.google.com ~all`. Keep only one SPF record per domain; if you later send through another service, add its include to this same record.
   3. DKIM: Admin console → Apps → Google Workspace → Gmail → Authenticate email → Generate new record (2048-bit). Add the TXT record at host `google._domainkey`. Return and click Start authentication.
   4. DMARC: add a TXT record at host `_dmarc` with `v=DMARC1; p=none; rua=mailto:dmarc@yourbusiness.com`. After a month of clean reports, consider `p=quarantine`.
   5. Create shared addresses as Google Groups or aliases (for example support@ delivering to the owner) instead of paying for extra mailboxes.
   6. Set the email signature: name, role, business name, website, and no personal phone unless you want it public.
   7. Send test emails to a Gmail and an Outlook address and check they arrive in the inbox.
7. **Configuration requirements:** Exactly one SPF record; DKIM authenticated; DMARC present; shared addresses route to someone who reads them.
8. **Connections to other systems:** This email is the owner of every platform account from now on, the reply-to on Stripe receipts (Step U) and the sender of customer emails (Step V).
9. **Verification procedure:** In a received test message in Gmail, open "Show original": SPF, DKIM and DMARC all show PASS.
10. **Completion deliverable:** Working email with authentication passing; DNS records recorded in `03 Technology / Domain / DNS records` (the record values, which are public, not passwords).

### Step J · Organize Google Drive

1. **Objective:** Create one shared, predictable folder structure so every document has an obvious home and can be found or handed over.
2. **Required information:** The functions of your business (use the template's default if unsure).
3. **Required documents:** [Resource 6](res:r06-drive-organization-template).
4. **Recommended platform:** Google Drive (shared drives are available on Business Standard and higher plans; on other plans use a top-level folder owned by the business account).
5. **Direct application link:** https://drive.google.com
6. **Step-by-step instructions:**
   1. Create a shared drive (or top-level folder) named "[Business name] Operations".
   2. Create the numbered folders from Resource 6, from `00 Admin & Build Log` to `08 Preservation`.
   3. Move every document created so far into its folder.
   4. Apply the naming rule: `YYYY-MM-DD Short description` for dated documents; `Name v1` for versioned ones.
   5. Set sharing: the business owns everything; collaborators get access to the specific folder they need.
   6. Create the Build Log and the Access Register in `00 Admin & Build Log` if you have not.
7. **Configuration requirements:** Files are owned by the business account, not personal accounts. Link sharing set to "Restricted" by default.
8. **Connections to other systems:** Claude Projects and Cowork read selected folders (Step P); Composio may connect Drive (Step Q); backups (Phase IV).
9. **Verification procedure:** Anyone you give access to can find a specific document (for example the EIN letter) in under 30 seconds.
10. **Completion deliverable:** The folder structure in place with Phase I documents filed.

**Next:** [Step K · Establish GitHub](doc:p3-website-engineering) (or Step F if not done).

## Using each Workspace tool

| Tool | Use it for | Configure |
|---|---|---|
| Gmail | Business email, shared addresses | Labels per function (Customers, Billing, Vendors); filters; signature |
| Drive | All files | Folder structure above; restricted sharing |
| Docs | Policies, procedures, briefs | Templates for recurring documents |
| Sheets | Ledger, product catalog, trackers | Protect header rows; one tab per year |
| Forms | Intake, applications, surveys | Collect only what you need; responses to a Sheet in the right folder |
| Calendar | Deadlines, appointments | A "Business deadlines" calendar with all filing and renewal dates; appointment schedules for bookings |
| Meet | Client and team calls | Default to "host must admit" for client calls |

Full click-by-click settings are in [Resource 5](res:r05-workspace-configuration-guide).

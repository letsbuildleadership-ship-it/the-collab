**Phase II · Infrastructure Planning & Management · Used in: Steps H, I and J.** A click-by-click configuration guide for a new Google Workspace account. Menu names can change; if a path differs, search the Admin console for the setting name. Google's help: support.google.com/a.

## 1 · Account and domain (Step H)

1. Sign up at https://workspace.google.com with your business name and domain.
2. Create the first admin user (you@yourdomain). Store the password in your password manager.
3. Verify the domain: copy the TXT record Google shows → add it at your registrar's DNS (host `@` or blank) → click Verify.
4. Security → Authentication → 2-Step Verification: allow, then enforce for all users after each has enrolled.
5. Account settings → Profile: organization name = legal name.
6. Billing: confirm plan, payment method and billing contact.
7. Admin recovery: set a recovery phone and email for the super admin.

## 2 · Email (Step I)

| Record | Host | Value | Notes |
|---|---|---|---|
| MX | @ | As shown in the Admin console (currently smtp.google.com, priority 1) | Remove other MX records |
| TXT (SPF) | @ | v=spf1 include:_spf.google.com ~all | Only one SPF record per domain |
| TXT (DKIM) | google._domainkey | Generated in Apps → Google Workspace → Gmail → Authenticate email | Then click Start authentication |
| TXT (DMARC) | _dmarc | v=DMARC1; p=none; rua=mailto:dmarc@yourdomain | Tighten after a month |

3. Create groups or aliases: support@, hello@, billing@ (Directory → Groups, or user → Alternate email addresses).
4. Gmail → Settings → General → Signature: name, role, business, website.
5. Gmail → Settings → Advanced → Templates: on. Save reply templates.
6. Create labels: Customers, Orders, Billing, Vendors, Platforms.
7. Create filters: messages from Stripe and Netlify → label Platforms.
8. Test: send to an outside Gmail address → open → Show original → SPF, DKIM and DMARC say PASS.

## 3 · Drive (Step J)

1. Drive → Shared drives → New (on plans that include shared drives) → "[Business] Operations". Otherwise create a top-level folder in the business account.
2. Build the folders from Resource 6.
3. Admin console → Apps → Google Workspace → Drive and Docs → Sharing settings: set the default for new files to restricted to your organization; warn when sharing outside.
4. Add members to the shared drive with the lowest role they need (Viewer, Commenter, Contributor, Content manager).

## 4 · Calendar

1. Create a calendar named "Business deadlines". Add every filing, renewal and tax date with reminders 30 and 7 days before.
2. Create recurring maintenance events (weekly, monthly, quarterly, yearly) linking to their checklists.
3. For client bookings, create an appointment schedule (Calendar → Create → Appointment schedule) if your plan includes it.

## 5 · Forms

1. Create intake and survey forms inside the right Drive folder.
2. Settings → Responses: collect email addresses; link responses to a Sheet in the same folder.
3. Never ask for passwords, payment details or government ID numbers.

## 6 · Meet

Admin console → Apps → Google Workspace → Google Meet → Safety settings: host management on; external participants admitted by host.

## 7 · Ongoing

- Quarterly: Admin console → Users → check 2-Step Verification status and remove unused users.
- Quarterly: Security → Alert center review.
- Yearly: export data with Google Takeout (admin data export) as a backup.

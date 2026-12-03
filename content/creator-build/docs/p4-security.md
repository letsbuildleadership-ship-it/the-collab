## Security in a small business

Most small business security incidents come from a few causes: reused or stolen passwords, phishing, too many people with access, leaked keys, and no backups. Each has a simple control.

| Risk | Control | Where |
|---|---|---|
| Stolen or reused passwords | Password manager; unique passwords; two-factor authentication everywhere | All accounts |
| Phishing | Check sender domains; never sign in from an email link for banking or Stripe; type the address | Email |
| Too much access | Least privilege; individual accounts; quarterly access review | Access Register |
| Leaked keys | Secrets only in Netlify environment variables; secret scanning in GitHub; rotate if exposed | GitHub, Netlify |
| Lost data | Backups on a schedule, tested | Backup plan below |
| Lost account | Recovery codes stored; a second admin or emergency access | Password manager |

## Access management

1. Every person has their own login. No shared accounts.
2. Give the lowest role that does the job (for example Stripe "Support" or "View only" for an assistant).
3. Record every account and role in the Access Register.
4. Quarterly: review the register; remove anyone who no longer needs access; confirm 2FA is on.
5. When someone leaves: remove their access the same day, rotate any shared secret they knew, transfer ownership of their files to the business account.

## Data protection

- Collect only the customer data you need. Write what you collect and why in your Privacy Policy.
- Card data stays with the payment processor; never ask customers to email card numbers.
- Do not keep customer data in personal accounts or unencrypted spreadsheets shared by link.
- Keep forms on trusted platforms; set Forms and Drive sharing to restricted.
- Know where your customers are: some laws (for example the GDPR for people in the EU/UK and several U.S. state privacy laws) give people rights over their data. Ask a privacy professional what applies to you.
- Have an incident plan: what you will do if data is exposed (contain, assess, notify where required, fix). Many states have breach notification laws.

## Backups

| What | How | How often | Test |
|---|---|---|---|
| Website code | GitHub holds full history; also download a ZIP of the repository | Every change / monthly ZIP | Restore the ZIP to a new local folder; open index.html |
| Google Workspace (Drive, Gmail) | Google Takeout export by the admin, or a backup service | Quarterly | Open three files from the export |
| Stripe data | Export customers and payments CSV | Monthly | Open the CSV |
| Member data (Model B) | Export from your data store or platform | Monthly | Count records match |
| Password manager | Its export or emergency kit, stored offline securely | Twice a year | Confirm the kit opens the vault |

Keep at least one backup copy outside the platform it came from (the 3-2-1 idea: three copies, two kinds of storage, one off-site), protected with encryption.

## Website security

- HTTPS forced (Netlify).
- Webhooks verify signatures; functions check sign-in on the server for every protected request.
- Passwords hashed with a slow algorithm (for example scrypt or bcrypt); sessions in HttpOnly, Secure cookies.
- Rate-limit sign-in and password reset where possible.
- No secrets in front-end JavaScript.
- Security headers in `netlify.toml` (for example `X-Content-Type-Options: nosniff`, `Referrer-Policy`, and a Content Security Policy once you know your script sources).

Record your controls in the [Preservation and Maintenance Plan](res:r25-preservation-plan).

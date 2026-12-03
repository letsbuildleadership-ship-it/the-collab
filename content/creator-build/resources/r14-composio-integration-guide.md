**Phase III · Internal Operating Systems · Used in: Step Q · Connect authorized applications through Composio.** Composio connects AI assistants to business apps through authorized, revocable connections. Product screens change; follow Composio's current documentation at https://docs.composio.dev for exact steps.

## 1 · Plan the connections first

| App | Why Claude needs it | Actions allowed | Read-only? | Approval needed before | Owner |
|---|---|---|---|---|---|
| Gmail | Draft replies from templates | Read labelled mail; create drafts | Drafts only | Sending | ____ |
| Google Drive | Find and create documents | Search; create in one folder | No | Deleting, sharing | ____ |
| Google Calendar | Check availability | Read events | Yes | Creating events | ____ |
| GitHub | Open issues, read code | Read; create issues | Mostly | Merging, pushing to main | ____ |
| Stripe | Look up a payment for support | Read payments and customers | Yes | Refunds, any change | ____ |
| ____ | ____ | ____ | ____ | ____ | ____ |

Connect only what is on this list.

## 2 · Set up

1. Create a Composio account with the business email (https://composio.dev). Turn on 2FA if offered. Check pricing at https://composio.dev/pricing.
2. Connect the first app: choose it in Composio → you are sent to the app's own sign-in and consent screen → review the permissions → approve. Composio does not need your password.
3. Grant the narrowest scope available.
4. Add Composio to Claude as a connector following Composio's documentation (in Claude: Settings → Connectors). Only add connectors from sources you trust.
5. Test a read: "List the five most recent files in [folder]."
6. Test a harmless write: "Create a draft email to me with the subject Test."

## 3 · Working rules

- Claude must ask before any action that sends, publishes, pays, refunds, deletes, shares or changes access.
- Never ask Claude to move money.
- Keep customer personal data requests to what support requires.
- Log significant actions in the Build Log.

## 4 · Register and review

Record each connection in the Access Register: app, scopes, date connected, purpose, how to revoke. Quarterly: remove unused connections, check scopes, confirm the connected account is still the business account.

## 5 · Revoke

To cut access: disconnect in Composio, and also remove the app authorization in the app's own security settings (for example Google Account → Security → Third-party access; GitHub → Settings → Applications).

## Verify

- [ ] Each connection performs its planned read
- [ ] A write action requires your approval
- [ ] Revoking stops access
- [ ] Access Register updated

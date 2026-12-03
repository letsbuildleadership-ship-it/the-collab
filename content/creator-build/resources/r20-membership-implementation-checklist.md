**Phase III · Internal Operating Systems · Used in: Step W and Step X (Model B).** Run in test mode with five test accounts: visitor (signed out), free account, active member, cancelled member, expired member.

## Pages

- [ ] Membership page: who it is for, benefits, price, arrangement, renewal terms before checkout
- [ ] Membership Terms page linked from the membership page and footer
- [ ] Sign in / Join page
- [ ] Member dashboard
- [ ] Account page: status, renewal or end date, manage membership, sign out
- [ ] Member help page

## Accounts

- [ ] Sign-up creates an account; verification email arrives
- [ ] Passwords stored only as hashes (never plain text)
- [ ] Session cookie is HttpOnly and Secure
- [ ] Sign-out ends the session
- [ ] Password reset email arrives; link expires; new password works; old fails
- [ ] Repeated failed sign-ins are slowed or limited

## Enrollment and status

- [ ] Join → Stripe checkout → webhook sets status active
- [ ] Welcome email sent
- [ ] Dashboard shows correct status and date
- [ ] Products bought separately remain available to the account

## Protection

- [ ] Every protected request is checked on the server
- [ ] Visitor requesting a protected resource: refused
- [ ] Free account requesting a member resource: refused
- [ ] Active member: allowed
- [ ] Protected files not reachable by direct URL

## Renewal and cancellation

- [ ] Subscription renewal updates the period (test clock or test event)
- [ ] Failed payment handled (notice to member; status rule defined)
- [ ] Cancellation in the customer portal: access continues to period end, then ends
- [ ] Fixed-term end date: member resources refused after the date; owned products kept
- [ ] Renewal notice sent before a fixed term ends

## Support

- [ ] Access-problem SOP written
- [ ] Support address on the help page and in every member email

## Results

| Test account | Expected | Actual | Pass |
|---|---|---|---|
| Visitor | Public only | ____ | ____ |
| Free account | Public + owned + free resources | ____ | ____ |
| Active member | Everything for members | ____ | ____ |
| Cancelled member | Access until period end | ____ | ____ |
| Expired member | Owned products only | ____ | ____ |

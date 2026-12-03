## Page and configuration templates

Copy these structures into your pages. Replace the bracketed text. Each template follows the page pattern: header, hero, the page's own points, offers, Continue, footer.

## H1 · Homepage

```
[Header: wordmark · menu · (Model B: Sign in)]
HERO
  Eyebrow: [category or tagline]
  Headline: [positioning promise, under 10 words]
  Sentence: [who it is for and the result]
  Button: [Shop / Book / Start here] → primary page
POINTS (3)
  [Problem you solve] · [How you solve it] · [Why you]
FEATURED OFFERS (3 cards)
  [Name] · [one line] · [price] · [View]
TRUST
  [Your story in two sentences] → About
CONTINUE
  [Link 1] · [Link 2]
[Footer: Shop · About · Contact · Privacy · Terms · Refunds · Social]
```

## P1 · Product page

```
Eyebrow: [Category]
H1: [Product name]
Sentence: [the result it gives]
Price: [$ amount] [one-time | per month]
Button: [Buy] → Stripe Payment Link
WHAT YOU GET
  - [item] - [item] - [item]
FORMAT AND DELIVERY
  [PDF, 24 pages · delivered by email within minutes]
WHO IT IS FOR / NOT FOR
LICENSE
  [Personal or business use · no resale or redistribution]
QUESTIONS (3 FAQs)
REFUND POLICY LINK
CONTINUE: [related product] · [category]
```

## S1 · Service page

```
H1: [Service name]
Outcome: [what will be true when it is done]
Price: [fixed | from $ | per hour]
Button: [Book a call | Enquire | Buy]
WHAT IS INCLUDED / NOT INCLUDED
PROCESS (numbered steps with timeline)
WHAT WE NEED FROM YOU
TERMS LINK
```

## T1 · Thank-you page

```
H1: Thank you, your order is confirmed.
What happens next: [Your download link arrives by email within 5 minutes |
  Book your first session here: [link] | Your item ships within 3 business days]
Did not receive it? Check spam, then write to support@[domain] with your order email.
Receipt: Stripe emails your receipt separately.
(No links to paid files on this page.)
```

## M1 · Membership page (Model B)

```
H1: [Membership name]
Who it is for · What members get (concrete list) · How it differs from buying products
Price and arrangement: [$/month, renews monthly until cancelled | $ for 12 months, does not renew automatically]
Button: Join → Stripe
Already a member? Sign in
Membership terms link · Cancellation explained in one sentence
```

## D1 · Member dashboard (Model B)

```
Welcome, [first name] · Status: [Active, renews DATE | Ends DATE]
Start here (3 steps for new members)
Your resources (grid)
Your purchases (products owned outright)
Account: manage membership · update email · sign out · help
```

## C1 · `netlify.toml`

```
[build]
  publish = "."

[functions]
  directory = "netlify/functions"

# Paid files are never public: serve them only through a function.
[[redirects]]
  from = "/content/paid/*"
  to = "/404"
  status = 404
  force = true

[[headers]]
  for = "/*"
  [headers.values]
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
```

## C2 · Environment variables (names only; values set in Netlify, never in GitHub)

```
STRIPE_SECRET_KEY        Stripe secret key (live)
STRIPE_WEBHOOK_SECRET    Webhook signing secret
SMTP_USER / SMTP_PASS    Sending email account and app password (if emailing from functions)
```

## Resource templates

Worksheets and catalog templates are in the [Implementation Library](doc:lib-index), including the [Sitemap Template](res:r09-sitemap-template), [Product Catalog](res:r15-product-catalog-template) and [Claude Master Instructions](res:r13-claude-master-instructions).

## A website that sells, in one afternoon

This guide takes you from nothing to a live website that takes payments and delivers your files by itself. You do not write code. You change one settings file, and the Website Starter Kit does the rest.

**[Download the Website Starter Kit](/.netlify/functions/creator-build?kit=website-starter)** (a .zip file)

1. Download and open the kit · **5 min**
2. Write your site with Claude · **30 min**
3. Put it on GitHub · **15 min**
4. Put it live with Netlify · **15 min**
5. Set up Stripe and your Buy buttons · **45 min**
6. Turn on delivery and your contact form · **15 min**
7. Run the setup check · **5 min**
8. Make one real purchase · **10 min**
9. Connect your domain · **20 min**

**Total: about 3 hours.**

Each step ends with **You should see**. If you see it, move on. If you do not, check "If something goes wrong" at the bottom.

## Before you start

Have these ready:

- **A computer** with Chrome or Edge (a laptop or Chromebook is fine). Uploading the kit to GitHub needs a computer browser; the other steps also work on a phone.
- **An email address** for your business.
- **The files you sell**, as PDFs (or other files), each under 4 MB.
- **Your bank details**, so Stripe can pay you.
- **About $12**, if you want your own domain name today (optional).

## Step 1 · Download and open the kit (5 min)

1. Click **Download the Website Starter Kit** above.
2. Open the downloaded file. On most computers, double-clicking it opens it as a folder.

**You should see:** a folder named `website-starter` with `site.json`, `START-HERE.txt`, and folders named `public`, `private-files` and `netlify`.

The only file you ever edit is **site.json**. It holds your words, prices, colors and links. Every page is built from it.

## Step 2 · Write your site with Claude (30 min)

1. Open `site.json` with any text editor (Notepad, TextEdit, or drag it into a browser tab) and copy everything in it.
2. Go to claude.ai, start a new chat, and paste this prompt, then paste the copied file where it says to:

```
I am building my business website from a starter kit. The whole site is
built from one settings file called site.json. The example is below.

1. Ask me what you need, a few questions at a time: my business name,
   what I sell and who it is for, each product and service with its price
   and what is included, my contact email, my city, my colors, and my
   refund policy.
2. Then write my complete site.json in exactly the same structure as the
   example. Keep every key name the same. Leave "stripeLink" and
   "bookingLink" empty. For each product, set "file" to a short file name
   with no spaces, ending in .pdf.
3. Give me the whole file in one block so I can copy it.

Here is the example site.json:
[PASTE THE FILE HERE]
```

Then:

- Answer Claude's questions. When it gives you the finished file, copy all of it, paste it over everything in `site.json`, and save.
- Put each file you sell into the `private-files` folder. Rename each one to match the `"file"` name Claude wrote (for example `pricing-guide.pdf`). Capital letters matter.

**You should see:** your business name near the top of `site.json`, and one file in `private-files` for each product, with names that match.

## Step 3 · Put it on GitHub (15 min)

GitHub stores your website's files. Netlify will publish from it.

1. Go to https://github.com/signup and create a free account with your business email.
2. Click the **+** at the top right, then **New repository**.
3. Name it after your business (for example `rivera-ceramics-site`), choose **Private**, and click **Create repository**.
4. On the empty repository page, click the link **uploading an existing file**.
5. Open your `website-starter` folder. Select **everything inside it** (not the folder itself) and drag it onto the GitHub page.
6. Wait until every file is listed, then click **Commit changes**.

**You should see:** `netlify`, `private-files`, `public`, `netlify.toml`, `site.json` and `START-HERE.txt` listed on your repository page.

## Step 4 · Put it live with Netlify (15 min)

Netlify publishes your site to the internet and runs the part that delivers files.

1. Go to https://app.netlify.com/signup and choose **Sign up with GitHub**.
2. Click **Add new project** (or **Add new site**), then **Import an existing project**, then **GitHub**.
3. Allow Netlify to see your repository, then click it in the list.
4. Leave every setting as Netlify fills it in. Click **Deploy**.
5. Optional: under **Project configuration**, click **Change project name** to give your free address a better name.

**You should see:** the word **Published** and an address like `rivera-ceramics.netlify.app`. Open it. Your site is live, with **Available soon** where the Buy buttons will go.

## Step 5 · Set up Stripe and your Buy buttons (45 min)

Stripe takes the payments and pays you.

1. Go to https://dashboard.stripe.com/register and create your account. Follow Stripe's steps to **activate payments** (business details and bank account). Stripe needs this before it can take real money.
2. Do steps 3 to 6 once for each product and service in your `site.json`.
3. In Stripe, open **Product catalog** and click **Create product**. Enter the same name and price as your site. Choose **One-off**. Save.
4. Open **Payment Links** and click **New**. Choose that product.
5. Open the **After payment** tab. Choose **Don't show confirmation page**, then paste the address below. Put your own Netlify address in place of `YOUR-SITE`.
6. Click **Create link**, then **Copy**. The link starts with `https://buy.stripe.com/`.

```
https://YOUR-SITE.netlify.app/thank-you.html?session_id={CHECKOUT_SESSION_ID}
```

Then, in GitHub:

- Open `site.json` and click the **pencil** icon to edit it. Paste each Stripe link between the quotation marks after `"stripeLink":` for the matching item.
- For a service, also paste your booking page (for example a Calendly link) after `"bookingLink":`.
- Click **Commit changes**. Netlify republishes your site within about a minute.

**You should see:** **Buy now** buttons on your site that open Stripe's checkout page.

## Step 6 · Turn on delivery and your contact form (15 min)

This gives your site permission to ask Stripe "did this customer pay?" so it can hand over the file. It can only read; it cannot move money.

1. In Stripe, open **Developers**, then **API keys**, then **Create restricted key**.
2. Name it `Website delivery`. Set **Checkout Sessions** to **Read** and **Payment Links** to **Read**. Leave everything else at **None**. Click **Create key** and copy it (it starts with `rk_live_`).
3. In Netlify, open **Project configuration**, then **Environment variables**, then **Add a variable**. Key: `STRIPE_SECRET_KEY`. Value: paste the key. Click **Create variable**.
4. Still in Netlify, open **Forms** and click **Enable form detection**. Then, under **Form notifications**, add an email notification so contact messages reach your inbox.
5. Open **Deploys**, click **Trigger deploy**, then **Deploy project**.

> Keep this key private. Never paste it into Claude, GitHub, an email or a message. It belongs only in Netlify.

**You should see:** a new deploy marked **Published**.

## Step 7 · Run the setup check (5 min)

1. Open `https://YOUR-SITE.netlify.app/setup-check.html`.

**You should see:** **Everything is connected**, with a green tick on every line. Any red line tells you exactly what to fix. Fix it, then refresh the page.

## Step 8 · Make one real purchase (10 min)

1. On your site, buy your lowest-priced product with your own card.
2. After paying, you land on your thank-you page. Click **Download**.
3. In Stripe, open **Payments**, click the payment, and choose **Refund**.

**You should see:** your file download on the thank-you page, and a receipt from Stripe in your email. Your shop works end to end.

## Step 9 · Connect your domain (20 min)

1. In Netlify, open **Domain management** and click **Add a domain**.
2. **If you do not own a domain yet:** search for it and buy it right there. Netlify connects it for you.
3. **If you already own one** (Porkbun, GoDaddy, Squarespace and so on): type it in, and Netlify shows four **name servers**. Sign in where you bought the domain, find **Name servers** (sometimes called DNS), and replace what is there with Netlify's four.
4. Wait. It can take anywhere from a few minutes to a few hours. Netlify turns on the padlock (HTTPS) by itself.
5. In Stripe, edit each Payment Link's **After payment** address to use your new domain instead of the `.netlify.app` one.
6. Run the setup check again at `https://YOUR-DOMAIN/setup-check.html`.

**You should see:** your site at your own domain, with a padlock in the address bar.

## Changing your site later

- **Change words, prices or colors:** in GitHub, open `site.json`, click the pencil, edit, and click **Commit changes**. Your site updates in about a minute.
- **Add a product:** ask Claude, "Add this product to my site.json," and paste your file and the details. Then make its Stripe Payment Link (Step 5) and upload its file to `private-files` in GitHub (**Add file**, then **Upload files**).
- **Not sure what you broke?** Open the setup check. It names the problem.

## If something goes wrong

- **The site shows "Almost there".** `site.json` has a typing mistake. Paste it into Claude and ask: "Fix any JSON mistakes and give me the whole file back." Paste the answer over the old file.
- **Buttons say "Available soon".** That item has no Stripe link yet. Paste its link into `"stripeLink"` (Step 5).
- **After paying, the thank-you page says it could not match the product.** The link in `site.json` is not the same as the one in Stripe. Copy it again from Stripe and paste it in.
- **After paying, there is no Download button.** Check Step 5: the After payment address must end with `?session_id={CHECKOUT_SESSION_ID}`, typed exactly.
- **The page says "The shop is not connected to Stripe yet."** Redo Step 6, then trigger a deploy.
- **The download says the file is missing.** The file name in `private-files` does not match `"file"` in `site.json`. Capital letters and spaces count.
- **A file is larger than 4 MB.** Upload it to Google Drive or Dropbox, copy its share link, and put the whole link in `"file"`. The site hands that link over only after payment.
- **The setup check page does not load.** Make sure the `netlify` folder was uploaded in Step 3, then trigger a deploy.

## What you finished

A live site on your own domain where a customer can find your products, pay, and receive the file or book the session, without you lifting a finger. When you are ready to go deeper (design, more pages, a membership), the [Website Engineering Method](doc:w-method) and [Model B](doc:w-model-b) build on this same setup.

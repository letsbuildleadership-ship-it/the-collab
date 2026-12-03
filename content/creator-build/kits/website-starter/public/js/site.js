// Website Starter Kit: builds every page from site.json.
// You do not need to edit this file. Change your words, prices and links in site.json.
(async function () {
  const main = document.getElementById('page');
  const page = main.dataset.page;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const q = new URLSearchParams(location.search);

  let site;
  try { site = await (await fetch('/site.json', { cache: 'no-store' })).json(); }
  catch (e) { main.innerHTML = '<div class="wrap hero"><h1>Almost there</h1><p class="lead">The settings file could not be read. Open <strong>/setup-check.html</strong> to see what to fix.</p></div>'; return; }

  const b = site.business || {};
  const c = site.colors || {};
  const root = document.documentElement.style;
  if (c.background) root.setProperty('--bg', c.background);
  if (c.text) root.setProperty('--text', c.text);
  if (c.accent) root.setProperty('--accent', c.accent);

  const products = site.products || [];
  const services = site.services || [];
  const all = [...products.map((p) => ({ ...p, kind: 'product' })), ...services.map((s) => ({ ...s, kind: 'service' }))];

  // Header and footer, the same on every page.
  const links = [['index.html', 'Home', 'home'], ['shop.html', 'Shop', 'shop'], ['about.html', 'About', 'about'], ['contact.html', 'Contact', 'contact']];
  document.body.insertAdjacentHTML('afterbegin', `<a class="skip" href="#page">Skip to content</a><header class="top"><div class="wrap"><a class="brand" href="index.html">${esc(b.name)}</a><nav class="menu" aria-label="Main">${links.map(([h, t, k]) => `<a href="${h}"${k === page ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav></div></header>`);
  document.body.insertAdjacentHTML('beforeend', `<footer class="bottom"><div class="wrap"><span>© ${new Date().getFullYear()} ${esc(b.name)}${b.location ? ` · ${esc(b.location)}` : ''}</span><nav aria-label="Footer"><a href="shop.html">Shop</a><a href="contact.html">Contact</a><a href="privacy.html">Privacy</a><a href="terms.html">Terms</a><a href="refunds.html">Refunds</a>${b.instagram ? `<a href="${esc(b.instagram)}" rel="noopener">Instagram</a>` : ''}</nav></div></footer>`);

  const card = (o) => `<article class="card"><h3>${esc(o.name)}</h3><p>${esc(o.oneLine)}</p><p class="price">${esc(o.price)}</p><a class="button" href="product.html?id=${encodeURIComponent(o.id)}">View</a></article>`;
  const buy = (o) => o.stripeLink
    ? `<a class="button" href="${esc(o.stripeLink)}">${o.kind === 'service' ? 'Book and pay' : 'Buy now'} · ${esc(o.price)}</a>`
    : `<span class="button" aria-disabled="true">Available soon</span>`;
  const title = (t) => { document.title = t ? `${t} · ${b.name}` : `${b.name} · ${b.tagline || ''}`; };

  const pages = {
    home() {
      const h = site.home || {};
      title('');
      return `<div class="wrap"><div class="hero"><p class="eyebrow">${esc(b.tagline)}</p><h1>${esc(h.headline)}</h1><p class="lead">${esc(h.sentence)}</p><p><a class="button" href="shop.html">${esc(h.button || 'Shop now')}</a></p></div>
        <section><div class="grid">${(h.points || []).map((p) => `<div class="card"><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></div>`).join('')}</div></section>
        <section><h2>Featured</h2><div class="grid">${all.slice(0, 3).map(card).join('')}</div></section>
        <section><h2>About ${esc(b.name)}</h2><p class="lead">${esc((site.about || {}).story)}</p><p><a class="button ghost" href="about.html">Our story</a></p></section></div>`;
    },
    shop() {
      title('Shop');
      return `<div class="wrap"><div class="hero"><p class="eyebrow">Shop</p><h1>Everything we offer</h1></div>
        ${products.length ? `<section><h2>Products</h2><div class="grid">${products.map((p) => card({ ...p, kind: 'product' })).join('')}</div></section>` : ''}
        ${services.length ? `<section><h2>Services</h2><div class="grid">${services.map((s) => card({ ...s, kind: 'service' })).join('')}</div></section>` : ''}</div>`;
    },
    product() {
      const o = all.find((x) => x.id === q.get('id'));
      if (!o) { title('Not found'); return `<div class="wrap hero"><h1>We could not find that item</h1><p><a class="button" href="shop.html">Back to the shop</a></p></div>`; }
      title(o.name);
      return `<div class="wrap"><div class="hero"><p class="eyebrow">${o.kind === 'service' ? 'Service' : 'Product'}</p><h1>${esc(o.name)}</h1><p class="lead">${esc(o.oneLine)}</p></div>
        <div class="detail"><div class="prose"><p>${esc(o.description)}</p>${(o.includes || []).length ? `<h2>What you get</h2><ul class="ticks">${o.includes.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : ''}${o.format ? `<h2>Delivery</h2><p>${esc(o.format)}</p>` : ''}</div>
        <aside class="buybox"><p class="price">${esc(o.price)}</p>${buy(o)}<p><small>Secure checkout by Stripe. ${o.kind === 'product' ? 'Your download appears right after payment.' : 'You choose your time right after payment.'}</small></p><p><small><a href="refunds.html">Refund policy</a></small></p></aside></div></div>`;
    },
    about() {
      const a = site.about || {};
      title('About');
      return `<div class="wrap prose"><div class="hero"><p class="eyebrow">About</p><h1>${esc(b.name)}</h1><p class="lead">${esc(b.description)}</p></div><section><h2>Our story</h2><p>${esc(a.story)}</p><h2>How we work</h2><p>${esc(a.approach)}</p><p><a class="button" href="contact.html">Get in touch</a></p></section></div>`;
    },
    contact() {
      title('Contact');
      document.getElementById('contact-email').innerHTML = `Or email <a href="mailto:${esc(b.email)}">${esc(b.email)}</a>.`;
      return null; // the form is already in contact.html so Netlify can find it
    },
    async thanks() {
      title('Thank you');
      const id = q.get('session_id');
      if (!id) return `<div class="wrap hero"><h1>Thank you</h1><p class="lead">Your order is confirmed. Check your email for your receipt.</p></div>`;
      main.innerHTML = `<div class="wrap hero"><h1>Thank you</h1><p class="lead">Getting your order…</p></div>`;
      let r;
      try { r = await (await fetch(`/.netlify/functions/download?session_id=${encodeURIComponent(id)}`)).json(); } catch (e) { r = { error: 'We could not reach the shop. Refresh this page in a minute.' }; }
      if (r.error) return `<div class="wrap hero"><h1>Thank you</h1><p class="lead">${esc(r.error)}</p><p>Email <a href="mailto:${esc(b.email)}">${esc(b.email)}</a> and include the email you paid with.</p></div>`;
      return `<div class="wrap prose"><div class="hero"><h1>Thank you${r.name ? `, ${esc(r.name.split(' ')[0])}` : ''}</h1><p class="lead">Your payment went through. Stripe has emailed your receipt.</p></div><section>${r.items.map((i) => `<div class="card"><h3>${esc(i.name)}</h3>${i.download ? `<a class="button" href="${esc(i.download)}">Download</a><p><small>Save it now. Bookmark this page: the link works for 30 days.</small></p>` : ''}${i.booking ? `<a class="button" href="${esc(i.booking)}" rel="noopener">Choose your time</a>` : ''}${!i.download && !i.booking ? `<p>We will email you the next step within one business day.</p>` : ''}</div>`).join('')}</section></div>`;
    },
    policy() {
      const kind = main.dataset.policy;
      const p = site.policies || {};
      const updated = p.lastUpdated ? `<p><small>Last updated ${esc(p.lastUpdated)}</small></p>` : '';
      const ask = `<p>Questions: <a href="mailto:${esc(b.email)}">${esc(b.email)}</a>.</p>`;
      const text = {
        refunds: ['Refund policy', `<p>${esc(p.refunds || 'Write your refund policy in site.json under policies → refunds.')}</p>`],
        privacy: ['Privacy', `<p>${esc(b.name)} collects only what is needed to sell to you and answer you: your name, email and order details. Payments are handled by Stripe; we never see or store your card number. Messages from the contact form are kept so we can reply. We do not sell your information. Ask us at any time to see or delete what we hold about you.</p>`],
        terms: ['Terms of sale', `<p>Prices are shown before checkout. Digital products are licensed for your own personal or business use and may not be resold or shared. Services are delivered as described on each service page. Refunds follow our <a href="refunds.html">refund policy</a>.</p>`],
      }[kind];
      title(text[0]);
      return `<div class="wrap prose"><div class="hero"><h1>${text[0]}</h1></div>${text[1]}${ask}${updated}<p><small>This page is a starting template. Have it reviewed for your state and business.</small></p></div>`;
    },
    async check() {
      title('Setup check');
      let r;
      try { r = await (await fetch('/.netlify/functions/check', { cache: 'no-store' })).json(); } catch (e) { r = null; }
      if (!r) return `<div class="wrap prose hero"><h1>Setup check</h1><ul class="check"><li class="no">The shop's functions are not running yet<span class="fix">Make sure the netlify folder was uploaded to GitHub with the rest of the kit, then in Netlify open Deploys → Trigger deploy.</span></li></ul></div>`;
      return `<div class="wrap prose"><div class="hero"><p class="eyebrow">Only you need this page</p><h1>${r.done ? 'Everything is connected' : 'Setup check'}</h1><p class="lead">${r.done ? 'Your site is ready to sell. Do one real test purchase next.' : 'Fix each red line, then refresh this page.'}</p></div><ul class="check">${r.rows.map((x) => `<li class="${x.ok ? 'ok' : 'no'}">${esc(x.label)}${x.fix ? `<span class="fix">${esc(x.fix)}</span>` : ''}</li>`).join('')}</ul></div>`;
    },
    static() { title(document.querySelector('h1').textContent); return null; },
    missing() { title('Page not found'); return `<div class="wrap hero"><h1>Page not found</h1><p><a class="button" href="index.html">Go home</a></p></div>`; },
  };

  const html = await (pages[page] || pages.missing)();
  if (html !== null) main.innerHTML = html;
})();

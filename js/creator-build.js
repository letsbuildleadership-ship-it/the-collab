// The .LLab Creator Business Build™ reader (pages/creator-build.html).
// Reads #doc=<id> and #res=<id> from the address, asks the creator-build
// function for the document (the server decides access from the sign-in
// cookie), and shows it in place of the outline. Nothing protected is in the page.
(function () {
  var API = '/.netlify/functions/creator-build';
  var reader = document.getElementById('cb-reader');
  var outline = document.getElementById('cb-outline');
  if (!reader || !outline) return;
  var state = { unlocked: false, signedIn: false, toc: null };

  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function fileUrl(id, fmt) { return API + '?resource=' + encodeURIComponent(id) + '&format=' + fmt; }
  var LABEL = { pdf: 'PDF', md: 'Editable (Markdown)', csv: 'Sheet (CSV)' };

  var lib = document.getElementById('library');
  function showOutline() {
    if (lib) lib.classList.remove('cb-reading');
    reader.hidden = true;
    reader.innerHTML = '';
    outline.hidden = false;
  }
  function showReader(html) {
    outline.hidden = true;
    reader.hidden = false;
    reader.innerHTML = html;
    if (lib) lib.classList.add('cb-reading');
    // main.js reveals .eyebrow/.subhead on scroll; content added later is shown at once.
    Array.prototype.forEach.call(reader.querySelectorAll('.eyebrow, .headline, .subhead, .display'), function (n) { n.classList.add('is-visible'); });
    reader.scrollIntoView({ behavior: 'auto', block: 'start' });
    var h = reader.querySelector('h1');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  }
  function back() { return '<p class="cb-back"><a href="#library">← All contents</a></p>'; }

  // What opens a locked section: the part that covers it (to keep), the complete collection, or Membership.
  function buyRow(parts) {
    return (parts || []).map(function (p) {
      var name = String(p.name).replace(/^The \.LLab Creator Business Build™ · /, '');
      var buy = p.payment_link
        ? '<a class="pill pill--solid" href="' + esc(p.payment_link) + '" target="_blank" rel="noopener">Buy ' + esc(name) + ' · ' + esc(p.price_display) + ' <span class="arrow">→</span></a>'
        : '<span class="pill cb-soon">' + esc(name) + ' · ' + esc(p.price_display) + ' · available soon</span>';
      return '<li>' + buy + ' <a class="cb-peek" href="all-products.html#ip-' + esc(p.key) + '">Look inside</a></li>';
    }).join('');
  }
  function lockedPanel(title, summary, parts) {
    var signedIn = state.signedIn;
    var opts = parts && parts.length ? '<ul class="cb-buy">' + buyRow(parts) + '</ul>' : '';
    return back() + '<p class="eyebrow">' + (parts && parts.length ? 'Buy this part to keep, or open it with The .LLab Membership™' : 'Included with The .LLab Membership™') + '</p><h1 class="cb-title">' + esc(title) + '</h1>' +
      (summary ? '<p class="subhead">' + esc(summary) + '</p>' : '') +
      '<div class="cb-locked"><p>' + (signedIn
        ? 'This part of The .LLab Creator Business Build™ opens with the part that covers it (licensed to keep), the complete collection, or an active The .LLab Membership™ (or the membership term of a Partnership™). Your account does not have it yet.'
        : 'This part of The .LLab Creator Business Build™ opens with the part that covers it (licensed to keep), the complete collection, or The .LLab Membership™. Already have it? Sign in to read it.') + '</p>' + opts +
      '<div class="hero-cta-row">' + (signedIn ? '' : '<a class="pill" href="login.html">Sign in <span class="arrow">→</span></a>') +
      '<a class="pill' + (opts ? '' : ' pill--solid') + '" href="products.html#membership">See The .LLab Membership™ <span class="arrow">→</span></a></div>' +
      '<p class="cb-small">Start Here is open to everyone: <a href="#doc=start-introduction">Introduction</a> · <a href="#doc=start-roadmap">Business Build Roadmap</a> · <a href="#doc=start-guardrails">Educational Use &amp; Disclosures</a>.</p></div>';
  }
  function partsForDoc(docId) {
    if (!state.toc) return [];
    var sec = state.toc.sections.filter(function (s) { return s.docs.some(function (d) { return d.id === docId; }); })[0];
    var keys = sec ? sec.parts || [] : [];
    return (state.toc.parts || []).filter(function (p) { return keys.indexOf(p.key) > -1; });
  }

  function downloads(r) {
    return '<div class="cb-dl">' + (r.formats || ['pdf']).map(function (f) {
      return '<a class="pill' + (f === 'pdf' ? ' pill--solid' : '') + '" href="' + fileUrl(r.id, f) + '" download>' + LABEL[f] + ' <span class="arrow">↓</span></a>';
    }).join('') + '</div>';
  }

  function openDoc(id) {
    reader.setAttribute('aria-busy', 'true');
    fetch(API + '?doc=' + encodeURIComponent(id), { credentials: 'same-origin' }).then(function (res) {
      return res.json().then(function (body) { return { status: res.status, body: body }; });
    }).then(function (r) {
      reader.removeAttribute('aria-busy');
      if (r.status === 401 || r.status === 403) { showReader(lockedPanel(r.body.title || 'Members only', r.body.summary, r.body.parts)); return; }
      if (r.status !== 200) { showReader(back() + '<p class="cb-locked">' + esc(r.body.error || 'This document could not be opened.') + '</p>'); return; }
      var d = r.body;
      var res = d.resources && d.resources.length ? '<aside class="cb-resources"><p class="eyebrow">Resources for this guide</p><ul>' + d.resources.map(function (x) {
        return '<li><span>' + x.number + ' · ' + esc(x.title) + '</span>' + (d.unlocked ? downloads(x) : ' <a href="#res=' + x.id + '">Members</a>') + '</li>';
      }).join('') + '</ul></aside>' : '';
      var pager = '<nav class="cb-pager" aria-label="Previous and next guide">' +
        (d.prev ? '<a href="#doc=' + d.prev.id + '"><small>Previous</small><span>← ' + esc(d.prev.title) + '</span></a>' : '<span></span>') +
        (d.next ? '<a class="cb-next" href="#doc=' + d.next.id + '"><small>Next</small><span>' + esc(d.next.title) + ' →</span></a>' : '<span></span>') + '</nav>';
      showReader(back() + '<p class="eyebrow">' + esc(d.section) + '</p><h1 class="cb-title">' + esc(d.title) + '</h1><p class="subhead cb-sum">' + esc(d.summary) + '</p>' +
        '<div class="cb-body">' + d.html + '</div>' + res + pager);
    }).catch(function () {
      reader.removeAttribute('aria-busy');
      showReader(back() + '<p class="cb-locked">The collection could not be reached. Check your connection and try again.</p>');
    });
  }

  function openRes(id) {
    var r = state.toc && state.toc.resources.filter(function (x) { return x.id === id; })[0];
    if (!r) { if (!state.toc) { loadToc().then(function () { openRes(id); }); } else showOutline(); return; }
    if (r.locked) { showReader(lockedPanel(r.title, 'Resource ' + r.number + ' · ' + r.phase + ' · ' + r.category, partsForDoc(r.doc))); return; }
    showReader(back() + '<p class="eyebrow">Resource ' + r.number + ' · ' + esc(r.category) + '</p><h1 class="cb-title">' + esc(r.title) + '</h1>' +
      '<p class="subhead cb-sum">' + esc(r.phase) + ' · used in <a href="#doc=' + r.doc + '">the guide it belongs to</a>.</p>' + downloads(r) +
      '<p class="cb-small">Worksheets never ask for passwords, account numbers or other sensitive credentials. Do not write them in.</p>');
  }

  function route() {
    var h = location.hash || '';
    var m = h.match(/^#doc=([a-z0-9-]+)$/);
    if (m) return openDoc(m[1]);
    m = h.match(/^#res=([a-z0-9-]+)$/);
    if (m) return openRes(m[1]);
    if (!reader.hidden) {
      showOutline();
      var target = h.length > 1 && document.getElementById(h.slice(1));
      if (target) target.scrollIntoView({ block: 'start' });
    }
  }

  function loadToc() {
    return fetch(API + '?toc=1', { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (t) {
      state.toc = t;
      state.unlocked = !!(t.viewer && t.viewer.unlocked);
      state.signedIn = !!(t.viewer && t.viewer.signedIn);
      var access = document.getElementById('cb-access');
      var actions = document.getElementById('cb-access-actions');
      if (state.unlocked) {
        if (access) access.textContent = t.viewer.owner && !state.signedIn ? 'Owner preview: the full collection is open.' : 'Your membership is active: the full collection and every resource are open to you.';
        if (actions) actions.innerHTML = '<a href="#doc=start-roadmap" class="pill pill--solid">Open the Roadmap <span class="arrow">→</span></a><a href="#doc=lib-index" class="pill">Implementation Library <span class="arrow">→</span></a>';
      } else if (state.signedIn && actions) {
        actions.innerHTML = '<a href="products.html#membership" class="pill pill--solid">See The .LLab Membership™ <span class="arrow">→</span></a><a href="account.html" class="pill">Member Portal™ <span class="arrow">→</span></a>';
      }
      // Each section opens on its own: mark the guides this viewer can read.
      t.sections.forEach(function (sec) {
        sec.docs.forEach(function (d) {
          var tag = document.querySelector('li[data-doc="' + d.id + '"] .cb-tag--member');
          if (tag && !d.locked) { tag.textContent = 'Open'; tag.classList.add('cb-tag--open'); }
        });
      });
      if (!state.unlocked && t.viewer && t.viewer.sections && t.viewer.sections.length && access) {
        access.textContent = 'The parts you own are open below, marked Open. Add another part, the complete collection, or The .LLab Membership™ for the rest.';
      }
    }).catch(function () {});
  }

  window.addEventListener('hashchange', route);
  loadToc().then(route);
})();

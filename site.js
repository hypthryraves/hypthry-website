/* HYPTHRY — data + interactions. Events come from the Google Sheet (see setup/google-apps-script.gs). */
(function () {
  'use strict';
  var C = window.HYPTHRY || {};
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement.getAttribute('data-root') || '';
  var page = document.documentElement.getAttribute('data-page') || 'home';
  var IMG = root + 'assets/img/';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function eventUrl(ev) { return root + 'events/event.html?id=' + encodeURIComponent(ev.id); }
  function safeUrl(u) { return /^https?:\/\//i.test(u || '') ? u : ''; }

  /* ---------- looks per format ---------- */
  var LOOKS = {
    'coffee rave': { dark: false, word: 'wordmark-ink.svg', art: 'cup', thumbBg: '#f4f0e9' },
    'rave': { dark: true, word: 'wordmark-chrome.svg', art: 'mascot', thumbBg: '#0a0a0a' },
    'boiler room': { dark: true, word: 'wordmark-bone.svg', art: 'boiler', thumbBg: '#000' },
    'movement': { dark: false, word: 'wordmark-ink.svg', art: 'smear', thumbBg: '#dcd6ca' }
  };
  function look(ev) { return LOOKS[String(ev.format || '').toLowerCase()] || LOOKS['coffee rave']; }
  function mascotSvg(cls) { var t = document.getElementById('tpl-mascot'); return t ? t.innerHTML.replace('class="m"', 'class="' + cls + '"') : ''; }

  function heroArt(ev, L) {
    if (L.art === 'cup') return '<div class="drop__hero" data-spin><img src="' + IMG + 'cup-vinyl.webp" alt="A coffee cup seen from above; the coffee is a spinning vinyl record with the HYPTHRY mascot on its label" width="1400" height="1400"></div>' +
      '<img class="float float--desk" data-depth="1.2" data-rot="-20" src="' + IMG + 'chrome-silver-1.webp" alt="" style="left:7%;top:330px;width:190px">' +
      '<img class="float float--desk" data-depth="-0.8" data-rot="30" src="' + IMG + 'chrome-irid-2.webp" alt="" style="right:6%;top:20px;width:160px">' +
      '<img class="float" data-depth="1.8" src="' + IMG + 'sparkle-single.svg" alt="" style="right:22%;top:380px;width:64px;filter:invert(1)">' +
      '<img class="float" data-depth="-1.4" src="' + IMG + 'sparkle-single.svg" alt="" style="left:24%;top:40px;width:40px;filter:invert(1)">';
    if (L.art === 'mascot') return '<img class="drop__bg" src="' + IMG + 'light-sheet-purple.webp" alt="">' + mascotSvg('drop__mascot') +
      '<img class="float float--desk" data-depth="1.4" data-rot="24" src="' + IMG + 'chrome-irid-1.webp" alt="" style="left:6%;top:300px;width:200px">' +
      '<img class="float float--desk" data-depth="-0.9" src="' + IMG + 'chrome-irid-2.webp" alt="" style="right:7%;top:10px;width:170px">' +
      '<img class="float" data-depth="2" src="' + IMG + 'sparkle-single.svg" alt="" style="right:24%;top:400px;width:56px">';
    if (L.art === 'boiler') return '<div class="drop__hero drop__hero--boiler"><img src="' + IMG + 'tunnel-white.svg" alt="" class="tunnel"><img src="' + IMG + 'mascot-contour-red.webp" alt="HYPTHRY mascot drawn in red contour lines" class="contour"></div>' +
      '<img class="float" data-depth="2" src="' + IMG + 'sparkle-single.svg" alt="" style="right:20%;top:380px;width:56px">';
    return '<div class="drop__hero drop__hero--wide"><img src="' + IMG + 'mascot-smear.webp" alt="HYPTHRY mascot with motion blur"></div>' +
      '<img class="float" data-depth="1.6" src="' + IMG + 'sparkle-single.svg" alt="" style="right:22%;top:380px;width:56px;filter:invert(1)">';
  }

  function ctaFor(ev, tiers) {
    var vis = tiers.filter(function (t) { return t.status !== 'hidden'; });
    var allSold = vis.length > 0 && vis.every(function (t) { return t.status === 'sold out'; });
    var join = root + 'index.html#join';
    if (ev.status === 'past') return { href: join, label: 'Get the next one', note: 'This drop has ended', ext: false, cls: 'is-muted' };
    if (ev.status === 'sold out' || allSold) return { href: join, label: 'Join the waitlist', note: 'Sold out', ext: false, cls: 'is-sold' };
    var url = safeUrl(ev.ticket_url);
    if (ev.status === 'on sale' && url) return { href: url, label: 'Get tickets', note: 'Secure checkout', ext: true, cls: '' };
    return { href: join, label: 'Get early access', note: 'Tickets soon · members first', ext: false, cls: '' };
  }

  function ticketbar(ev, headingTag) {
    var tiers = (ev.tiers || []).filter(function (t) { return t.status !== 'hidden'; });
    var cta = ctaFor(ev, tiers);
    var where = [ev.date, ev.time, [ev.venue, ev.area].filter(Boolean).join(', ')].filter(Boolean).join(' · ');
    var tierHtml = tiers.length ? tiers.map(function (t, i) {
      var sold = t.status === 'sold out';
      return '<button type="button" class="tier' + (sold ? ' is-sold' : '') + '" data-i="' + i + '"' + (sold ? ' disabled aria-disabled="true"' : '') + ' aria-pressed="false">' + esc(t.tier) + (sold ? ' <span>Sold out</span>' : '') + '</button>';
    }).join('') : '<span class="tb-empty">Tiers announced soon</span>';
    return '<div class="ticketbar" data-event="' + esc(ev.id) + '">' +
      '<div class="tb-card tb-event"><div class="mono">' + esc(ev.drop) + (ev.status === 'sold out' ? ' · Sold out' : '') + '</div><' + headingTag + '>' + esc(ev.name) + '</' + headingTag + '><p>' + esc(where) + '</p></div>' +
      '<div class="tb-card tb-tiers"><div class="mono" id="tl-' + esc(ev.id) + '">Select tier</div><div class="tiers" role="group" aria-labelledby="tl-' + esc(ev.id) + '">' + tierHtml + '</div></div>' +
      '<div class="tb-card tb-price"><div class="mono">Price</div><strong data-price>—</strong></div>' +
      '<a class="tb-cta ' + cta.cls + '" href="' + esc(cta.href) + '"' + (cta.ext ? ' target="_blank" rel="noopener"' : '') + '><span class="mono">' + esc(cta.note) + '</span><strong>' + esc(cta.label) + ' <span aria-hidden="true">→</span></strong></a>' +
      '</div>';
  }
  function wireTicketbar(bar, ev) {
    var tiers = (ev.tiers || []).filter(function (t) { return t.status !== 'hidden'; });
    var btns = [].slice.call(bar.querySelectorAll('.tier')); var priceEl = bar.querySelector('[data-price]');
    function pick(i) {
      btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-i') === String(i) ? 'true' : 'false'); });
      var t = tiers[i]; if (priceEl) priceEl.textContent = t ? (t.status === 'sold out' ? 'Sold out' : (t.price || '—')) : '—';
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { pick(+b.getAttribute('data-i')); }); });
    var first = -1; tiers.some(function (t, i) { if (t.status !== 'sold out') { first = i; return true; } });
    if (first < 0 && tiers.length) { if (priceEl) priceEl.textContent = 'Sold out'; } else pick(first);
  }

  function renderHero(ev, isEventPage) {
    var header = document.getElementById('hero'); var body = document.getElementById('hero-body');
    if (!header || !body || !ev) return;
    var L = look(ev);
    header.classList.toggle('is-dark', L.dark);
    document.body.classList.toggle('page-dark', L.dark && isEventPage);
    var logo = header.querySelector('.nav__logo img'); if (logo) logo.src = IMG + (L.dark ? 'logo-horizontal-bone.svg' : 'logo-horizontal-ink.svg');
    var chip = header.querySelector('.chip');
    if (chip) { chip.textContent = (isEventPage ? ev.drop + ' · ' : 'Next drop · ') + ev.format; chip.href = isEventPage ? '#details' : eventUrl(ev); }
    var metaL = esc(ev.drop) + '<br>' + esc(ev.tagline || ev.format);
    var lineup = (ev.lineup || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    var metaR = (lineup.length ? 'Lineup // ' + lineup.map(esc).join(' · ') : 'Lineup dropping soon') + '<br>' + esc(ev.area || 'Bangalore');
    body.innerHTML = (L.dark && L.art === 'mascot' ? '<img class="drop__hud" src="' + IMG + 'hud.webp" alt="">' : '') +
      '<div class="drop__stage">' +
      '<img class="drop__word" src="' + IMG + L.word + '" alt="HYPTHRY">' +
      (isEventPage ? heroArt(ev, L) : '<a class="drop__link" href="' + eventUrl(ev) + '" aria-label="' + esc(ev.name) + ' — see the drop">' + heroArt(ev, L) + '</a>') +
      '<div class="drop__meta drop__meta--l mono">' + metaL + '</div>' +
      '<div class="drop__meta drop__meta--r mono">' + metaR + '</div>' +
      '</div>' + ticketbar(ev, isEventPage ? 'h1' : 'h2');
    wireTicketbar(body.querySelector('.ticketbar'), ev);
  }

  function thumb(ev) {
    var L = look(ev);
    if (L.art === 'cup') return '<img src="' + IMG + 'cup-vinyl.webp" alt="" loading="lazy" style="width:92%;height:92%;object-fit:contain">';
    if (L.art === 'mascot') return '<img src="' + IMG + 'mascot-liquify.webp" alt="" loading="lazy" style="width:70%;height:80%;object-fit:contain">';
    if (L.art === 'boiler') return '<img src="' + IMG + 'tunnel-white.svg" alt="" loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"><img src="' + IMG + 'mascot-contour-red.webp" alt="" loading="lazy" style="position:relative;width:62%;height:70%;object-fit:contain">';
    return '<img src="' + IMG + 'mascot-smear.webp" alt="" loading="lazy" style="width:120%;max-width:none;height:70%;object-fit:contain">';
  }
  function statusPill(ev) {
    var vis = (ev.tiers || []).filter(function (t) { return t.status !== 'hidden'; });
    if (ev.status === 'sold out' || (vis.length && vis.every(function (t) { return t.status === 'sold out'; }))) return 'Sold out';
    if (ev.status === 'on sale') return 'On sale';
    if (ev.status === 'past') return 'Ended';
    return 'Announced';
  }
  function renderDrops(events) {
    var grid = document.getElementById('drops-grid'); if (!grid) return;
    var list = events.filter(function (e) { return e.status !== 'past' && e.status !== 'hidden'; });
    var sec = document.getElementById('drops'); if (sec) sec.hidden = list.length === 0;
    grid.innerHTML = list.map(function (ev) {
      var L = look(ev);
      return '<a class="fcard" href="' + eventUrl(ev) + '"><div class="fcard__art" style="background:' + L.thumbBg + ';color:' + (L.dark ? '#ede8de' : '#151515') + '">' + thumb(ev) +
        '<span class="tag mono">' + esc(statusPill(ev)) + '</span></div><div class="mono" style="color:var(--muted)">' + esc(ev.drop) + ' · ' + esc(ev.format) + '</div><h3>' + esc(ev.name) + '</h3><p>' +
        esc([ev.date, ev.venue].filter(Boolean).join(' · ')) + '</p></a>';
    }).join('');
  }
  function renderFormats(events) {
    document.querySelectorAll('[data-format]').forEach(function (card) {
      var f = card.getAttribute('data-format').toLowerCase();
      var ev = events.filter(function (e) { return String(e.format).toLowerCase() === f && e.status !== 'past' && e.status !== 'hidden'; })[0];
      var tag = card.querySelector('.tag');
      if (ev) { card.href = eventUrl(ev); if (tag) tag.textContent = ev.drop + ' · ' + statusPill(ev); }
      else { card.href = root + 'index.html#join'; if (tag) tag.textContent = f === 'movement' ? 'TBA' : 'Coming soon'; }
    });
  }
  function renderTicker(featured) {
    var tr = document.querySelector('.ticker__track'); if (!tr || !featured) return;
    var s = ['A higher frequency', 'Bangalore', 'Next drop: ' + featured.name, 'Raves', 'Coffee raves', 'Boiler rooms', 'Good times'].join(' · ') + ' · ';
    tr.textContent = new Array(7).join(s);
  }
  function renderDetails(ev) {
    var set = function (id, html) { var el = document.getElementById(id); if (el) el.innerHTML = html; };
    set('ev-when', esc(ev.date || 'Date dropping soon') + (ev.time ? '<br>' + esc(ev.time) : ''));
    set('ev-where', esc(ev.venue || 'Venue dropping soon') + (ev.area ? '<br>' + esc(ev.area) : ''));
    set('ev-info', esc(ev.info || 'More details soon'));
    var lineup = (ev.lineup || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
    set('ev-lineup', lineup.length ? lineup.map(esc).join('<br>') : 'Dropping<br>soon');
    set('ev-tagline', esc(ev.tagline || ''));
    document.title = ev.name + ' — HYPTHRY';
  }

  /* ---------- data: cache → fallback first, then live sheet ---------- */
  var lastJson = '';
  function apply(data) {
    var events = (data && data.events || []).filter(function (e) { return e && e.id && e.status !== 'hidden'; });
    if (!events.length) return;
    var visible = events.filter(function (e) { return e.status !== 'past'; });
    var featured = visible.filter(function (e) { return e.featured === 'yes'; })[0] || visible[0] || events[0];
    if (page === 'event') {
      var m = location.search.match(/[?&]id=([^&]+)/); var id = m ? decodeURIComponent(m[1]) : '';
      var ev = events.filter(function (e) { return e.id === id; })[0] || featured;
      renderHero(ev, true); renderDetails(ev); renderTicker(ev);
    } else if (page === 'home') {
      renderHero(featured, false); renderDrops(events); renderFormats(events); renderTicker(featured);
    } else { renderFormats(events); }
  }
  function store(json) { try { localStorage.setItem('hy-events', json); } catch (_) {} }
  function cached() { try { return localStorage.getItem('hy-events'); } catch (_) { return null; } }
  var first = cached();
  if (first) { try { apply(JSON.parse(first)); lastJson = first; } catch (_) { first = null; } }
  if (!first) apply(C.FALLBACK);
  if (C.SIGNUP_ENDPOINT && window.fetch) {
    var ctl = window.AbortController ? new AbortController() : null;
    var to = setTimeout(function () { if (ctl) ctl.abort(); }, 8000);
    fetch(C.SIGNUP_ENDPOINT + '?events=1', ctl ? { signal: ctl.signal } : {})
      .then(function (r) { return r.text(); })
      .then(function (txt) {
        clearTimeout(to); var d = JSON.parse(txt);
        if (d && d.events && d.events.length) { var j = JSON.stringify({ events: d.events }); if (j !== lastJson) { lastJson = j; store(j); apply(d); } }
      })
      .catch(function () { /* keep cached / fallback */ });
  }

  /* ---------- config-driven links ---------- */
  document.querySelectorAll('[data-link]').forEach(function (a) {
    var key = a.getAttribute('data-link');
    if (key === 'whatsapp') { if (C.WHATSAPP_URL) { a.href = C.WHATSAPP_URL; a.target = '_blank'; a.rel = 'noopener'; } else { a.href = root + 'index.html#join'; } }
    if (key === 'instagram' && C.INSTAGRAM_URL) { a.href = C.INSTAGRAM_URL; a.target = '_blank'; a.rel = 'noopener'; }
    if (key === 'email' && C.CONTACT_EMAIL) { a.href = 'mailto:' + C.CONTACT_EMAIL; a.textContent = C.CONTACT_EMAIL; }
  });

  /* ---------- mobile menu ---------- */
  var menuBtn = document.querySelector('.nav__menu');
  if (menuBtn) menuBtn.addEventListener('click', function () {
    var nav = menuBtn.closest('.nav'); var open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  /* ---------- parallax floats, vinyl spin, mascot eyes (query live: hero re-renders) ---------- */
  var mx = 0, my = 0, sy = window.scrollY, ticking = false;
  function frame() {
    ticking = false;
    document.querySelectorAll('[data-depth]').forEach(function (el) {
      var d = parseFloat(el.getAttribute('data-depth')); var r = el.getAttribute('data-rot') || 0;
      el.style.transform = 'translate(' + (mx * d * 30).toFixed(1) + 'px,' + (my * d * 20 - sy * d * 0.25).toFixed(1) + 'px) rotate(' + r + 'deg)';
    });
    var spin = document.querySelector('[data-spin]');
    if (spin) spin.style.transform = 'translateX(-50%) rotate(' + (-12 + sy * 0.25).toFixed(1) + 'deg)';
  }
  function ask() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  function look2(x, y) {
    var m = document.querySelector('.drop__mascot'); if (!m) return;
    var eyes = m.querySelector('.eyes'); var r = m.getBoundingClientRect();
    var cx = r.left + r.width / 2, cy = r.top + r.height * .58;
    var dx = Math.max(-1, Math.min(1, (x - cx) / (window.innerWidth / 2))), dy = Math.max(-1, Math.min(1, (y - cy) / (window.innerHeight / 2)));
    eyes.setAttribute('transform', 'translate(' + (dx * 34).toFixed(1) + ' ' + (dy * 22).toFixed(1) + ')');
  }
  if (!reduce) {
    window.addEventListener('mousemove', function (e) { mx = e.clientX / window.innerWidth - .5; my = e.clientY / window.innerHeight - .5; ask(); look2(e.clientX, e.clientY); });
    window.addEventListener('scroll', function () { sy = window.scrollY; ask(); }, { passive: true });
    window.addEventListener('touchmove', function (e) { var t = e.touches[0]; if (t) look2(t.clientX, t.clientY); }, { passive: true });
    if (!window.matchMedia('(hover: hover)').matches) {
      (function wander(t) { var m = document.querySelector('.drop__mascot .eyes'); if (m) { var s = t / 1000; m.setAttribute('transform', 'translate(' + (Math.sin(s * .9) * 26).toFixed(1) + ' ' + (Math.sin(s * 1.7) * 10).toFixed(1) + ')'); } requestAnimationFrame(wander); })(0);
    }
    frame();
  }

  /* ---------- signal-band page transitions ---------- */
  var wipe = document.createElement('div'); wipe.className = 'wipe'; wipe.setAttribute('aria-hidden', 'true');
  var band = document.createElement('img'); band.src = IMG + 'band-violet.webp'; band.alt = ''; wipe.appendChild(band);
  document.body.appendChild(wipe);
  var arrived = false; try { arrived = !!sessionStorage.getItem('hy-wipe'); sessionStorage.removeItem('hy-wipe'); } catch (_) {}
  if (!reduce && arrived) { wipe.className = 'wipe out'; setTimeout(function () { wipe.className = 'wipe'; }, 600); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a || reduce || e.defaultPrevented) return;
    var href = a.getAttribute('href') || '';
    if (a.target === '_blank' || href.charAt(0) === '#' || (href.indexOf('#') > -1 && a.pathname === location.pathname) || /^(mailto|tel|https?):/.test(href) || e.metaKey || e.ctrlKey) return;
    e.preventDefault(); try { sessionStorage.setItem('hy-wipe', '1'); } catch (_) {}
    wipe.className = 'wipe in'; setTimeout(function () { location.href = a.href; }, 430);
  });

  /* ---------- forms ---------- */
  function post(data) { return fetch(C.SIGNUP_ENDPOINT, { method: 'POST', mode: 'no-cors', body: data }); }
  var form = document.querySelector('#join-form');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var status = form.querySelector('.status'); var btn = form.querySelector('button[type=submit]');
    var fd = new FormData(form); if (fd.get('company')) return;
    var email = (fd.get('email') || '').trim(), wa = (fd.get('whatsapp') || '').trim();
    status.className = 'status';
    if (!email && !wa) { status.textContent = 'Add an email or a WhatsApp number so we can reach you.'; status.className = 'status err'; return; }
    if (!form.querySelector('[name=consent]').checked) { status.textContent = 'Tick the box so we can message you about drops.'; status.className = 'status err'; return; }
    if (!C.SIGNUP_ENDPOINT) { status.textContent = 'Sign-ups open very soon — follow us on Instagram meanwhile.'; status.className = 'status err'; return; }
    var data = new URLSearchParams();
    data.append('name', fd.get('name') || ''); data.append('email', email); data.append('whatsapp', wa);
    data.append('interests', fd.getAll('interests').join(', ')); data.append('page', location.pathname + location.search);
    btn.disabled = true; btn.textContent = 'Tuning in…';
    post(data).then(function () { form.reset(); status.textContent = "You're on the frequency. We'll be in touch before anyone else."; status.className = 'status ok'; })
      .catch(function () { status.textContent = 'Something glitched — try again in a minute.'; status.className = 'status err'; })
      .then(function () { btn.disabled = false; btn.textContent = 'Get early access'; });
  });
  var pform = document.querySelector('#partner-form');
  if (pform) {
    var line = pform.querySelector('[data-contact-line]'); if (line && C.CONTACT_EMAIL) line.textContent = 'Or email us: ' + C.CONTACT_EMAIL;
    pform.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = pform.querySelector('.status'); var btn = pform.querySelector('button[type=submit]');
      var fd = new FormData(pform); if (fd.get('company')) return;
      var name = (fd.get('name') || '').trim(), org = (fd.get('org') || '').trim(), email = (fd.get('email') || '').trim(), wa = (fd.get('whatsapp') || '').trim();
      status.className = 'status';
      if (!name || !org) { status.textContent = 'Add your name and the venue or company name.'; status.className = 'status err'; return; }
      if (!email && !wa) { status.textContent = 'Add an email or a phone number so we can reply.'; status.className = 'status err'; return; }
      if (!C.SIGNUP_ENDPOINT) { status.textContent = 'Enquiries open soon — email ' + (C.CONTACT_EMAIL || 'us') + ' meanwhile.'; status.className = 'status err'; return; }
      var data = new URLSearchParams(); data.append('form', 'partner');
      ['name', 'org', 'kind', 'area', 'message'].forEach(function (k) { data.append(k, fd.get(k) || ''); });
      data.append('email', email); data.append('whatsapp', wa);
      btn.disabled = true; btn.textContent = 'Sending…';
      post(data).then(function () { pform.reset(); status.textContent = "Thanks — we've got it and will be in touch soon."; status.className = 'status ok'; })
        .catch(function () { status.textContent = 'Something glitched — try again in a minute.'; status.className = 'status err'; })
        .then(function () { btn.disabled = false; btn.textContent = 'Send enquiry'; });
    });
  }
})();

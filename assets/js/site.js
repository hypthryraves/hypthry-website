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
  function $(id) { return document.getElementById(id); }
  function visibleTiers(ev) { return (ev.tiers || []).filter(function (t) { return t.status !== 'hidden'; }); }
  function lineupOf(ev) { return (ev.lineup || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean); }

  /* ---------- artwork per format: Rave = lasers · Boiler Room = live camera · Movement = speed trails (old 'Coffee Rave' rows count as Rave) ---------- */
  var ART = { 'rave': 'rave', 'coffee rave': 'rave', 'boiler room': 'boiler', 'movement': 'movement' };
  function artKey(ev) { return ART[String(ev && ev.format || '').toLowerCase()] || 'rave'; }
  function art(ev, size) { return IMG + artKey(ev) + '-' + size + '.webp'; }
  function setHeroArt(ev) {
    var pic = document.querySelector('#hero .hero__art'); if (!pic || !ev) return;
    var src = pic.querySelector('source'), img = pic.querySelector('img');
    if (src) src.srcset = art(ev, 'tall');
    if (img) img.src = art(ev, 'wide');
  }
  var BEAMS = '<div class="beams beams--sweep" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span></div>';

  /* ---------- status + call to action ---------- */
  function allSold(ev) { var v = visibleTiers(ev); return v.length > 0 && v.every(function (t) { return t.status === 'sold out'; }); }
  function statusPill(ev) {
    if (ev.status === 'sold out' || allSold(ev)) return 'Sold out';
    if (ev.status === 'on sale') return 'On sale';
    if (ev.status === 'past') return 'Ended';
    return 'Announced';
  }
  function ctaFor(ev) {
    var join = root + 'index.html#join';
    if (ev.status === 'past') return { href: join, label: 'Get the next one', note: 'This drop has ended', ext: false, cls: 'is-muted' };
    if (ev.status === 'sold out' || allSold(ev)) return { href: join, label: 'Join the waitlist', note: 'Sold out', ext: false, cls: 'is-sold' };
    if (ev.status === 'on sale') {
      var url = safeUrl(ev.ticket_url);
      if (url) return { href: url, label: 'Get passes', note: 'Secure checkout', ext: true, cls: '' };
      var dm = safeUrl(C.DM_URL) || safeUrl(C.INSTAGRAM_URL);
      if (dm) return { href: dm, label: 'DM to book', note: 'Passes in our DMs', ext: true, cls: '' };
    }
    return { href: join, label: 'Get early access', note: 'Passes soon · members first', ext: false, cls: '' };
  }
  function ctaLink(cta) {
    return '<a class="cta ' + cta.cls + '" href="' + esc(cta.href) + '"' + (cta.ext ? ' target="_blank" rel="noopener"' : '') + '><strong>' + esc(cta.label) + '</strong><span>' + esc(cta.note) + ' →</span></a>';
  }

  /* ---------- passes (tiers + price + button) ---------- */
  function ticketsHtml(ev) {
    var tiers = visibleTiers(ev);
    var tierHtml = tiers.length ? tiers.map(function (t, i) {
      var sold = t.status === 'sold out';
      return '<button type="button" class="tier' + (sold ? ' is-sold' : '') + '" data-i="' + i + '"' + (sold ? ' disabled aria-disabled="true"' : '') + ' aria-pressed="false">' + esc(t.tier) + ' <small>' + (sold ? 'Sold out' : esc(t.price || '')) + '</small></button>';
    }).join('') : '<span class="tb-empty">Passes announced soon</span>';
    return '<div class="tickets" data-event="' + esc(ev.id) + '">' +
      '<div class="tickets__top"><div><div class="mono" style="color:var(--muted)" id="tl-' + esc(ev.id) + '">Choose your pass</div></div><div class="tickets__price" data-price aria-live="polite">—</div></div>' +
      '<div class="tiers" role="group" aria-labelledby="tl-' + esc(ev.id) + '">' + tierHtml + '</div>' +
      ctaLink(ctaFor(ev)) + '</div>';
  }
  function wireTickets(box, ev) {
    if (!box) return;
    var tiers = visibleTiers(ev);
    var btns = [].slice.call(box.querySelectorAll('.tier')); var priceEl = box.querySelector('[data-price]');
    function pick(i) {
      btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-i') === String(i) ? 'true' : 'false'); });
      var t = tiers[i]; if (priceEl) priceEl.textContent = t ? (t.status === 'sold out' ? 'Sold out' : (t.price || '—')) : '—';
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { pick(+b.getAttribute('data-i')); }); });
    var first = -1; tiers.some(function (t, i) { if (t.status !== 'sold out') { first = i; return true; } });
    if (first < 0) { if (priceEl) priceEl.textContent = tiers.length ? 'Sold out' : ''; } else pick(first);
  }

  /* ---------- home ---------- */
  function featureHtml(ev) {
    var when = [ev.date, ev.time].filter(Boolean).join(' · ') || 'Date dropping soon';
    var where = [ev.venue, ev.area].filter(Boolean).join(', ') || 'Venue dropping soon';
    var lineup = lineupOf(ev);
    return '<article class="feature">' +
      '<a class="feature__art" href="' + eventUrl(ev) + '" aria-label="' + esc(ev.name) + ': see the drop"><img src="' + art(ev, 'card') + '" alt="' + esc(ev.name) + ' artwork: the HYPTHRY mascot" loading="lazy"><img class="feature__logo" src="' + IMG + 'logo-line.svg" alt=""><span class="feature__date mono"><span>' + esc(ev.drop || ev.format) + '</span><span>' + esc(ev.date || '') + '</span></span></a>' +
      '<div class="feature__body">' + BEAMS +
      '<div class="mono feature__kicker">' + esc([ev.drop, ev.format].filter(Boolean).join(' · ')) + '</div>' +
      '<h3 class="display feature__name">' + esc(ev.name) + '</h3>' +
      (ev.tagline ? '<p class="feature__tag">' + esc(ev.tagline) + '</p>' : '') +
      '<dl class="facts"><div><dt>When</dt><dd>' + esc(when) + '</dd></div><div><dt>Where</dt><dd>' + esc(where) + '</dd></div>' +
      '<div><dt>Lineup</dt><dd>' + (lineup.length ? lineup.map(esc).join(' · ') : 'Dropping soon') + '</dd></div>' +
      (ev.info ? '<div><dt>Good to know</dt><dd>' + esc(ev.info) + '</dd></div>' : '') + '</dl>' +
      ticketsHtml(ev) +
      '<a class="more" href="' + eventUrl(ev) + '">Full details →</a>' +
      '</div></article>';
  }
  function cardHtml(ev) {
    var live = ev.status === 'on sale' && !allSold(ev);
    return '<a class="card' + (live ? ' is-live' : '') + '" href="' + eventUrl(ev) + '"><div class="card__art"><img src="' + art(ev, 'card') + '" alt="" loading="lazy"><span class="tag mono">' + esc(statusPill(ev)) + '</span></div>' +
      '<div class="card__body"><div class="mono">' + esc([ev.drop, ev.format].filter(Boolean).join(' · ')) + '</div><h3>' + esc(ev.name) + '</h3><p>' + esc([ev.date, ev.venue].filter(Boolean).join(' · ')) + '</p></div></a>';
  }
  /* ---------- recap (past events) ----------
     Sheet columns on the event row (all optional): recap_video, recap_poster, recap_photos (links separated by commas
     or new lines; Google Drive file links work if the file is shared "Anyone with the link"), drive_url, recap_note. */
  function mediaUrl(u) { u = String(u || '').trim(); if (/^https?:\/\//i.test(u)) return u; if (/^assets\/[\w\-./]+$/.test(u)) return root + u; return ''; }
  function driveId(u) { var m = String(u || '').match(/(?:\/d\/|[?&]id=)([\w-]{20,})/); return m ? m[1] : ''; }
  function photoSrc(u) { var id = driveId(u); return id ? 'https://drive.google.com/thumbnail?id=' + id + '&sz=w1200' : mediaUrl(u); }
  function photoHref(u) { var id = driveId(u); return id ? 'https://drive.google.com/file/d/' + id + '/view' : mediaUrl(u); }
  function recapOf(ev) {
    var photos = String(ev.recap_photos || '').split(/[\n,]+/).map(function (x) { return x.trim(); }).filter(function (x) { return photoSrc(x); }).slice(0, 9);
    return { video: mediaUrl(ev.recap_video), poster: mediaUrl(ev.recap_poster), photos: photos, drive: safeUrl(ev.drive_url), note: ev.recap_note || '' };
  }
  function hasRecap(ev) { var r = recapOf(ev); return !!(r.video || r.photos.length || r.drive); }
  function recapMediaHtml(ev) {
    var r = recapOf(ev);
    return (r.video ? '<div class="recap__video"><video src="' + esc(r.video) + '"' + (r.poster ? ' poster="' + esc(r.poster) + '"' : '') + ' muted loop playsinline autoplay preload="metadata" aria-label="' + esc(ev.name) + ' recap video"></video><button class="recap__sound mono" type="button" aria-pressed="false">Sound on</button></div>' : '') +
      (r.photos.length ? '<div class="recap__grid">' + r.photos.map(function (u, i) { return '<a href="' + esc(photoHref(u)) + '" target="_blank" rel="noopener"><img src="' + esc(photoSrc(u)) + '" alt="' + esc(ev.name) + ' photo ' + (i + 1) + '" loading="lazy"></a>'; }).join('') + '</div>' : '');
  }
  function recapActionsHtml(ev) {
    var r = recapOf(ev);
    return '<div class="btns">' + (r.drive ? '<a class="btn btn--fill" href="' + esc(r.drive) + '" target="_blank" rel="noopener">Drop your pics &amp; videos</a>' : '') +
      '<a class="btn" href="' + root + 'past.html">All past events</a><a class="btn" href="' + root + 'index.html#join">Get the next one</a></div>' +
      (r.drive ? '<p class="recap__hint">Shot something at ' + esc(ev.name) + '? Upload it to our shared Drive and we\'ll repost the best.</p>' : '');
  }
  function recapHtml(ev) {
    var r = recapOf(ev);
    var when = [ev.date, ev.time].filter(Boolean).join(' · '), where = [ev.venue, ev.area].filter(Boolean).join(', ');
    return '<article class="feature recap">' +
      '<div class="recap__media">' + recapMediaHtml(ev) + '</div>' +
      '<div class="feature__body">' + BEAMS +
      '<div class="mono feature__kicker">' + esc([ev.drop, 'Complete'].filter(Boolean).join(' · ')) + '</div>' +
      '<h3 class="display feature__name">' + esc(ev.name) + '</h3>' +
      '<p class="feature__tag">' + esc(r.note || 'Thank you for being there.') + '</p>' +
      '<dl class="facts"><div><dt>When</dt><dd>' + esc(when || '—') + '</dd></div><div><dt>Where</dt><dd>' + esc(where || '—') + '</dd></div></dl>' +
      recapActionsHtml(ev) +
      '<a class="more" href="' + eventUrl(ev) + '">The night →</a>' +
      '</div></article>';
  }
  function wireRecap(box) {
    if (!box) return;
    box.querySelectorAll('.recap__video').forEach(function (w) {
      var v = w.querySelector('video'), b = w.querySelector('.recap__sound');
      if (reduce) { v.removeAttribute('autoplay'); v.pause(); v.controls = true; }
      if (b) b.addEventListener('click', function () { v.muted = !v.muted; if (!v.muted) { v.play(); } b.setAttribute('aria-pressed', v.muted ? 'false' : 'true'); b.textContent = v.muted ? 'Sound on' : 'Sound off'; });
    });
  }
  function renderHome(events, featured) {
    setHeroArt(featured);
    var nx = $('next-drop');
    if (nx && featured) {
      nx.href = eventUrl(featured);
      $('next-name').textContent = featured.name;
      $('next-meta').textContent = [featured.date, featured.venue].filter(Boolean).join(' · ') || statusPill(featured);
      nx.querySelector('.mono').textContent = statusPill(featured) === 'On sale' ? 'On sale now' : 'Next drop';
    }
    var chip = document.querySelector('.nav .chip'); if (chip && featured) { chip.textContent = 'Next drop'; chip.href = eventUrl(featured); }
    var list = events.filter(function (e) { return e.status !== 'past' && e.status !== 'hidden'; });
    var last = events.filter(function (e) { return e.status === 'past' && hasRecap(e); })[0];
    var dp = document.querySelector('#drops [data-k="drops_text"]'), rl0 = document.querySelector('.rail a[data-sec="drops"] .rail__l');
    if (dp && dp.getAttribute('data-orig') === null) dp.setAttribute('data-orig', dp.textContent);
    if (!list.length && last) { renderRecapHome(last); return; }
    if (dp && !(SITE && SITE.drops_text)) dp.textContent = dp.getAttribute('data-orig');
    if (rl0) rl0.textContent = 'Drop';
    var sec = $('drops'); if (sec) sec.hidden = list.length === 0;
    var title = $('drops-title');
    if (title && featured) title.textContent = statusPill(featured) === 'On sale' ? 'On sale now.' : statusPill(featured) === 'Sold out' ? 'Sold out. Next one soon.' : 'Next drop.';
    var feat = $('feature');
    if (feat && featured) { feat.innerHTML = featureHtml(featured); wireTickets(feat.querySelector('.tickets'), featured); }
    var grid = $('drops-grid');
    if (grid) { var rest = list.filter(function (e) { return !featured || e.id !== featured.id; }); grid.innerHTML = rest.map(cardHtml).join(''); grid.hidden = !rest.length; }
  }
  function renderRecapHome(ev) {
    var nx = $('next-drop');
    if (nx) { nx.href = '#drops'; $('next-name').textContent = ev.name; $('next-meta').textContent = 'Watch the recap'; nx.querySelector('.mono').textContent = (ev.drop ? ev.drop + ' · ' : '') + 'Complete'; }
    var chip = document.querySelector('.nav .chip'); if (chip) { chip.textContent = 'Recap'; chip.href = '#drops'; }
    var sec = $('drops'); if (sec) sec.hidden = false;
    var title = $('drops-title'); if (title) title.textContent = (ev.drop ? ev.drop + ' · ' : '') + 'Complete.';
    var p = document.querySelector('#drops [data-k="drops_text"]'); if (p && !(SITE && SITE.drops_text)) p.textContent = 'Our first night is done. Thank you for coming. Next drop soon: join to hear first.';
    var feat = $('feature'); if (feat) { feat.innerHTML = recapHtml(ev); wireRecap(feat); }
    var grid = $('drops-grid'); if (grid) { grid.innerHTML = ''; grid.hidden = true; }
    var rl = document.querySelector('.rail a[data-sec="drops"] .rail__l'); if (rl) rl.textContent = 'Recap';
  }
  function renderFormats(events) {
    document.querySelectorAll('[data-format]').forEach(function (card) {
      var f = card.getAttribute('data-format').toLowerCase();
      var ev = events.filter(function (e) { return artKey(e) === artKey({ format: f }) && e.status !== 'past' && e.status !== 'hidden'; })[0];
      var tag = card.querySelector('.tag');
      if (ev) {
        card.href = eventUrl(ev);
        if (tag) tag.textContent = statusPill(ev) === 'On sale' ? 'Live · ' + (ev.date || 'on sale') : statusPill(ev);
        card.classList.toggle('is-live', statusPill(ev) === 'On sale');
      } else { card.href = root + 'index.html#join'; card.classList.remove('is-live'); if (tag) tag.textContent = f === 'movement' ? 'In the works' : 'Coming soon'; }
    });
  }
  function renderTicker(ev) {
    var tr = document.querySelector('.ticker__track'); if (!tr || !ev) return;
    var s = ['A higher frequency', 'Bengaluru', (ev.status === 'past' ? (ev.drop ? ev.drop + ': ' : '') + ev.name + ', thank you' : 'Next drop: ' + ev.name), 'Raves', 'Boiler rooms', 'Movement', 'Good times'].join(' · ') + ' · ';
    tr.textContent = new Array(7).join(s);
  }

  /* ---------- event page ---------- */
  function renderEvent(ev) {
    setHeroArt(ev);
    var set = function (id, html) { var el = $(id); if (el) el.innerHTML = html; };
    var when = [ev.date, ev.time].filter(Boolean);
    set('ev-kicker', esc([ev.drop, ev.format].filter(Boolean).join(' · ')));
    set('ev-name', esc(ev.name));
    set('ev-tag', esc(ev.tagline || ''));
    set('ev-side', '<p>' + esc(when.join(' · ') || 'Date dropping soon') + '<br>' + esc([ev.venue, ev.area].filter(Boolean).join(', ') || 'Venue dropping soon') + '</p><div class="btns"><a class="btn btn--fill" href="#passes">' + (statusPill(ev) === 'On sale' ? 'Get passes' : 'Passes') + '</a><a class="btn" href="#details">Details</a></div>');
    set('ev-when', esc(ev.date || 'Date dropping soon') + (ev.time ? '<br>' + esc(ev.time) : ''));
    set('ev-where', esc(ev.venue || 'Venue dropping soon') + (ev.area ? '<br>' + esc(ev.area) : ''));
    set('ev-info', esc(ev.info || 'More details soon'));
    var lineup = lineupOf(ev);
    set('ev-lineup', lineup.length ? lineup.map(esc).join('<br>') : 'Dropping soon');
    var box = $('ev-tickets');
    if (ev.status === 'past' && hasRecap(ev)) {
      set('ev-side', '<p>' + esc(when.join(' · ')) + '<br>' + esc([ev.venue, ev.area].filter(Boolean).join(', ')) + '</p><div class="btns"><a class="btn btn--fill" href="#passes">Watch the recap</a><a class="btn" href="#details">Details</a></div>');
      var pt = $('passes-title'); if (pt) pt.textContent = 'The night, after.';
      var lab = document.querySelector('#passes .kick__row .l'); if (lab) lab.textContent = 'Recap';
      var intro = document.querySelector('#passes .sec-head p'); if (intro) intro.textContent = recapOf(ev).note || 'Thank you for being there.';
      var deco = document.querySelector('#passes .pass'); if (deco) deco.hidden = true;
      if (box) { box.innerHTML = '<div class="recap recap--page">' + recapMediaHtml(ev) + recapActionsHtml(ev) + '</div>'; wireRecap(box); }
      var chip0 = document.querySelector('.nav .chip'); if (chip0) { chip0.textContent = 'Recap'; chip0.href = '#passes'; }
      document.title = ev.name + ' recap — HYPTHRY'; return;
    }
    if (box) { box.innerHTML = ticketsHtml(ev); wireTickets(box.querySelector('.tickets'), ev); }
    var chip = document.querySelector('.nav .chip'); if (chip) { chip.textContent = statusPill(ev); chip.href = '#passes'; }
    document.title = ev.name + ' — HYPTHRY';
  }

  /* ---------- data: cache → fallback first, then live sheet ---------- */
  var lastJson = '';
  var EVENTS = [];
  function apply(data) {
    var events = (data && data.events || []).filter(function (e) { return e && e.id && e.status !== 'hidden'; });
    if (!events.length) return;
    EVENTS = events;
    var RD = C.RECAP_DEFAULTS || {};
    events.forEach(function (e) { var d = RD[e.id] || RD[String(e.id).toLowerCase()]; if (d) Object.keys(d).forEach(function (k) { if (!e[k]) e[k] = d[k]; }); });
    var visible = events.filter(function (e) { return e.status !== 'past'; });
    var featured = visible.filter(function (e) { return e.featured === 'yes'; })[0] || visible[0] || events[0];
    if (page === 'event') {
      var m = location.search.match(/[?&]id=([^&]+)/); var id = m ? decodeURIComponent(m[1]) : '';
      var ev = events.filter(function (e) { return e.id === id; })[0] || featured;
      renderEvent(ev); renderTicker(ev);
    } else if (page === 'home') {
      renderHome(events, featured); renderFormats(events); renderTicker(featured);
    } else { renderFormats(events); if (page === 'past') renderPast(); }
    applySite();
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
  function wireLinks() { document.querySelectorAll('[data-link]').forEach(function (a) {
    var key = a.getAttribute('data-link');
    if (key === 'whatsapp') { if (C.WHATSAPP_URL) { a.href = C.WHATSAPP_URL; a.target = '_blank'; a.rel = 'noopener'; } else { a.href = root + 'index.html#join'; } }
    if (key === 'instagram' && C.INSTAGRAM_URL) { a.href = C.INSTAGRAM_URL; a.target = '_blank'; a.rel = 'noopener'; }
    if (key === 'email' && C.CONTACT_EMAIL) { a.href = 'mailto:' + C.CONTACT_EMAIL; a.textContent = C.CONTACT_EMAIL; }
  }); }
  wireLinks();

  /* ---------- reveal on scroll ---------- */
  var rev = [].slice.call(document.querySelectorAll('.reveal'));
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    rev.forEach(function (el) { io.observe(el); });
  } else rev.forEach(function (el) { el.classList.add('is-in'); });

  /* ---------- light-beam page transitions ---------- */
  var wipe = document.createElement('div'); wipe.className = 'wipe'; wipe.setAttribute('aria-hidden', 'true');
  document.body.appendChild(wipe);
  var arrived = false; try { arrived = !!sessionStorage.getItem('hy-wipe'); sessionStorage.removeItem('hy-wipe'); } catch (_) {}
  if (!reduce && arrived) { wipe.className = 'wipe out'; setTimeout(function () { wipe.className = 'wipe'; }, 700); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a || reduce || e.defaultPrevented) return;
    var href = a.getAttribute('href') || '';
    if (a.target === '_blank' || href.charAt(0) === '#' || (href.indexOf('#') > -1 && a.pathname === location.pathname) || /^(mailto|tel|https?):/.test(href) || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); try { sessionStorage.setItem('hy-wipe', '1'); } catch (_) {}
    wipe.className = 'wipe in'; setTimeout(function () { location.href = a.href; }, 420);
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) wipe.className = 'wipe'; });


  /* ---------- frequency rail: ticks fill as you scroll, the section you're in lights up ---------- */
  var rail = document.querySelector('.rail');
  if (rail) {
    var links = [].slice.call(rail.querySelectorAll('a'));
    var perGroup = window.innerWidth < 600 ? 6 : 9, ticks = [];
    links.forEach(function (a) {
      var box = a.querySelector('.rail__ticks');
      for (var i = 0; i < perGroup; i++) { var t = document.createElement('i'); t.style.setProperty('--i', i); box.appendChild(t); ticks.push(t); }
    });
    var secs = links.map(function (a) { var id = a.getAttribute('data-sec'); return document.getElementById(id) && page === 'home' ? document.getElementById(id) : null; });
    var energy = 0, lastY = window.scrollY, raf = 0;
    function railFrame(ts) {
      raf = 0;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var frac = page === 'home' && max > 0 ? Math.min(1, window.scrollY / max) : (page === 'partners' || page === 'past' ? 1 : 0);
      var lit = Math.round(frac * ticks.length);
      ticks.forEach(function (t, i) {
        var wave = Math.abs(Math.sin(i * .62 + ts / 140));
        t.style.setProperty('--h', (4 + (i < lit ? 4 : 0) + wave * 13 * energy).toFixed(1) + 'px');
        t.classList.toggle('on', i < lit);
      });
      var active = -1;
      secs.forEach(function (el, i) { if (el && el.getBoundingClientRect().top < window.innerHeight * .45) active = i; });
      links.forEach(function (a, i) { a.classList.toggle('is-active', i === active || a.getAttribute('data-sec') === page); });
      energy *= .9;
      if (energy > .02 && !reduce) raf = requestAnimationFrame(railFrame);
    }
    function kick() { var y = window.scrollY; energy = Math.min(1, energy + Math.abs(y - lastY) / 120); lastY = y; if (!raf) raf = requestAnimationFrame(railFrame); }
    window.addEventListener('scroll', kick, { passive: true });
    window.addEventListener('resize', kick);
    railFrame(0);
  }

  /* ---------- stage: fit "LARP FOR LIFE" across the screen, drift it with the pointer ---------- */
  var stage = document.querySelector('.stage');
  var tagEl = document.querySelector('.stage__tag span');
  function fitTag() {
    if (!tagEl || !stage) return;
    tagEl.style.fontSize = '100px';
    var w = tagEl.getBoundingClientRect().width || 1;
    tagEl.style.fontSize = Math.min(260, 100 * stage.clientWidth * .94 / w).toFixed(1) + 'px';
  }
  if (tagEl) { fitTag(); window.addEventListener('resize', fitTag); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitTag); }

  /* ---------- the glass mascot (WebGL): ribs drift, a clear lens follows you, a tap sends a pulse ---------- */
  var cv = document.getElementById('glass');
  if (cv && stage) (function () {
    var gl = null;
    try { gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false }); } catch (_) {}
    if (!gl) { stage.classList.add('no-gl'); return; }
    var VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
    var FS = [
      'precision mediump float;varying vec2 v;uniform sampler2D T;uniform vec2 R,M,C;uniform float t,L,S,P,N;',
      'vec4 tx(vec2 q){if(q.x<0.||q.x>1.||q.y<0.||q.y>1.)return vec4(0.);return texture2D(T,q);}',
      'void main(){',
      ' vec2 a=vec2(R.x/R.y,1.);',
      ' float x=v.x*N, id=floor(x), lc=fract(x)-.5;',
      ' float lens=L*(1.-smoothstep(.02,.34,length((v-M)*a)));',
      ' float dc=length((v-C)*a), r=P*.95;',
      ' float shock=P<1.6?exp(-pow((dc-r)*10.,2.))*(1.-P/1.6):0.;',
      ' float amt=(1.-lens)*(.75+S*1.6)+shock*1.4;',
      ' float wv=sin(v.y*8.5+t*.9+id*.55)*.02+sin(v.y*21.-t*1.25+id*1.3)*.006;',
      ' vec2 q=vec2(v.x+(lc*1.55/N+wv)*amt, v.y+sin(v.x*13.+t*.55)*.006*amt);',
      ' float ca=.0045*amt+shock*.01;',
      ' vec4 cr=tx(q+vec2(ca,0.)), cg=tx(q), cb=tx(q-vec2(ca,0.));',
      ' vec4 c=vec4(cr.r,cg.g,cb.b,max(cg.a,max(cr.a,cb.a)));',
      ' float sh=1.-abs(lc)*.55*min(amt,1.);',
      ' float hl=exp(-pow(lc+.32,2.)/.004)*.14*min(amt,1.);',
      ' c.rgb=c.rgb*sh+vec3(hl)*c.a;',
      ' c.rgb*=1.+shock*.9+lens*.12;',
      ' gl_FragColor=c;}'
    ].join('\n');
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { stage.classList.add('no-gl'); return; }
    gl.useProgram(pr);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    var U = {}; ['T', 'R', 'M', 'C', 't', 'L', 'S', 'P', 'N'].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    var img = new Image(), ready = false;
    img.onload = function () {
      var tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      ready = true; size(); go();
    };
    img.onerror = function () { stage.classList.add('no-gl'); };
    img.src = IMG + 'mascot-glass.webp';
    var mouse = [.5, .42], target = [.5, .42], lens = 0, lensT = 0, click = [.5, .5], pulse = 9, scrollF = 0, hover = false, t0 = performance.now(), lastMove = 0, running = false, visible = true;
    function size() {
      var d = Math.min(window.devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
      cv.width = Math.round(w * d); cv.height = Math.round(h * d); gl.viewport(0, 0, cv.width, cv.height);
    }
    window.addEventListener('resize', function () { if (ready) { size(); if (!running) draw(performance.now()); } });
    function local(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; }
    function onMove(e) { target = local(e); hover = true; lastMove = performance.now(); lensT = 1; stage.classList.add('touched'); go(); }
    stage.addEventListener('pointermove', onMove);
    stage.addEventListener('pointerleave', function () { hover = false; lensT = 0; });
    cv.addEventListener('pointerdown', function (e) { click = local(e); pulse = 0; stage.classList.add('touched'); go(); });
    window.addEventListener('scroll', function () { scrollF = Math.min(1, window.scrollY / (window.innerHeight * .9)); go(); }, { passive: true });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) go(); }).observe(stage);
    function draw(now) {
      var t = (now - t0) / 1000;
      if (!hover || now - lastMove > 2500) {
        /* when nobody is touching it, the lens wanders slowly on its own */
        target = [.5 + Math.sin(t * .35) * .22, .45 + Math.sin(t * .5) * .16];
        lensT = hover ? lensT : (window.matchMedia('(hover: hover)').matches ? .55 : .8);
      }
      mouse[0] += (target[0] - mouse[0]) * .12; mouse[1] += (target[1] - mouse[1]) * .12;
      lens += (lensT - lens) * .08; pulse += 1 / 60;
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1i(U.T, 0); gl.uniform2f(U.R, cv.width, cv.height); gl.uniform2f(U.M, mouse[0], mouse[1]); gl.uniform2f(U.C, click[0], click[1]);
      gl.uniform1f(U.t, t); gl.uniform1f(U.L, lens); gl.uniform1f(U.S, scrollF); gl.uniform1f(U.P, pulse); gl.uniform1f(U.N, cv.clientWidth < 420 ? 22 : 34);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (tagEl && hover) { tagEl.style.setProperty('--px', ((.5 - mouse[0]) * 40).toFixed(1) + 'px'); tagEl.style.setProperty('--py', ((.5 - mouse[1]) * 24).toFixed(1) + 'px'); }
    }
    function loop(now) { if (!visible || reduce) { running = false; return; } draw(now); requestAnimationFrame(loop); }
    function go() { if (!ready) return; if (reduce) { draw(performance.now()); return; } if (!running && visible) { running = true; requestAnimationFrame(loop); } }
  })();


  /* ---------- the "Site" tab of the Google Sheet: words, switches and links (published as CSV, see README) ---------- */
  var SITE = null;
  function parseCsv(txt) {
    var rows = [], row = [], f = '', q = false;
    for (var i = 0; i < txt.length; i++) {
      var ch = txt[i];
      if (q) { if (ch === '"') { if (txt[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += ch; }
      else if (ch === '"') q = true;
      else if (ch === ',') { row.push(f); f = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && txt[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
      else f += ch;
    }
    if (f || row.length) { row.push(f); rows.push(row); }
    var out = {};
    rows.forEach(function (r) { var k = String(r[0] || '').trim().toLowerCase().replace(/\s+/g, '_'); if (k && k !== 'key') out[k] = String(r[1] == null ? '' : r[1]).trim(); });
    return out;
  }
  function yes(v) { return !/^(no|off|hide|hidden|false|0)$/i.test(String(v || '').trim()); }
  function setText(el, v) {
    /* plain text only; a new line in the cell (Alt+Enter) becomes a line break */
    el.textContent = '';
    String(v).split(/\n/).forEach(function (line, i) { if (i) el.appendChild(document.createElement('br')); el.appendChild(document.createTextNode(line)); });
  }
  function applySite() {
    var S = SITE; if (!S) return;
    document.querySelectorAll('[data-k]').forEach(function (el) { var v = S[el.getAttribute('data-k')]; if (v) setText(el, v); });
    if (S.drops_title && $('drops-title')) setText($('drops-title'), S.drops_title);
    /* the big words behind the mascot */
    var tag = document.querySelector('.stage__tag span');
    if (tag && S.hero_tagline && tag.getAttribute('data-was') !== S.hero_tagline) {
      tag.textContent = '';
      S.hero_tagline.toUpperCase().split(/\s+/).forEach(function (w, i) { if (i) tag.appendChild(document.createTextNode(' ')); var b = document.createElement('b'); b.textContent = w; tag.appendChild(b); });
      tag.setAttribute('data-was', S.hero_tagline);
      try { fitTag(); } catch (_) {}
    }
    /* show / hide sections and format cards; hidden sections leave the bottom bar too */
    document.querySelectorAll('[data-show]').forEach(function (el) {
      var k = 'show_' + el.getAttribute('data-show'); if (k in S) el.hidden = !yes(S[k]);
    });
    document.querySelectorAll('.rail a[data-sec]').forEach(function (a) {
      var k = 'show_' + a.getAttribute('data-sec'); if (k in S) a.hidden = !yes(S[k]);
    });
    /* announcement bar */
    var bar = document.querySelector('.announce');
    document.body.classList.toggle('has-announce', !!S.announcement);
    if (S.announcement) {
      if (!bar) { bar = document.createElement('a'); bar.className = 'announce mono'; document.body.insertBefore(bar, document.body.firstChild); }
      var link = safeUrl(S.announcement_link) || (/^#|\.html/.test(S.announcement_link || '') ? S.announcement_link : '');
      bar.textContent = S.announcement + (link ? '  →' : '');
      if (link) { bar.href = link; if (/^https?:/.test(link)) { bar.target = '_blank'; bar.rel = 'noopener'; } } else bar.removeAttribute('href');
    } else if (bar) bar.remove();
    /* links */
    var L = { instagram_url: 'INSTAGRAM_URL', whatsapp_url: 'WHATSAPP_URL', dm_url: 'DM_URL' }, changed = false;
    Object.keys(L).forEach(function (k) { var u = safeUrl(S[k]); if (u && C[L[k]] !== u) { C[L[k]] = u; changed = true; } });
    if (S.contact_email && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(S.contact_email) && C.CONTACT_EMAIL !== S.contact_email) { C.CONTACT_EMAIL = S.contact_email; changed = true; }
    if (changed) wireLinks();
  }
  (function loadSite() {
    try { var c = localStorage.getItem('hy-site'); if (c) { SITE = JSON.parse(c); applySite(); } } catch (_) {}
    if (!C.SITE_CSV_URL || !window.fetch) return;
    fetch(C.SITE_CSV_URL + (C.SITE_CSV_URL.indexOf('?') > -1 ? '&' : '?') + 't=' + Math.floor(Date.now() / 60000))
      .then(function (r) { return r.ok ? r.text() : ''; })
      .then(function (txt) {
        if (!txt || /^\s*</.test(txt)) return;
        var S = parseCsv(txt), j = JSON.stringify(S);
        try { if (localStorage.getItem('hy-site') === j) return; localStorage.setItem('hy-site', j); } catch (_) {}
        SITE = S; applySite();
      }).catch(function () {});
  })();

  /* ---------- forms ---------- */
  /* ---------- past events page: events with status "past" + their photos from the sheet's Gallery tab ---------- */
  var GAL = [], galView = [], galLoaded = false;
  function sameEv(a, b) { return String(a || '').trim().toLowerCase() === String(b || '').trim().toLowerCase(); }
  function galThumb(it, w) { return it.id ? 'https://drive.google.com/thumbnail?id=' + it.id + '&sz=w' + w : it.url; }
  function itemsFor(ev) {
    var items = (GAL || []).filter(function (it) { return sameEv(it.event, ev.id); });
    if (items.length) return items;
    return recapOf(ev).photos.map(function (u) { var id = driveId(u); return { event: ev.id, type: 'photo', id: id, url: id ? '' : mediaUrl(u), caption: '', credit: '' }; });
  }
  function renderPast() {
    var list = $('past-list'); if (!list) return;
    var past = EVENTS.filter(function (e) { return e.status === 'past'; });
    var cnt = $('past-count'); if (cnt) cnt.textContent = past.length ? past.length + ' night' + (past.length > 1 ? 's' : '') + ' so far. Tap any photo to open it.' : (galLoaded ? 'Nothing here yet.' : 'Loading…');
    $('past-empty').hidden = past.length > 0;
    list.innerHTML = past.map(function (ev, k) {
      var r = recapOf(ev), items = itemsFor(ev), photos = items.filter(function (x) { return x.type === 'photo'; }).length, vids = items.length - photos;
      var when = [ev.date, ev.time].filter(Boolean).join(' · '), where = [ev.venue, ev.area].filter(Boolean).join(', ');
      return '<article class="pe" id="ev-' + esc(String(ev.id).toLowerCase()) + '">' +
        '<div class="pe__head"><div>' +
          '<div class="mono pe__kick">' + esc([ev.drop, when].filter(Boolean).join('  ·  ')) + '</div>' +
          '<h3 class="display pe__name">' + esc(ev.name) + '</h3>' +
          (where ? '<div class="mono pe__where">' + esc(where) + '</div>' : '') +
          (r.note ? '<p class="pe__note">' + esc(r.note) + '</p>' : '') +
        '</div><div class="btns pe__btns">' +
          (r.drive ? '<a class="btn btn--fill" href="' + esc(r.drive) + '" target="_blank" rel="noopener">Add your pics &amp; videos</a><a class="btn" href="' + esc(r.drive) + '" target="_blank" rel="noopener" title="Opens the Drive folder: use Download all there">Download all</a>' : '') +
          '<a class="btn" href="' + eventUrl(ev) + '">Event page</a></div></div>' +
        (r.video ? '<div class="recap__video pe__video"><video src="' + esc(r.video) + '"' + (r.poster ? ' poster="' + esc(r.poster) + '"' : '') + ' muted loop playsinline autoplay preload="metadata" aria-label="' + esc(ev.name) + ' recap video"></video><button class="recap__sound mono" type="button" aria-pressed="false">Sound on</button></div>' : '') +
        (items.length ? '<div class="mono pe__count">' + [photos ? photos + ' photo' + (photos > 1 ? 's' : '') : '', vids ? vids + ' video' + (vids > 1 ? 's' : '') : ''].filter(Boolean).join(' · ') + '</div>' +
          '<div class="gal-grid" data-ev="' + k + '">' + items.map(function (it, i) {
            return '<button type="button" class="gi' + (it.type === 'video' ? ' gi--video' : '') + (i >= 12 ? ' gi--more' : '') + '" data-i="' + i + '" aria-label="' + (it.type === 'video' ? 'Play video' : 'Open photo') + ' ' + (i + 1) + ' from ' + esc(ev.name) + '">' +
              '<img src="' + esc(galThumb(it, 700)) + '" alt="" loading="lazy" onerror="this.closest(\'.gi\').classList.add(\'gi--broken\')">' +
              (it.type === 'video' ? '<span class="gi__play" aria-hidden="true"></span>' : '') +
              (it.caption || it.credit ? '<span class="gi__cap mono">' + esc(it.caption || '') + (it.credit ? (it.caption ? ' · ' : '') + esc(it.credit) : '') + '</span>' : '') + '</button>';
          }).join('') + '</div>' + (items.length > 12 ? '<button type="button" class="btn pe__all" data-ev="' + k + '">Show all ' + items.length + '</button>' : '')
        : '<p class="pe__none">Photos dropping soon.</p>') +
        '</article>';
    }).join('');
    list.querySelectorAll('.gal-grid').forEach(function (g) {
      var ev = past[+g.getAttribute('data-ev')], items = itemsFor(ev);
      g.querySelectorAll('.gi').forEach(function (b) { b.addEventListener('click', function () { galView = items; openLb(+b.getAttribute('data-i'), ev); }); });
    });
    list.querySelectorAll('.pe__all').forEach(function (b) { b.addEventListener('click', function () { b.previousElementSibling.classList.add('is-all'); b.remove(); }); });
    wireRecap(list);
  }
  var lb = $('lightbox'), lbI = 0, lbBack = null, lbEv = null;
  function lbShow(i) {
    lbI = (i + galView.length) % galView.length; var it = galView[lbI], st = $('lb-stage');
    st.innerHTML = it.type === 'video' && it.id ? '<iframe src="https://drive.google.com/file/d/' + it.id + '/preview" allow="autoplay; fullscreen" allowfullscreen title="Video"></iframe>' :
      '<img src="' + esc(galThumb(it, 2000)) + '" alt="' + esc(it.caption || (lbEv ? lbEv.name + ' photo' : 'Photo')) + '">';
    $('lb-cap').textContent = [lbEv && lbEv.name, it.caption, it.credit, (lbI + 1) + ' / ' + galView.length].filter(Boolean).join('  ·  ');
    var dl = $('lb-dl');
    if (dl) {
      var nm = String((lbEv && lbEv.name) || 'hypthry').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + (lbI + 1);
      if (it.id) { dl.href = 'https://drive.google.com/uc?export=download&id=' + it.id; dl.removeAttribute('download'); }
      else { dl.href = it.url; dl.setAttribute('download', nm + (/\.(\w+)(\?|$)/.exec(it.url) ? '.' + /\.(\w+)(\?|$)/.exec(it.url)[1] : '')); }
      dl.textContent = it.type === 'video' ? 'Download video' : 'Download photo';
    }
  }
  function openLb(i, ev) { if (!lb) return; lbEv = ev; lbBack = document.activeElement; lb.hidden = false; document.body.style.overflow = 'hidden'; lbShow(i); lb.querySelector('.lb__close').focus(); }
  function closeLb() { lb.hidden = true; $('lb-stage').innerHTML = ''; document.body.style.overflow = ''; if (lbBack) lbBack.focus(); }
  if (lb) {
    lb.querySelector('.lb__close').addEventListener('click', closeLb);
    lb.querySelector('.lb__prev').addEventListener('click', function () { lbShow(lbI - 1); });
    lb.querySelector('.lb__next').addEventListener('click', function () { lbShow(lbI + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeLb(); else if (e.key === 'ArrowLeft') lbShow(lbI - 1); else if (e.key === 'ArrowRight') lbShow(lbI + 1); });
    var sx = null; lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) lbShow(lbI + (dx < 0 ? 1 : -1)); sx = null; });
  }
  if (page === 'past') (function loadGallery() {
    function use(txt) { try { var d = JSON.parse(txt); if (d && d.items) { GAL = d.items; galLoaded = true; renderPast(); return true; } } catch (_) {} return false; }
    try { var c = localStorage.getItem('hy-gallery'); if (c) use(c); } catch (_) {}
    if (!window.fetch) return;
    fetch(C.SIGNUP_ENDPOINT + '?gallery=1&t=' + Math.floor(Date.now() / 60000)).then(function (r) { return r.text(); }).then(function (txt) {
      if (use(txt)) { try { localStorage.setItem('hy-gallery', txt); } catch (_) {} }
      else { galLoaded = true; renderPast(); }
    }).catch(function () { galLoaded = true; renderPast(); });
  })();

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
    if (!C.SIGNUP_ENDPOINT) { status.textContent = 'Sign-ups open very soon. Follow us on Instagram meanwhile.'; status.className = 'status err'; return; }
    var data = new URLSearchParams();
    data.append('name', fd.get('name') || ''); data.append('email', email); data.append('whatsapp', wa);
    data.append('interests', fd.getAll('interests').join(', ')); data.append('page', location.pathname + location.search);
    btn.disabled = true; btn.textContent = 'Tuning in…';
    post(data).then(function () { form.reset(); status.textContent = "You're on the frequency. We'll be in touch before anyone else."; status.className = 'status ok'; })
      .catch(function () { status.textContent = 'Something glitched. Try again in a minute.'; status.className = 'status err'; })
      .then(function () { btn.disabled = false; btn.textContent = 'Tune in'; });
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
      if (!C.SIGNUP_ENDPOINT) { status.textContent = 'Enquiries open soon. Email ' + (C.CONTACT_EMAIL || 'us') + ' meanwhile.'; status.className = 'status err'; return; }
      var data = new URLSearchParams(); data.append('form', 'partner');
      ['name', 'org', 'kind', 'area', 'message'].forEach(function (k) { data.append(k, fd.get(k) || ''); });
      data.append('email', email); data.append('whatsapp', wa);
      btn.disabled = true; btn.textContent = 'Sending…';
      post(data).then(function () { pform.reset(); status.textContent = "Thanks. We've got it and will be in touch soon."; status.className = 'status ok'; })
        .catch(function () { status.textContent = 'Something glitched. Try again in a minute.'; status.className = 'status err'; })
        .then(function () { btn.disabled = false; btn.textContent = 'Send enquiry'; });
    });
  }
})();

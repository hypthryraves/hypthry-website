/* HYPTHRY — interactions */
(function () {
  var C = window.HYPTHRY || {};
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement.getAttribute('data-root') || '';

  /* ---------- config-driven links ---------- */
  document.querySelectorAll('[data-link]').forEach(function (a) {
    var key = a.getAttribute('data-link');
    if (key === 'whatsapp') { if (C.WHATSAPP_URL) { a.href = C.WHATSAPP_URL; a.target = '_blank'; a.rel = 'noopener'; } else { a.href = root + 'index.html#join'; a.title = 'WhatsApp community link coming soon'; } }
    if (key === 'instagram' && C.INSTAGRAM_URL) { a.href = C.INSTAGRAM_URL; a.target = '_blank'; a.rel = 'noopener'; }
    if (key === 'email') { if (C.CONTACT_EMAIL) { a.href = 'mailto:' + C.CONTACT_EMAIL; a.textContent = C.CONTACT_EMAIL; } }
  });

  /* ---------- mobile menu ---------- */
  var menuBtn = document.querySelector('.nav__menu');
  if (menuBtn) menuBtn.addEventListener('click', function () {
    var nav = menuBtn.closest('.nav'); var open = nav.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  /* ---------- ticket bar ---------- */
  document.querySelectorAll('.ticketbar').forEach(function (bar) {
    var ev = (C.TICKETS || {})[bar.getAttribute('data-event')] || {};
    var tiers = ev.tiers || [];
    var wrap = bar.querySelector('.tiers'); var priceEl = bar.querySelector('[data-price]');
    var cta = bar.querySelector('.tb-cta'); var ctaLabel = cta.querySelector('[data-cta-label]'); var ctaNote = cta.querySelector('[data-cta-note]');
    var selected = tiers[1] ? tiers[1].id : (tiers[0] && tiers[0].id);
    function render() {
      wrap.innerHTML = '';
      tiers.forEach(function (t) {
        var b = document.createElement('button'); b.type = 'button'; b.className = 'tier'; b.textContent = t.label;
        b.setAttribute('aria-pressed', t.id === selected ? 'true' : 'false');
        b.addEventListener('click', function () { selected = t.id; render(); });
        wrap.appendChild(b);
      });
      var cur = tiers.filter(function (t) { return t.id === selected; })[0];
      if (priceEl && cur) priceEl.textContent = cur.price;
    }
    render();
    if (ev.url) { cta.href = ev.url; cta.target = '_blank'; cta.rel = 'noopener'; ctaLabel.firstChild.textContent = 'Get tickets '; ctaNote.textContent = 'Secure checkout'; }
    else { cta.href = root + 'index.html#join'; ctaLabel.firstChild.textContent = 'Get early access '; ctaNote.textContent = 'Tickets soon · members first'; }
  });

  /* ---------- floating parallax + vinyl spin ---------- */
  var floats = [].slice.call(document.querySelectorAll('[data-depth]'));
  var spin = document.querySelector('[data-spin]');
  var mx = 0, my = 0, sy = window.scrollY, ticking = false;
  function frame() {
    ticking = false;
    floats.forEach(function (el) {
      var d = parseFloat(el.getAttribute('data-depth')); var r = el.getAttribute('data-rot') || 0;
      el.style.transform = 'translate(' + (mx * d * 30).toFixed(1) + 'px,' + (my * d * 20 - sy * d * 0.25).toFixed(1) + 'px) rotate(' + r + 'deg)';
    });
    if (spin) spin.style.transform = 'translateX(-50%) rotate(' + (-12 + sy * 0.25).toFixed(1) + 'deg)';
  }
  function ask() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  if (!reduce) {
    window.addEventListener('mousemove', function (e) { mx = e.clientX / window.innerWidth - .5; my = e.clientY / window.innerHeight - .5; ask(); });
    window.addEventListener('scroll', function () { sy = window.scrollY; ask(); }, { passive: true });
    frame();
  }

  /* ---------- mascot eyes follow the cursor ---------- */
  var mascot = document.querySelector('.drop__mascot');
  if (mascot && !reduce) {
    var eyes = mascot.querySelector('.eyes');
    var look = function (x, y) {
      var r = mascot.getBoundingClientRect(); var cx = r.left + r.width / 2, cy = r.top + r.height * .58;
      var dx = Math.max(-1, Math.min(1, (x - cx) / (window.innerWidth / 2)));
      var dy = Math.max(-1, Math.min(1, (y - cy) / (window.innerHeight / 2)));
      eyes.setAttribute('transform', 'translate(' + (dx * 34).toFixed(1) + ' ' + (dy * 22).toFixed(1) + ')');
    };
    window.addEventListener('mousemove', function (e) { look(e.clientX, e.clientY); });
    window.addEventListener('touchmove', function (e) { var t = e.touches[0]; if (t) look(t.clientX, t.clientY); }, { passive: true });
    // idle wander on touch devices
    if (!window.matchMedia('(hover: hover)').matches) {
      var t0 = 0; (function wander(t) { t0 = t / 1000; eyes.setAttribute('transform', 'translate(' + (Math.sin(t0 * .9) * 26).toFixed(1) + ' ' + (Math.sin(t0 * 1.7) * 10).toFixed(1) + ')'); requestAnimationFrame(wander); })(0);
    }
  }

  /* ---------- signal-band page transitions ---------- */
  var wipe = document.createElement('div'); wipe.className = 'wipe'; wipe.setAttribute('aria-hidden', 'true');
  var band = document.createElement('img'); band.src = root + 'assets/img/band-violet.webp'; band.alt = ''; wipe.appendChild(band);
  document.body.appendChild(wipe);
  var arrived = false; try { arrived = !!sessionStorage.getItem('hy-wipe'); sessionStorage.removeItem('hy-wipe'); } catch (_) {}
  if (!reduce && arrived) { wipe.className = 'wipe out'; setTimeout(function () { wipe.className = 'wipe'; }, 600); }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a || reduce) return;
    var href = a.getAttribute('href') || '';
    if (a.target === '_blank' || href.charAt(0) === '#' || href.indexOf('#') > -1 && a.pathname === location.pathname || /^(mailto|tel|https?):/.test(href) || e.metaKey || e.ctrlKey) return;
    e.preventDefault(); try { sessionStorage.setItem('hy-wipe', '1'); } catch (_) {}
    wipe.className = 'wipe in'; setTimeout(function () { location.href = a.href; }, 430);
  });

  /* ---------- partner enquiry form ---------- */
  var pform = document.querySelector('#partner-form');
  if (pform) {
    var line = pform.querySelector('[data-contact-line]');
    if (line && C.CONTACT_EMAIL) line.textContent = 'Or email us: ' + C.CONTACT_EMAIL;
    pform.addEventListener('submit', function (e) {
      e.preventDefault();
      var status = pform.querySelector('.status'); var btn = pform.querySelector('button[type=submit]');
      var fd = new FormData(pform);
      if (fd.get('company')) return; // honeypot
      var name = (fd.get('name') || '').trim(), org = (fd.get('org') || '').trim();
      var email = (fd.get('email') || '').trim(), wa = (fd.get('whatsapp') || '').trim();
      status.className = 'status';
      if (!name || !org) { status.textContent = 'Add your name and the venue or company name.'; status.className = 'status err'; return; }
      if (!email && !wa) { status.textContent = 'Add an email or a phone number so we can reply.'; status.className = 'status err'; return; }
      if (!C.SIGNUP_ENDPOINT) { status.textContent = C.CONTACT_EMAIL ? 'Enquiries open soon — email ' + C.CONTACT_EMAIL + ' meanwhile.' : 'Enquiries open soon — DM us on Instagram meanwhile.'; status.className = 'status err'; return; }
      var data = new URLSearchParams();
      data.append('form', 'partner');
      ['name', 'org', 'kind', 'area', 'message'].forEach(function (k) { data.append(k, fd.get(k) || ''); });
      data.append('email', email); data.append('whatsapp', wa);
      btn.disabled = true; btn.textContent = 'Sending…';
      fetch(C.SIGNUP_ENDPOINT, { method: 'POST', mode: 'no-cors', body: data })
        .then(function () { pform.reset(); status.textContent = "Thanks — we've got it and will be in touch soon."; status.className = 'status ok'; })
        .catch(function () { status.textContent = 'Something glitched — try again in a minute.'; status.className = 'status err'; })
        .then(function () { btn.disabled = false; btn.textContent = 'Send enquiry'; });
    });
  }

  /* ---------- sign-up form ---------- */
  var form = document.querySelector('#join-form');
  if (form) form.addEventListener('submit', function (e) {
    e.preventDefault();
    var status = form.querySelector('.status'); var btn = form.querySelector('button[type=submit]');
    var fd = new FormData(form);
    if (fd.get('company')) return; // honeypot
    var email = (fd.get('email') || '').trim(), wa = (fd.get('whatsapp') || '').trim();
    status.className = 'status';
    if (!email && !wa) { status.textContent = 'Add an email or a WhatsApp number so we can reach you.'; status.className = 'status err'; return; }
    if (!form.querySelector('[name=consent]').checked) { status.textContent = 'Tick the box so we can message you about drops.'; status.className = 'status err'; return; }
    if (!C.SIGNUP_ENDPOINT) { status.textContent = 'Sign-ups open very soon — follow us on Instagram meanwhile.'; status.className = 'status err'; return; }
    var data = new URLSearchParams();
    data.append('name', fd.get('name') || ''); data.append('email', email); data.append('whatsapp', wa);
    data.append('interests', fd.getAll('interests').join(', ')); data.append('page', location.pathname);
    btn.disabled = true; btn.textContent = 'Tuning in…';
    fetch(C.SIGNUP_ENDPOINT, { method: 'POST', mode: 'no-cors', body: data })
      .then(function () { form.reset(); status.textContent = "You're on the frequency. We'll be in touch before anyone else."; status.className = 'status ok'; })
      .catch(function () { status.textContent = 'Something glitched — try again in a minute.'; status.className = 'status err'; })
      .then(function () { btn.disabled = false; btn.textContent = 'Get early access'; });
  });
})();

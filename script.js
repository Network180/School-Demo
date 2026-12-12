/* Sunbird Hills School — small helpers for the homepage.
   1. Mobile menu open/close.
   2. Big hero crest shrinks into the header corner as you scroll. */

(function () {
  var header = document.getElementById('site-header');
  var toggle = document.getElementById('menu-toggle');
  var nav = document.getElementById('main-nav');

  /* ---------- 1. Mobile menu ---------- */
  function setMenu(open) {
    // the menu panel starts right under the header, wherever the header is now
    document.documentElement.style.setProperty('--menu-top', header.getBoundingClientRect().bottom + 'px');
    toggle.setAttribute('aria-expanded', String(open));
    header.classList.toggle('menu-open', open);
    document.body.classList.toggle('menu-locked', open);
  }
  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  // Close the menu after a link is tapped, or when Escape is pressed
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  // keep the menu panel glued to the header if the page moves while it is open
  window.addEventListener('scroll', function () {
    if (header.classList.contains('menu-open')) {
      document.documentElement.style.setProperty('--menu-top', header.getBoundingClientRect().bottom + 'px');
    }
  }, { passive: true });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && header.classList.contains('menu-open')) {
      setMenu(false);
      toggle.focus();
    }
  });

  /* ---------- 2. Crest moves from the hero into the header (homepage only) ----------
     As you scroll, the big crest rides up with the page and shrinks.
     In the last part of the trip it slides across to the top-left corner,
     and at the same time the school name slides right to open a space for it. */
  var heroCrest = document.getElementById('hero-crest');
  var brandCrest = header.querySelector('.brand-crest');
  var brandName = header.querySelector('.brand-name');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var start, target, travel, gap;
  var ticking = false;

  // 0 before `from`, 1 after `to`, a smooth S-curve in between
  function ease(p, from, to) {
    var t = Math.min(1, Math.max(0, (p - from) / (to - from)));
    return t * t * (3 - 2 * t);
  }

  function measure() {
    heroCrest.style.transform = 'none';
    brandName.style.transform = 'none';
    var scrollY = window.scrollY;
    var a = heroCrest.getBoundingClientRect();
    var b = brandCrest.getBoundingClientRect();
    var h = header.getBoundingClientRect();
    // How far the name must move left to fill the empty corner
    gap = brandName.getBoundingClientRect().left - b.left;
    // Hero crest centre, measured as if the page were scrolled to the very top
    start = { x: a.left + a.width / 2, y: a.top + scrollY + a.height / 2, w: a.width };
    // Where the small crest sits once the header is stuck to the top of the screen
    target = { x: b.left + b.width / 2, y: (b.top - h.top) + b.height / 2, w: b.width };
    // The crest scrolls up with the page and docks when it reaches the header
    travel = Math.max(120, start.y - target.y);
    update();
  }

  function update() {
    ticking = false;
    var s = window.scrollY;
    header.classList.toggle('is-scrolled', s > 4);

    var p = Math.min(1, Math.max(0, s / travel)); // 0 = in the hero, 1 = in the corner
    var docked = p >= 1;
    header.classList.toggle('is-docked', docked);
    heroCrest.style.opacity = docked ? '0' : '1';

    if (reduceMotion.matches) { // no movement: name and crest simply swap into place
      heroCrest.style.transform = 'none';
      brandName.style.transform = docked ? 'none' : 'translateX(' + (-gap) + 'px)';
      return;
    }

    var across = ease(p, 0.2, 1);    // crest drifts left over the photo as it rises
    var nameMove = ease(p, 0.55, 0.92); // name makes room just before the crest lands
    var scale = 1 + (target.w / start.w - 1) * ease(p, 0, 1);
    var x = (target.x - start.x) * across;
    heroCrest.style.transform = 'translate(' + x + 'px, 0) scale(' + scale + ')';
    brandName.style.transform = 'translateX(' + (-gap * (1 - nameMove)) + 'px)';
  }

  function onScroll() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  }

  if (heroCrest && brandCrest && brandName) {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    if (document.fonts) document.fonts.ready.then(measure);
    measure();
  }
})();

/* ---------- 3. Gallery: open the full set, and view photos large ---------- */
(function () {
  var grid = document.getElementById('gallery-grid');
  var toggle = document.getElementById('gallery-toggle');
  var box = document.getElementById('lightbox');
  if (!grid) return;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (toggle) {
    toggle.addEventListener('click', function () {
      var items = grid.querySelectorAll('.g-item');
      var opening = toggle.getAttribute('aria-expanded') !== 'true';
      var before = grid.offsetHeight;
      grid.classList.toggle('is-expanded', opening);
      items.forEach(function (fig, i) {
        if (i >= 4) fig.hidden = !opening;
        fig.style.setProperty('--i', Math.max(0, i - 4)); // for the staggered fade-in
      });
      toggle.setAttribute('aria-expanded', String(opening));
      toggle.textContent = opening ? 'Show fewer photos' : 'See all ' + items.length + ' photos';
      // grow smoothly from the old height to the new one
      if (!reduceMotion && grid.animate) {
        var after = grid.offsetHeight;
        grid.animate([{ height: before + 'px' }, { height: after + 'px' }], { duration: 450, easing: 'cubic-bezier(.2,.7,.2,1)' });
      }
      if (!opening) grid.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'auto' : 'smooth' });
      // keyboard and screen-reader users land on the first new photo
      if (opening && items[4]) items[4].querySelector('.g-open').focus({ preventScroll: true });
    });
  }

  if (!box || typeof box.showModal !== 'function') return;
  var img = document.getElementById('lightbox-img');
  var cap = document.getElementById('lightbox-caption');
  var count = document.getElementById('lightbox-count');
  var current = 0;

  function show(i) {
    var figs = grid.querySelectorAll('.g-item');
    current = (i + figs.length) % figs.length;
    var fig = figs[current];
    var thumb = fig.querySelector('img');
    var caption = fig.querySelector('figcaption');
    img.src = thumb.getAttribute('src');
    img.alt = thumb.alt;
    cap.textContent = caption ? caption.textContent : '';
    count.textContent = (current + 1) + ' of ' + figs.length;
  }
  grid.addEventListener('click', function (e) {
    var btn = e.target.closest('.g-open');
    if (!btn) return;
    show(+btn.getAttribute('data-index'));
    box.showModal();
  });
  document.getElementById('lightbox-prev').addEventListener('click', function () { show(current - 1); });
  document.getElementById('lightbox-next').addEventListener('click', function () { show(current + 1); });
  document.getElementById('lightbox-close').addEventListener('click', function () { box.close(); });
  box.addEventListener('click', function (e) { if (e.target === box) box.close(); }); // tap outside the photo
  box.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(current - 1);
    if (e.key === 'ArrowRight') show(current + 1);
  });
})();

/* ---------- 4. Contact button in the corner (phones) ---------- */
(function () {
  var wrap = document.getElementById('quick-contact');
  var btn = document.getElementById('qc-toggle');
  if (!wrap || !btn) return;
  function set(open) {
    btn.setAttribute('aria-expanded', String(open));
    wrap.classList.toggle('is-open', open);
  }
  btn.addEventListener('click', function () { set(btn.getAttribute('aria-expanded') !== 'true'); });
  document.addEventListener('click', function (e) { if (!wrap.contains(e.target)) set(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && wrap.classList.contains('is-open')) { set(false); btn.focus(); }
  });
})();

/* ---------- 5. Class finder: birth month + year -> the class for next September ---------- */
(function () {
  var section = document.getElementById('class-finder');
  var form = document.getElementById('finder-form');
  if (!section || !form) return;
  var result = document.getElementById('finder-result');
  var error = document.getElementById('finder-error');
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  // Age on 1 September -> class (Ghana: KG 1 at 4, Basic 1 at 6, JHS 1 at 12)
  var CLASSES = { 1: 'Crèche', 2: 'Nursery 1', 3: 'Nursery 2', 4: 'KG 1', 5: 'KG 2',
    6: 'Basic 1', 7: 'Basic 2', 8: 'Basic 3', 9: 'Basic 4', 10: 'Basic 5', 11: 'Basic 6',
    12: 'JHS 1', 13: 'JHS 2', 14: 'JHS 3' };

  function esc(t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; }
  function waLink(text) {
    // reuse the school's WhatsApp number from any WhatsApp link on the page
    var any = document.querySelector('[data-whatsapp]');
    var num = any ? (/wa\.me\/(\d+)/.exec(any.href) || [])[1] : '';
    return 'https://wa.me/' + num + '?text=' + encodeURIComponent(text);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var month = +form.month.value, year = +form.year.value;
    var name = form.name.value.trim().replace(/\s+/g, ' ');
    var child = name || 'Your child';
    var them = name || 'your child';
    form.month.removeAttribute('aria-invalid');
    form.year.removeAttribute('aria-invalid');
    if (!month || !year) {
      error.textContent = 'Choose the month and the year your child was born.';
      if (!month) form.month.setAttribute('aria-invalid', 'true');
      if (!year) form.year.setAttribute('aria-invalid', 'true');
      (month ? form.year : form.month).focus();
      result.hidden = true;
      return;
    }
    error.textContent = '';

    var intake = new Date((section.getAttribute('data-intake') || '2027-09-01') + 'T12:00:00');
    var startYear = intake.getFullYear();
    // age on 1 September of the intake year (a September birthday counts as already had)
    var age = startYear - year - (month > 9 ? 1 : 0);
    var when = 'September ' + startYear;
    var html, visitText;

    if (CLASSES[age]) {
      var cls = CLASSES[age];
      visitText = 'Hello Sunbird Hills, I would like to visit the school. My child' + (name ? ', ' + name + ',' : '') +
        ' would join ' + cls + ' in ' + when + '. Which day is good for you?';
      html = '<p class="finder-answer">' + esc(child) + ' would join <strong>' + cls + '</strong> in ' + when + '.</p>' +
        '<p class="finder-small">' + (age >= 6
          ? 'We confirm the class after a short, friendly reading and maths check.'
          : 'Age on 1 September ' + startYear + ': ' + age + '.') + '</p>';
    } else if (age < 1) {
      var firstYear = year + (month > 9 ? 2 : 1);
      visitText = 'Hello Sunbird Hills, I would like to know about the crèche for my baby' + (name ? ', ' + name : '') + '.';
      html = '<p class="finder-answer">' + esc(child) + ' is still a little young. Our crèche takes children from age 1, so ' +
        esc(them) + ' could start in <strong>September ' + firstYear + '</strong>.</p>' +
        '<p class="finder-small">You are welcome to visit before then.</p>';
    } else {
      visitText = 'Hello Sunbird Hills, I have a question about a place for my child' + (name ? ', ' + name : '') + '.';
      html = '<p class="finder-answer">' + esc(child) + ' will be past JHS age by ' + when + '.</p>' +
        '<p class="finder-small">Chat with us and we will tell you what we can offer.</p>';
    }

    html += '<div class="finder-actions">' +
      '<a class="btn btn-primary" href="' + esc(waLink(visitText)) + '" rel="noopener">' +
      (CLASSES[age] || age < 1 ? 'Book a visit' + (name ? ' for ' + esc(name) : '') : 'Chat with us on WhatsApp') + '</a>' +
      '<a class="text-link" href="index.html#admissions">See how to enrol</a></div>';
    result.innerHTML = html;
    result.hidden = false;
  });
})();

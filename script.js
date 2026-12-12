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

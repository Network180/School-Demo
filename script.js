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
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && header.classList.contains('menu-open')) {
      setMenu(false);
      toggle.focus();
    }
  });

  /* ---------- 2. Crest moves from the hero into the header ---------- */
  var heroCrest = document.getElementById('hero-crest');
  var brandCrest = header.querySelector('.brand-crest');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var start, target, travel; // measured positions
  var ticking = false;

  function measure() {
    heroCrest.style.transform = 'none';
    var scrollY = window.scrollY;
    var a = heroCrest.getBoundingClientRect();
    var b = brandCrest.getBoundingClientRect();
    var h = header.getBoundingClientRect();
    // Hero crest centre, measured as if the page were scrolled to the very top
    start = { x: a.left + a.width / 2, y: a.top + scrollY + a.height / 2, w: a.width };
    // Where the small crest sits once the header is stuck to the top of the screen
    target = { x: b.left + b.width / 2, y: (b.top - h.top) + b.height / 2, w: parseFloat(brandCrest.getAttribute('width')) };
    // The crest scrolls up with the page; it docks when it reaches the header
    travel = Math.max(120, start.y - target.y);
    update();
  }

  function update() {
    ticking = false;
    var s = window.scrollY;
    header.classList.toggle('is-scrolled', s > 4);

    var p = Math.min(1, Math.max(0, s / travel)); // 0 = in the hero, 1 = in the header
    var docked = p >= 1;
    header.classList.toggle('is-docked', docked);
    heroCrest.style.opacity = docked ? '0' : '1';

    if (reduceMotion.matches) { // no movement: the crests simply swap
      heroCrest.style.transform = 'none';
      return;
    }
    // It keeps moving up with the page, shrinks as it goes, and slides
    // sideways mostly at the end, so it does not sweep across the text.
    var slide = p * p * p;
    var x = (target.x - start.x) * slide;
    var scale = 1 + (target.w / start.w - 1) * p;
    heroCrest.style.transform = 'translate(' + x + 'px, 0) scale(' + scale + ')';
  }

  function onScroll() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  }

  if (heroCrest && brandCrest) {
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    window.addEventListener('load', measure);
    measure();
  }
})();

/* Sunbird Hills School: fills the pages with what the school typed in /admin.
   The school's words live in /content as JSON files. If they can't be loaded
   (for example when the page is opened straight from a computer, not a website),
   the sample text already written in the HTML stays on screen. */

(function () {
  'use strict';

  function load(path) {
    return fetch(path, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(path + ' ' + r.status);
      return r.json();
    });
  }

  // Safe text for building HTML (stops a typed "<" from breaking the page)
  function esc(text) {
    return String(text == null ? '' : text).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // Images saved by the CMS start with "/". Make them work from any folder.
  function src(path) { return String(path || '').replace(/^\//, ''); }

  // "0552544304" -> display "055 254 4304", international "233552544304"
  function phoneParts(raw) {
    var digits = String(raw || '').replace(/\D/g, '');
    if (digits.indexOf('233') === 0) digits = '0' + digits.slice(3);
    var intl = '233' + digits.replace(/^0/, '');
    var show = digits.replace(/^(\d{3})(\d{3})(\d+)$/, '$1 $2 $3');
    return { show: show, intl: intl };
  }

  function longDate(iso) {
    var d = new Date(iso + 'T12:00:00');
    if (isNaN(d)) return iso;
    return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  }
  function shortDate(iso) {
    var d = new Date(iso + 'T12:00:00');
    if (isNaN(d)) return iso;
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  function clock(t) { // "13:00" -> "1:00 pm"
    var m = /^(\d{1,2}):(\d{2})/.exec(t || '');
    if (!m) return esc(t);
    var h = +m[1], ap = h < 12 ? 'am' : 'pm';
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return h12 + ':' + m[2] + '&nbsp;' + ap;
  }

  /* ---------- School settings ---------- */
  function applySettings(s) {
    var phone = phoneParts(s.phone);
    var wa = phoneParts(s.whatsapp || s.phone);
    var values = {
      admissions_title: s.admissions_title,
      admissions_text: s.admissions_text,
      next_term_name: s.next_term_name,
      next_term_date: s.next_term_date ? longDate(s.next_term_date) : '',
      phone: phone.show,
      office_hours: s.office_hours,
      bece_rate: s.bece_rate,
      address: s.address
    };
    document.querySelectorAll('[data-bind]').forEach(function (el) {
      var v = values[el.getAttribute('data-bind')];
      if (v) el.textContent = v;
    });
    document.querySelectorAll('[data-phone]').forEach(function (a) { a.href = 'tel:+' + phone.intl; });
    document.querySelectorAll('[data-whatsapp]').forEach(function (a) {
      a.href = a.href.replace(/wa\.me\/\d+/, 'wa.me/' + wa.intl);
    });
    if (s.map_search) {
      var url = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(s.map_search);
      document.querySelectorAll('[data-directions]').forEach(function (a) { a.href = url; });
    }
    var dirList = document.getElementById('directions-list');
    if (dirList && s.directions && s.directions.length) {
      dirList.innerHTML = s.directions.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join('');
    }
    var dayLine = document.getElementById('day-line'); // the timetable rows
    if (dayLine && s.school_day && s.school_day.length) {
      dayLine.innerHTML = s.school_day.map(function (item) {
        return '<tr><th scope="row"><time datetime="' + esc(item.time) + '">' + clock(item.time) + '</time></th>' +
          '<td><strong>' + esc(item.title) + '</strong> ' + esc(item.text) + '</td></tr>';
      }).join('');
    }
    var finder = document.getElementById('class-finder');
    if (finder && s.intake_start) finder.setAttribute('data-intake', s.intake_start);
  }

  /* ---------- News ---------- */
  function postCard(p, i) {
    var cls = i === 0 ? 'post post-featured' : (p.image ? 'post' : 'post post-text');
    var img = p.image ? '<img src="' + esc(src(p.image)) + '" loading="lazy" alt="' + esc(p.image_alt) + '">' : '';
    var brief = (i === 0 || !p.image) && p.brief ? '<p>' + esc(p.brief) + '</p>' : '';
    var tag = p.sample ? ' <span class="sample-tag">Sample post</span>' : '';
    return '<article class="' + cls + '">' + img + '<div class="post-body">' +
      '<p class="post-meta"><time datetime="' + esc(p.date) + '">' + shortDate(p.date) + '</time>' + tag + '</p>' +
      '<h3><a href="news.html#' + esc(p.slug) + '">' + esc(p.title) + '</a></h3>' + brief + '</div></article>';
  }
  function fullPost(p) {
    var img = p.image ? '<img src="' + esc(src(p.image)) + '" loading="lazy" alt="' + esc(p.image_alt) + '">' : '';
    var body = String(p.body || '').split(/\n\s*\n/).filter(Boolean)
      .map(function (para) { return '<p>' + esc(para) + '</p>'; }).join('');
    var tag = p.sample ? ' <span class="sample-tag">Sample post</span>' : '';
    return '<article class="news-article" id="' + esc(p.slug) + '">' + img + '<div class="news-article-body">' +
      '<p class="post-meta"><time datetime="' + esc(p.date) + '">' + shortDate(p.date) + '</time>' + tag + '</p>' +
      '<h2>' + esc(p.title) + '</h2><p class="lead">' + esc(p.brief) + '</p>' + body + '</div></article>';
  }
  function applyNews(data) {
    var posts = (data.posts || []);
    var grid = document.getElementById('news-grid');
    if (grid && posts.length) {
      // The big card is the newest post that has a photo; the next two newest sit beside it
      var lead = posts.filter(function (p) { return p.image; })[0];
      var picks = lead ? [lead].concat(posts.filter(function (p) { return p !== lead; }).slice(0, 2)) : posts.slice(0, 3);
      grid.innerHTML = picks.map(postCard).join('');
    }
    var list = document.getElementById('news-list');
    if (list && posts.length) {
      list.innerHTML = posts.map(fullPost).join('');
      if (location.hash) { // jump to the post a parent clicked on
        var target = document.getElementById(location.hash.slice(1));
        if (target) target.scrollIntoView();
      }
    }
  }

  /* ---------- Gallery ---------- */
  function applyGallery(data) {
    var grid = document.getElementById('gallery-grid');
    var photos = data.photos || [];
    if (!grid || !photos.length) return;
    var open = grid.classList.contains('is-expanded');
    grid.innerHTML = photos.map(function (g, i) {
      return '<figure class="g-item"' + (i >= 4 && !open ? ' hidden' : '') + '>' +
        '<button type="button" class="g-open" data-index="' + i + '" aria-label="Open photo: ' + esc(g.caption || g.alt) + '">' +
        '<img src="' + esc(src(g.image)) + '" loading="lazy" alt="' + esc(g.alt) + '"></button>' +
        (g.caption ? '<figcaption>' + esc(g.caption) + '</figcaption>' : '') + '</figure>';
    }).join('');
    var btn = document.getElementById('gallery-toggle');
    if (btn) {
      btn.hidden = photos.length <= 4;
      if (!open) btn.textContent = 'See all ' + photos.length + ' photos';
    }
  }

  if (location.protocol === 'file:') return; // opened from the computer: keep the samples

  load('content/settings.json').then(applySettings).catch(function () {});
  load('content/news-index.json').then(applyNews).catch(function () {});
  load('content/gallery.json').then(applyGallery).catch(function () {});
})();

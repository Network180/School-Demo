/* Live previews in the staff editor: as the school types, the right-hand side
   shows the post exactly as parents will see it, using the site's own stylesheet. */
/* global CMS, createClass, h */
CMS.registerPreviewStyle('/style.css');

function niceDate(iso) {
  var d = new Date(String(iso) + 'T12:00:00');
  return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
}

var NewsPreview = createClass({
  render: function () {
    var e = this.props.entry;
    var get = function (k) { return e.getIn(['data', k]) || ''; };
    var img = get('image') ? this.props.getAsset(get('image')).toString() : '';
    var title = get('title') || 'Your headline appears here';
    var brief = get('brief') || 'Your brief appears here: one or two sentences about the news.';
    var paras = String(get('body') || '').split(/\n\s*\n/).filter(Boolean);
    var photo = img
      ? h('img', { src: img, alt: get('image_alt') })
      : h('div', { className: 'preview-photo-empty' }, 'Main photo: add one on the left (optional)');
    return h('div', { className: 'preview-wrap' },
      get('draft') ? h('p', { className: 'preview-note' }, 'This post is hidden. Parents will not see it.') : null,
      h('p', { className: 'preview-label' }, 'On the homepage'),
      h('div', { className: 'news-grid preview-card' },
        h('article', { className: 'post post-featured' }, photo,
          h('div', { className: 'post-body' },
            h('p', { className: 'post-meta' }, h('time', {}, niceDate(get('date')))),
            h('h3', {}, h('a', { href: '#' }, title)),
            h('p', {}, brief)))),
      h('p', { className: 'preview-label' }, 'On the News page'),
      h('article', { className: 'news-article' }, img ? h('img', { src: img, alt: get('image_alt') }) : null,
        h('div', { className: 'news-article-body' },
          h('p', { className: 'post-meta' }, h('time', {}, niceDate(get('date')))),
          h('h2', {}, title),
          h('p', { className: 'lead' }, brief),
          paras.map(function (p, i) { return h('p', { key: i }, p); }))));
  }
});
CMS.registerPreviewTemplate('news', NewsPreview);

var SettingsPreview = createClass({
  render: function () {
    var e = this.props.entry;
    var get = function (k) { return e.getIn(['data', k]) || ''; };
    var date = get('next_term_date') ? new Date(get('next_term_date') + 'T12:00:00')
      .toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';
    var day = (e.getIn(['data', 'school_day']) || []);
    day = day.toJS ? day.toJS() : day;
    return h('div', { className: 'preview-wrap' },
      h('p', { className: 'preview-label' }, 'Admissions box on the homepage'),
      h('aside', { className: 'intake-card' },
        h('h3', {}, get('admissions_title')),
        h('p', {}, get('admissions_text')),
        h('p', { className: 'intake-date' }, get('next_term_name') + ' starts on ', h('strong', {}, date))),
      h('p', { className: 'preview-label' }, 'A day at Sunbird Hills'),
      h('div', { className: 'notebook' }, h('table', { className: 'timetable' }, h('tbody', {}, day.map(function (d, i) {
        return h('tr', { key: i }, h('th', {}, d.time), h('td', {}, h('strong', {}, d.title), ' ', d.text));
      })))));
  }
});
CMS.registerPreviewTemplate('settings', SettingsPreview);

var GalleryPreview = createClass({
  render: function () {
    var self = this;
    var photos = this.props.entry.getIn(['data', 'photos']) || [];
    photos = photos.toJS ? photos.toJS() : photos;
    return h('div', { className: 'preview-wrap' },
      h('p', { className: 'preview-label' }, 'The first four show on the homepage'),
      h('div', { className: 'gallery-grid is-expanded' }, photos.map(function (g, i) {
        return h('figure', { className: 'g-item', key: i },
          h('img', { src: g.image ? self.props.getAsset(g.image).toString() : '', alt: g.alt, style: { width: '100%', height: '100%', objectFit: 'cover' } }),
          g.caption ? h('figcaption', {}, g.caption) : null);
      })));
  }
});
CMS.registerPreviewTemplate('gallery', GalleryPreview);

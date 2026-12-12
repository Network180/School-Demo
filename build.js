// Runs on Netlify before each publish (see netlify.toml).
// Decap CMS saves each news post as its own file in content/news/.
// This joins them into one list, newest first, so the pages can load it.
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'content', 'news');
const posts = fs.readdirSync(dir)
  .filter(f => f.endsWith('.json'))
  .map(f => ({ slug: f.replace(/\.json$/, ''), ...JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) }))
  .filter(p => !p.draft)
  .sort((a, b) => String(b.date).localeCompare(String(a.date)));

fs.writeFileSync(path.join(__dirname, 'content', 'news-index.json'), JSON.stringify({ posts }, null, 2));
console.log('news-index.json: ' + posts.length + ' posts');

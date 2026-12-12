# Sunbird Hills School: demo homepage

A made-up school, built as a portfolio piece. Open `index.html` in any browser to see it.

## What each file does
- `index.html`: the content and structure. Each section has a comment above it (HERO, QUICK FACTS, WELCOME...).
  The crest is drawn as SVG code at the top of this file, so it can never fail to load.
- `style.css`: all the looks. Section 2 ("Design tokens") holds the colours and fonts.
  Change a colour there and it changes everywhere.
- `subjects.html`: the subjects page (Crèche to JHS 3), opened from "See every subject we teach". Subject lists come from NaCCA's curriculum documents.
- `script.js`: two small jobs. It opens and closes the phone menu, and it shrinks the hero crest into the header corner as you scroll, while the school name slides right to make room.
- `news.html`: the full News page. `subjects.html`: subjects from Crèche to JHS 3. `class-finder.html`: parents enter a date of birth and see the class (the start date comes from "Next school year starts on" in the editor).
- `fonts/`: Gabarito (headings) and Atkinson Hyperlegible (body text), stored here so they work offline.
- `images/`: photos, compressed to 70–190 KB each. `crest.svg` is the browser-tab icon.

## How the school edits the site (news, term dates, gallery)
- The staff editor lives at `yoursite/admin`. It is Decap CMS (free, open source). Settings: `admin/config.yml`.
  Live previews (what parents will see) are drawn by `admin/preview.js`.
- Everything the school types is saved in `content/`:
  - `content/news/` one file per news post
  - `content/settings.json` admissions box, next term date, phone and WhatsApp numbers, address, directions, "A day at Sunbird Hills"
  - `content/gallery.json` gallery photos (first four show on the homepage)
- `content.js` loads those files into the pages. Opened straight from your computer (double-click), the pages show the sample text instead, because browsers block this for local files.
- `build.js` runs on Netlify before every publish and joins the news posts into `content/news-index.json`. `netlify.toml` tells Netlify to run it.

### Going live (do these once)
1. Put this folder in a GitHub repository (private is fine) and push it.
2. On Netlify: Add new site, Import from GitHub, pick the repo. Build settings are read from `netlify.toml`.
3. On turbo.decapcms.org: sign up (Free plan), connect the GitHub repo, copy the site ID into `admin/config.yml` (`turbo_site_id`), commit and push.
4. Invite the school's staff account in Turbo. Only they can log in at `/admin`. Everyone else can only read the site.

### Testing the editor on your own computer (optional)
Needs Node.js. In this folder run `npx decap-server`, and in a second window `npx http-server -p 8080`, then open http://localhost:8080/admin and click Login.

## Before using this for a real school
- Replace every sample: name, address, dates, news. The phone and WhatsApp links (`tel:+233552544304`, `wa.me/233552544304`) are the designer's number for the demo: change them to the school's.
- The nav links currently jump to sections of this page. Point them at `about.html` etc. once those pages exist.
- Swap stock photos for the school's own photos, with parents' permission for any child shown.

## Photo credits
All from Pexels (free to use, no attribution required): photos 9424263, 20191067, 30575959, 30575206, 37623445, 27546304
(search the number on pexels.com).

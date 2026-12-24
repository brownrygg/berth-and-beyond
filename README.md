# Berth & Beyond

Static one-page site: `index.html`, `style.css`, `app.js`, `chart-data.js`, `assets/`. The home page has no build step. The guides in `blog/` are built.

- Preview: `python3 -m http.server 8080 --bind 127.0.0.1`
- Prices: `RATES` in `app.js`, plus the package section and JSON-LD in `index.html`
- Inquiries: the form opens WhatsApp with the message written. To change the number, edit `WHATSAPP` in `app.js` and the `wa.me` links and visible number in `index.html`.
- "Send by email" opens a pre-written email. Set `FORM_ENDPOINT` in `app.js` to a form service URL to send it directly.
- Coast slider and sample weeks: `COAST` and `NAMES` in `app.js`. A new stop also needs a route in `chart-data.js`.
- Coastline in `chart-data.js` is (c) OpenStreetMap contributors (ODbL). Keep the credit under the chart.

## Photos

The coast photos are the owners' own drone shots, exported without location data. `founders.webp` is the portrait they supplied. Only name a place in alt text if it is certain.

## Guides (blog)

Write or edit posts in `content/*.md`, then run `node build.js`. It rebuilds `blog/`, `sitemap.xml` and the guide list in `llms.txt`. Don't edit files in `blog/` by hand. Park prices and rules in the posts are for the 2026 season (Telašćica: 2025), so review them each spring.

## After changing style.css, app.js or chart-data.js

Change the `?v=...` value on those files in `index.html` (any new value works). Otherwise returning visitors may keep the old copy for a while.

## Search engines and AI crawlers

`robots.txt` allows everyone, `llms.txt` is a plain summary for AI assistants, and `sitemap.xml` lists the page. If prices, packages or FAQ answers change, also update `llms.txt` and the JSON-LD in `index.html`. `build.js` writes `sitemap.xml`.

## Moving berthandbeyond.com here

Add a `CNAME` file containing `berthandbeyond.com`, then point the DNS at GitHub Pages in Namecheap. Crawlers only read `robots.txt` at the root of a domain, so it takes effect after this move.

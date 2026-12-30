# Barbican Estate — architecture tour

A phone-first, self-guided walking tour of the Barbican Estate in London: four parts, twenty stops, from Farringdon to Barbican station.

**Live at [barbicantour.uk](https://www.barbicantour.uk).**

It's a static site: plain HTML, CSS and JavaScript, with no build step.

## What it does

- **One stop at a time.** Each stop runs in the order you need it: *getting there → when you arrive → what to look for → background → practical → also here*. Directions collapse once you check in.
- **"I'm here" check-ins.** Times for the rest of the route re-forecast from your actual pace. You'll see a warning if you're due to reach somewhere after it closes.
- **Day-aware.** Weekly closures (the Library on Sundays, The Curve on Mondays) are checked against today.
- **Long-term closures.** A stop with a `closure` date greys itself out from that day. It keeps its number and page, but navigation, timings and progress skip it.
- **Look-for checklists**, each item tagged with one of the seven design themes. The themes are always one tap away under *Look for* and summed up at the end.
- **Map.** OpenStreetMap with numbered pins and "where am I?". Grid references match the [official estate map](https://www.cityoflondon.gov.uk/assets/Services-DCCS/barbican-estate/barbican-estate-map.pdf).
- **Works offline** after the first visit, and can be added to the home screen. Progress is stored on the device only (localStorage); there are no accounts. The only analytics are anonymous visit counts (see Analytics below).
- **Photos** of most stops (all but The Curve and the Library) and of key details, so you know what you're looking for. Tap to enlarge.
- Swipe left/right between stops.

## Editing the tour

All content is in [`content/tour.js`](content/tour.js). The comment at the top documents every field. After editing:

```bash
npm run seo     # regenerates the crawler-facing files below
npm run check
```

That checks ids, coordinates, theme tags, opening-rule formats and the service worker's file list, and fails if the generated search files are out of date (so forgetting `npm run seo` can't reach production unnoticed).

### Closing and reopening a stop

Add `closure` to the stop. The app switches over on the `from` date (the first closed day), using the phone's own calendar, so it works offline:

```js
closure: {
  from: "2027-01-04",
  label: "Closed for renovation",
  outlook: "It's expected to reopen around 2030, but no date is confirmed.",
},
```

The static pages can't switch by date, so they say "Closed for renovation from 4 January 2027" as soon as you run `npm run seo`. To reopen the stop, delete `closure`, check its directions and opening details, and look for other mentions of the closure in `content/tour.js` (such as `beforeYouGo`).

### Photos

Photos are in `images/` (AVIF, about 1280px wide) and listed with their credits in [`content/photos.js`](content/photos.js). Each one is attached by its key:

- a stop id (`"wallside"`): shown full-width at the top of that stop
- `"<stop id>--<look-for item id>"` (`"seddon-highwalk--sh-5"`): shown as a thumbnail next to that item
- `"hero"`: the home page banner

Tapping any photo opens it full-screen with its credit. All current photos come from Wikimedia Commons under CC BY / CC BY-SA / CC0, so the author and licence must stay with each one. The check fails if a credit is missing.

To find, add or replace Commons photos, use the scripts in `scripts/photos/`. They need macOS for `sips`, `ffmpeg` (`brew install ffmpeg`) and Python 3 with the standard library only. Their working files go in `.photo-work/`, which git ignores.

1. **Find candidates:** `npm run photos:find -- wallside st-giles` (or no keys, for every stop). Search terms per stop are in `QUERIES` in `find_candidates.py`. With `npm run serve` running, open http://localhost:4173/.photo-work/contact.html. Each thumbnail links to its Commons page and shows its file name.
2. **Pick:** put the file name under the photo key in [`scripts/photos/picks.json`](scripts/photos/picks.json).
3. **Download:** `npm run photos:download` handles any pick that has no image yet. Pass keys to redo specific ones, or `--all`. It crops to even dimensions, converts to sRGB, encodes `images/<key>.avif`, and updates `content/photos.js`: size always, and credit only when the file changed. A new or changed photo gets the alt text `TODO`.
4. **Finish:** write the alt text, add any new key to the photo list in `sw.js`, then `npm run check`. The check fails until both are done.

To use your own photo instead, encode it with the command below, then edit its `content/photos.js` entry by hand and remove it from `picks.json`. Both dimensions must be even.

```bash
ffmpeg -i in.jpg -vf scale=out_color_matrix=bt601:out_range=full,format=yuv420p -frames:v 1 -c:v libsvtav1 -crf 44 -color_range pc -colorspace smpte170m -color_primaries bt709 -color_trc iec61966-2-1 images/<key>.avif
```

Don't make AVIFs with `sips`: it can store them as a grid of tiles, which Firefox can't show. `npm run check` rejects those.

If you add or rename an app file, add it to `APP_FILES` in [`sw.js`](sw.js). Bump `VERSION` there whenever you want every phone to drop its old cached copy.

## Running locally

```bash
npm run serve
```

Then open http://localhost:4173. A server is needed because ES modules and the service worker don't run from `file://`.

## Deploying

The site is deployed on Vercel as a static site, with no framework and no build command. [`vercel.json`](vercel.json) stops the service worker itself from being cached.

The domain `barbicantour.uk` is registered at Cloudflare. Its DNS has two CNAME records, `@` and `www`, both pointing to the target Vercel shows under the project's Settings → Domains, set to **DNS only** (not proxied). `www.barbicantour.uk` is the primary domain, and the bare domain redirects to it. `index.html` has a matching `<link rel="canonical">`, so search engines treat the old `barbican-mauve.vercel.app` address as a copy.

## Search engines and AI agents

The app lives at `#/` URLs, and crawlers ignore everything after `#`, so on its own the site would be one near-empty page. [`scripts/build-seo.mjs`](scripts/build-seo.mjs) generates, from `content/tour.js` and `content/photos.js`, everything they can read. Run it with `npm run seo` after editing content, and commit the output:

- `stop/<id>/index.html`: one plain page per stop (text, photo credits, sources, a button into the app). Search results link here.
- `sitemap.xml`, `llms.txt` and `llms-full.txt` (the whole tour as Markdown, for AI agents).
- Two marked regions of `index.html`: JSON-LD (`TouristTrip`) in the head, and a text version of the home page inside `#app`. A one-line script adds `js` to `<html>` before first paint, and `styles.css` hides that text when JavaScript is on, so phones never see it.

`robots.txt` and `static-page.css` are written by hand. `robots.txt` lets search engines and AI answer bots in and blocks AI training crawlers (the tour text is CC BY-NC-SA, and the author doesn't want it used for training). `images/social.jpg` (1200×630, cropped from the hero photo, so it carries the hero's CC BY-SA credit) is the link-preview image, because WhatsApp and iMessage don't show AVIF.

`vercel.json` sets `trailingSlash` so every stop has one URL, `/stop/<id>/`. The service worker fetches those pages from the network instead of serving the cached app shell.

## Analytics

[Vercel Web Analytics](https://vercel.com/docs/analytics) counts visits anonymously: no cookies, no personal data. Its automatic tracking ignores `#/` routes, so `trackView()` in `app.js` reports each screen as a virtual page (`/`, `/stop/<id>`, `/route`, `/map`, `/finish`). In the Vercel dashboard, the Pages table then shows visitors per stop, and `/finish` approximates completions. Custom events (check-ins, ticks, installs) aren't available on the Hobby plan.

## Licence

The tour is free to use, forever. It's an independent guide, not affiliated with the Barbican Centre or the City of London.

- **Code** (HTML, CSS, JavaScript, scripts): [GNU AGPL v3.0](LICENSE). If you run a modified version as a website, you must publish your source under the same licence.
- **Tour content** (the route and all the writing in `content/tour.js`): [CC BY-NC-SA 4.0](content/LICENSE). Share and adapt it with credit, under the same licence, but not for commercial use (no selling it, no paid apps or tours).
- **Photos and map data** keep their own licences (see Credits).

© 2026 Dilyan Damyanov.

## Credits

- Photos from [Wikimedia Commons](https://commons.wikimedia.org), credited individually in the app (home page → Photo credits) and in `content/photos.js`. Some are cropped and resized.
- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), via [Leaflet](https://leafletjs.com) (vendored in `vendor/`, BSD-2-Clause).
- Grid references from the official Barbican Estate map, © City of London. The map itself is linked, not redistributed.
- Opening details change, so check each venue's own page before you go.

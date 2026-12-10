# Barbican Estate — architecture tour

A phone-first, self-guided walking tour of the Barbican Estate in London: four parts, twenty stops, from Farringdon to Barbican station.

It's a static site: plain HTML, CSS and JavaScript, with no build step.

## What it does

- **One stop at a time.** Each stop runs in the order you need it: *getting there → when you arrive → what to look for → background → practical → also here*. Directions collapse once you check in.
- **"I'm here" check-ins.** Times for the rest of the route re-forecast from your actual pace. You'll see a warning if you're due to reach somewhere after it closes.
- **Day-aware.** Weekly closures (the Library on Sundays, The Curve on Mondays) are checked against today.
- **Look-for checklists**, each item tagged with one of the seven design themes. The themes are always one tap away under *Look for* and summed up at the end.
- **Map.** OpenStreetMap with numbered pins and "where am I?". Grid references match the [official estate map](https://www.cityoflondon.gov.uk/assets/Services-DCCS/barbican-estate/barbican-estate-map.pdf).
- **Works offline** after the first visit, and can be added to the home screen. Progress is stored on the device only (localStorage); there are no accounts and no tracking.
- **Photos** of every stop and of key details, so you know what you're looking for. Tap to enlarge.
- Swipe left/right between stops.

## Editing the tour

All content is in [`content/tour.js`](content/tour.js). The comment at the top documents every field. After editing:

```bash
npm run check
```

That checks ids, coordinates, theme tags, opening-rule formats and the service worker's file list.

### Photos

Photos are in `images/` (AVIF, about 1280px wide) and listed with their credits in [`content/photos.js`](content/photos.js). Each one is attached by its key:

- a stop id (`"wallside"`): shown full-width at the top of that stop
- `"<stop id>--<look-for item id>"` (`"seddon-highwalk--sh-5"`): shown as a thumbnail next to that item
- `"hero"`: the home page banner

Tapping any photo opens it full-screen with its credit. All current photos come from Wikimedia Commons under CC BY / CC BY-SA / CC0, so the author and licence must stay with each one. The check fails if a credit is missing.

To add or replace one:

```bash
sips -s format avif -s formatOptions 25 photo.jpg --out images/<key>.avif
```

Keep both dimensions even, because Chrome won't paint odd-sized AVIFs from this encoder. Then add an entry to `content/photos.js` and add the key to the photo list in `sw.js`.

If you add or rename an app file, add it to `APP_FILES` in [`sw.js`](sw.js). Bump `VERSION` there whenever you want every phone to drop its old cached copy.

## Running locally

```bash
npm run serve
```

Then open http://localhost:4173. A server is needed because ES modules and the service worker don't run from `file://`.

## Deploying

The site is deployed on Vercel as a static site, with no framework and no build command. [`vercel.json`](vercel.json) stops the service worker itself from being cached.

## Credits

- Photos from [Wikimedia Commons](https://commons.wikimedia.org), credited individually in the app (home page → Photo credits) and in `content/photos.js`. Some are cropped and resized.
- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), via [Leaflet](https://leafletjs.com) (vendored in `vendor/`, BSD-2-Clause).
- Grid references from the official Barbican Estate map, © City of London. The map itself is linked, not redistributed.
- Opening details change, so check each venue's own page before you go.

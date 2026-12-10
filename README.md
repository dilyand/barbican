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
- Swipe left/right between stops.

## Editing the tour

All content is in [`content/tour.js`](content/tour.js). The comment at the top documents every field. After editing:

```bash
npm run check
```

That checks ids, coordinates, theme tags, opening-rule formats and the service worker's file list.

If you add or rename an app file, add it to `APP_FILES` in [`sw.js`](sw.js). Bump `VERSION` there whenever you want every phone to drop its old cached copy.

## Running locally

```bash
npm run serve
```

Then open http://localhost:4173. A server is needed because ES modules and the service worker don't run from `file://`.

## Deploying

The site is deployed on Vercel as a static site, with no framework and no build command. [`vercel.json`](vercel.json) stops the service worker itself from being cached.

## Credits

- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), via [Leaflet](https://leafletjs.com) (vendored in `vendor/`, BSD-2-Clause).
- Grid references from the official Barbican Estate map, © City of London. The map itself is linked, not redistributed.
- Opening details change, so check each venue's own page before you go.

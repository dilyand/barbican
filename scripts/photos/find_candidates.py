"""Search Wikimedia Commons for freely licensed photo candidates, per tour stop.

    python3 -I scripts/photos/find_candidates.py              # every stop below
    python3 -I scripts/photos/find_candidates.py wallside st-giles

Writes .photo-work/candidates.json and .photo-work/contact.html. Open the
contact sheet through any local server (e.g. `npm run serve`, then
http://localhost:4173/.photo-work/contact.html). Each thumbnail shows its
Commons file name: copy the one you want into scripts/photos/picks.json,
then run download_photos.py.

Only CC0 / public-domain / CC BY / CC BY-SA images at least 1000px wide are kept.
Standard library only.
"""
import html, json, re, sys, time, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WORK = ROOT / ".photo-work"
UA = "tour-photo-picker/1.0 (static site builder; python-urllib)"
API = "https://commons.wikimedia.org/w/api.php"
FREE = re.compile(r"^(CC0|Public domain|PD|CC BY(-SA)? [0-9.]+)", re.I)

# Search terms per photo key. `incategory:"…"` searches a Commons category.
QUERIES = {
    "hero": ['incategory:"Barbican Estate" towers', "Barbican Estate towers"],
    "charterhouse-square": ["Charterhouse Square", "Charterhouse Square Barbican"],
    "golden-lane": ['incategory:"Great Arthur House"', 'incategory:"Golden Lane Estate"'],
    "fann-street": ["Fann Street Barbican", "Fann Street London", "Barbican Estate Fann Street Willoughby House", "Barbican Estate northern edge Beech Street", "Ben Jonson House Barbican", "Defoe House Barbican"],
    "beech-street": ['incategory:"Beech Street, London"'],
    "beech-gardens": ["Beech Gardens Barbican", "Bryer Court Barbican", "Shakespeare Tower Barbican"],
    "seddon-highwalk": ["Lauderdale Tower", "Barbican highwalk", "Thomas More House Barbican", "Seddon House Barbican"],
    "ironmongers-hall": ["Ironmongers' Hall", "Ironmongers Hall London"],
    "wallside": ["Barbican London Wall bastion", "Wallside Barbican"],
    "st-giles": ["St Giles Cripplegate", "St Giles without Cripplegate interior"],
    "gilbert-bridge": ["Gilbert Bridge Barbican", "Barbican lake"],
    "lakeside-terrace": ["Barbican Lakeside Terrace", "Barbican lake fountain"],
    "barbican-centre": ["Barbican Centre foyer", "Barbican Centre interior"],
    "the-curve": ["Curve gallery Barbican", "Barbican Curve exhibition", "Barbican Centre Curve gallery"],
    "library": ["Barbican Library interior", "Barbican Library", "Barbican Library Silk Street"],
    "art-gallery": ["Barbican Art Gallery"],
    "sculpture-court": ["Frobisher Crescent Barbican", "Barbican Sculpture Court"],
    "conservatory": ['incategory:"Barbican Conservatory"'],
    "speed-house": ["Speed House Barbican", "Barbican Speed Garden"],
    "silk-street": ["Silk Street Barbican entrance", "Guildhall School of Music and Drama Silk Street"],
    "london-wall-place": ["London Wall Place"],
    "details": ["Barbican bush hammered concrete", "Barbican concrete texture"],
}


def api(params):
    params = {**params, "format": "json", "formatversion": "2"}
    req = urllib.request.Request(API + "?" + urllib.parse.urlencode(params), headers={"User-Agent": UA})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.load(r)
        except Exception:  # rate limiting shows up as HTTP errors or non-JSON
            time.sleep(3 * (attempt + 1))
    return {}


def text(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()


def search(queries):
    seen, found = set(), []
    for q in queries:
        data = api({
            "action": "query", "generator": "search", "gsrsearch": q, "gsrnamespace": 6, "gsrlimit": 24,
            "prop": "imageinfo", "iiprop": "url|size|extmetadata|mime", "iiurlwidth": 320,
        })
        time.sleep(1.2)  # be polite to the API
        for p in sorted(data.get("query", {}).get("pages", []), key=lambda p: p.get("index", 0)):
            ii = (p.get("imageinfo") or [{}])[0]
            md = ii.get("extmetadata", {})
            lic = text(md.get("LicenseShortName", {}).get("value"))
            if p["title"] in seen or ii.get("mime") not in ("image/jpeg", "image/png", "image/webp"):
                continue
            if not FREE.match(lic) or ii.get("width", 0) < 1000:
                continue
            seen.add(p["title"])
            found.append({
                "file": p["title"].removeprefix("File:"),
                "thumb": ii.get("thumburl"),
                "page": ii.get("descriptionurl"),
                "w": ii.get("width"), "h": ii.get("height"),
                "author": text(md.get("Artist", {}).get("value"))[:80],
                "license": lic,
                "date": text(md.get("DateTimeOriginal", {}).get("value"))[:10],
                "desc": text(md.get("ImageDescription", {}).get("value"))[:160],
            })
    return found[:24]


def main():
    keys = sys.argv[1:] or list(QUERIES)
    unknown = [k for k in keys if k not in QUERIES]
    if unknown:
        sys.exit(f"No search terms for {unknown}. Add them to QUERIES in {Path(__file__).name}.")
    WORK.mkdir(exist_ok=True)
    results = {}
    for k in keys:
        results[k] = search(QUERIES[k])
        print(f"{k:22} {len(results[k])} candidates", flush=True)
    (WORK / "candidates.json").write_text(json.dumps(results, indent=1))

    css = ("body{font:12px system-ui,sans-serif;margin:10px}h2{font-size:15px;margin:16px 0 6px}"
           ".g{display:flex;flex-wrap:wrap;gap:6px}figure{margin:0;width:180px}"
           "img{width:180px;height:126px;object-fit:cover;display:block;background:#ddd}"
           "figcaption{font-size:10.5px;line-height:1.25;margin-top:2px;user-select:all}"
           "small{color:#666;user-select:none}")
    out = [f"<!doctype html><meta charset=utf-8><title>Photo candidates</title><style>{css}</style>"]
    for k, items in results.items():
        out.append(f"<h2>{k}</h2><div class=g>")
        for c in items:
            out.append(
                f"<figure><a href='{c['page']}' target=_blank><img loading=lazy src='{c['thumb']}' title='{html.escape(c['desc'])}'></a>"
                f"<figcaption>{html.escape(c['file'])}<br><small>{c['date'][:4]} · {html.escape(c['license'])} · {c['w']}×{c['h']}</small></figcaption></figure>")
        out.append("</div>")
    (WORK / "contact.html").write_text("".join(out))
    print(f"\nContact sheet: {WORK / 'contact.html'}")


if __name__ == "__main__":
    main()

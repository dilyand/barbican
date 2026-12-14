"""Download the photos listed in scripts/photos/picks.json into images/ as AVIF,
and keep content/photos.js in step.

    python3 -I scripts/photos/download_photos.py              # only keys not yet in images/
    python3 -I scripts/photos/download_photos.py wallside     # (re)do specific keys
    python3 -I scripts/photos/download_photos.py --all        # redo everything

For each key it:
  1. fetches the Commons file's licence and author, and a standard-size thumbnail
     (1920px wide for "hero", 1280 for landscape, 960 for portrait);
  2. crops to even dimensions, converts to sRGB and encodes images/<key>.avif
     as a single AV1 frame. (`sips` can write AVIF itself, but as a grid of
     tiles, which Firefox can't show.)
  3. updates w/h/credit in content/photos.js. A new key gets an entry with
     alt "TODO: …", which `npm run check` rejects until you write a real alt text.

macOS only (uses `sips`), and needs `ffmpeg` (brew install ffmpeg). Python standard library only. Afterwards: add any new key
to the photo list in sw.js, write the alt text, and run `npm run check`.
"""
import html, json, os, re, shutil, subprocess, sys, time, urllib.parse, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PICKS = Path(__file__).with_name("picks.json")
IMAGES = ROOT / "images"
PHOTOS_JS = ROOT / "content" / "photos.js"
RAW = ROOT / ".photo-work" / "raw"
UA = "tour-photo-picker/1.0 (static site builder; python-urllib)"
API = "https://commons.wikimedia.org/w/api.php"
CRF = "44"  # AV1 quality: lower is better and bigger
SRGB = "/System/Library/ColorSync/Profiles/sRGB Profile.icc"
FREE = re.compile(r"^(CC0|Public domain|CC BY(-SA)? [0-9.]+)$")


def fetch(url, params=None):
    if params:
        url += "?" + urllib.parse.urlencode({**params, "format": "json", "formatversion": "2"})
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except Exception as e:
            if attempt == 3:
                raise
            # When Commons rate-limits (429) it says how long to wait in Retry-After.
            after = getattr(e, "headers", None) and e.headers.get("Retry-After")
            wait = int(after) if after and after.isdigit() else 30 * (attempt + 1)
            print(f"  retrying in {wait}s ({e})")
            time.sleep(wait)


def text(s):
    return html.unescape(re.sub(r"<[^>]+>", "", s or "")).strip()


def info(file, width):
    data = json.loads(fetch(API, {
        "action": "query", "titles": f"File:{file}", "prop": "imageinfo",
        "iiprop": "url|size|extmetadata", "iiurlwidth": width,
    }))
    page = data["query"]["pages"][0]
    if "imageinfo" not in page:
        sys.exit(f"Commons has no file named {file!r}")
    return page["imageinfo"][0]


def dims(path):
    out = subprocess.run(["sips", "-g", "pixelWidth", "-g", "pixelHeight", str(path)], capture_output=True, text=True).stdout
    return int(re.search(r"pixelWidth: (\d+)", out)[1]), int(re.search(r"pixelHeight: (\d+)", out)[1])


def encode(raw, out):
    png = raw.with_suffix(".png")
    subprocess.run(["sips", "-s", "format", "png", "-m", SRGB, str(raw), "--out", str(png)], check=True, capture_output=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(png),
                    "-vf", "scale=out_color_matrix=bt601:out_range=full,format=yuv420p",
                    "-frames:v", "1", "-c:v", "libsvtav1", "-preset", "3", "-crf", CRF,
                    "-color_range", "pc", "-colorspace", "smpte170m",
                    "-color_primaries", "bt709", "-color_trc", "iec61966-2-1", str(out)],
                   check=True, env={**os.environ, "SVT_LOG": "1"})  # 1 = errors only


def js(s):
    return json.dumps(s, ensure_ascii=False)


def process(key, file):
    meta = info(file, 320)
    w0, h0 = meta["width"], meta["height"]
    width = 1920 if key == "hero" else (1280 if w0 >= h0 else 960)
    if w0 > width:  # Commons only serves certain thumbnail widths, so use these
        url = info(file, width)["thumburl"]
    else:
        url = meta["url"]
    md = meta["extmetadata"]
    lic = text(md.get("LicenseShortName", {}).get("value"))
    if not FREE.match(lic):
        sys.exit(f"{key}: licence {lic!r} isn't one this site can use")

    RAW.mkdir(parents=True, exist_ok=True)
    raw = RAW / f"{key}.jpg"
    raw.write_bytes(fetch(url))
    w, h = dims(raw)
    if w % 2 or h % 2:
        subprocess.run(["sips", "-c", str(h - h % 2), str(w - w % 2), str(raw)], check=True, capture_output=True)
    IMAGES.mkdir(exist_ok=True)
    out = IMAGES / f"{key}.avif"
    encode(raw, out)
    w, h = dims(out)
    author = re.sub(r"\s+", " ", text(md.get("Artist", {}).get("value"))).replace("User:", "") or "Unknown"
    credit = {
        "author": author, "license": lic,
        "licenseUrl": text(md.get("LicenseUrl", {}).get("value")),
        "source": meta["descriptionurl"],
    }
    print(f"{key:26} {w}x{h} {out.stat().st_size // 1024:4d} KB  {lic:13} {author[:40]}")
    return w, h, credit


def update_photos_js(key, w, h, credit):
    s = PHOTOS_JS.read_text()
    block = re.compile(r'(  "' + re.escape(key) + r'": \{\n)(.*?)(\n  \},)', re.S)
    m = block.search(s)
    if m:  # existing entry: always refresh the size; replace the credit only if it's now a different file
        body = re.sub(r"w: \d+, h: \d+", f"w: {w}, h: {h}", m[2])
        if js(credit["source"]) not in body:
            body = re.sub(r"author: .*?, license: .*?,\n", f"author: {js(credit['author'])}, license: {js(credit['license'])},\n", body)
            body = re.sub(r"licenseUrl: .*?,\n", f"licenseUrl: {js(credit['licenseUrl'])},\n", body)
            body = re.sub(r"source: .*?,$", f"source: {js(credit['source'])},", body, flags=re.M)
            body = re.sub(r"alt: .*?,\n", 'alt: "TODO: describe what this photo shows",\n', body)
            print(f"  → {key} now uses a different file: rewrite its alt text in content/photos.js")
        s = s[:m.start(2)] + body + s[m.end(2):]
    else:
        entry = (f'  "{key}": {{\n'
                 f'    src: "images/{key}.avif", w: {w}, h: {h},\n'
                 f'    alt: "TODO: describe what this photo shows",\n'
                 f'    author: {js(credit["author"])}, license: {js(credit["license"])},\n'
                 f'    licenseUrl: {js(credit["licenseUrl"])},\n'
                 f'    source: {js(credit["source"])},\n'
                 f'  }},\n')
        s = s.replace("\n};", "\n" + entry + "};", 1) if s.rstrip().endswith("};") else s
        print(f"  → new entry for {key}: write its alt text in content/photos.js and add it to sw.js")
    PHOTOS_JS.write_text(s)


def main():
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg is needed to encode the photos: brew install ffmpeg")
    picks = json.loads(PICKS.read_text())
    args = sys.argv[1:]
    if "--all" in args:
        keys = list(picks)
    elif args:
        keys = args
    else:
        keys = [k for k in picks if not (IMAGES / f"{k}.avif").exists()]
    missing = [k for k in keys if k not in picks]
    if missing:
        sys.exit(f"Not in picks.json: {missing}")
    if not keys:
        print("Nothing to do: every pick already has an image. Pass keys or --all to redo.")
        return
    for k in keys:
        w, h, credit = process(k, picks[k])
        update_photos_js(k, w, h, credit)
        time.sleep(1.5)
    print("\nNext: npm run check")


if __name__ == "__main__":
    main()

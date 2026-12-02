#!/usr/bin/env python3
"""Download openly-licensed archival photos from Wikimedia Commons and prepare them for the film.

For every entry in assets/images_manifest.json:
  * fetches licence / author metadata via the Commons API (recorded in src/data/credits.json)
  * downloads a 2400px rendition
  * writes public/images/<id>.jpg (light documentary grade) and <id>_blur.jpg (parallax background)
Only free licences are accepted (CC0, PD, CC BY, CC BY-SA). Anything else is skipped.
"""
import io, json, os, re, sys, time, urllib.parse, urllib.request, urllib.error
from PIL import Image, ImageEnhance, ImageFilter, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MANIFEST = os.path.join(ROOT, "assets/images_manifest.json")
OUT = os.path.join(ROOT, "public/images")
CREDITS = os.path.join(ROOT, "src/data/credits.json")
# Wikimedia's robot policy requires a descriptive User-Agent WITH contact info (URL or e-mail).
# Set it yourself:  export WIKIMEDIA_UA="MyDocFilm/1.0 (you@example.com)"
UA = {"User-Agent": os.environ.get("WIKIMEDIA_UA", "")}
API = "https://commons.wikimedia.org/w/api.php"
FREE = re.compile(r"^(CC0|Public domain|PD|CC BY(-SA)? \d\.\d)", re.I)


def get(url, binary=False):
    for i in range(8):
        try:
            time.sleep(3)
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
                data = r.read()
            return data if binary else json.loads(data)
        except urllib.error.HTTPError as e:
            if e.code not in (429, 503):
                raise
            time.sleep(20 * (i + 1))
    raise RuntimeError("rate limited: " + url)


def strip_html(s):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", s or "")).strip()


def grade(img: Image.Image) -> Image.Image:
    img = ImageOps.exif_transpose(img).convert("RGB")
    img = ImageEnhance.Color(img).enhance(0.82)
    img = ImageEnhance.Contrast(img).enhance(1.08)
    # cool shadows / warm highlights split-tone
    r, g, b = img.split()
    b = b.point(lambda v: min(255, int(v * 1.0 + (255 - v) * 0.06)))
    r = r.point(lambda v: min(255, int(v * 1.0 + v * 0.03)))
    return Image.merge("RGB", (r, g, b))


def main():
    if not UA["User-Agent"]:
        sys.exit("Set WIKIMEDIA_UA with your contact info (see Wikimedia User-Agent policy).")
    manifest = json.load(open(MANIFEST))
    credits = json.load(open(CREDITS)) if os.path.exists(CREDITS) else {}
    os.makedirs(OUT, exist_ok=True)
    only = set(sys.argv[1:])
    for item in manifest:
        iid, title = item["id"], item["file"]
        if only and iid not in only:
            continue
        if os.path.exists(os.path.join(OUT, f"{iid}.jpg")) and iid in credits and not only:
            continue
        q = {"action": "query", "format": "json", "titles": title, "prop": "imageinfo",
             "iiprop": "url|extmetadata|size", "iiurlwidth": 2400}
        r = get(API + "?" + urllib.parse.urlencode(q))
        page = next(iter(r["query"]["pages"].values()))
        if "imageinfo" not in page:
            print("MISSING", iid, title)
            continue
        ii = page["imageinfo"][0]
        m = ii["extmetadata"]
        lic = m.get("LicenseShortName", {}).get("value", "")
        if not FREE.match(lic):
            print("SKIP (licence)", iid, lic)
            continue
        url = ii.get("thumburl") or ii["url"]
        img = Image.open(io.BytesIO(get(url, binary=True)))
        g = grade(img)
        if g.width > 2400:
            g = g.resize((2400, int(g.height * 2400 / g.width)), Image.LANCZOS)
        g.save(os.path.join(OUT, f"{iid}.jpg"), quality=90)
        bl = g.copy()
        bl.thumbnail((960, 960))
        bl = ImageEnhance.Brightness(bl.filter(ImageFilter.GaussianBlur(18))).enhance(0.7)
        bl.save(os.path.join(OUT, f"{iid}_blur.jpg"), quality=85)
        date = strip_html(m.get("DateTimeOriginal", {}).get("value", ""))[:10]
        credits[iid] = {
            "file": title,
            "title": item.get("caption", ""),
            "author": strip_html(m.get("Artist", {}).get("value", "unknown"))[:90],
            "license": lic,
            "url": ii.get("descriptionurl", ""),
            "date": item.get("date", date),
        }
        json.dump(credits, open(CREDITS, "w"), ensure_ascii=False, indent=2)
        print("OK", iid, lic, credits[iid]["author"], flush=True)


if __name__ == "__main__":
    main()

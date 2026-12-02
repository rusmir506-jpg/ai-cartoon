"""Search Wikimedia Commons and print file titles with licence + size (research helper)."""
import json, sys, time, urllib.parse, urllib.request, urllib.error
UA = {"User-Agent": "DocumentaryResearch/1.0 (educational documentary)"}
API = "https://commons.wikimedia.org/w/api.php"
def q(params):
    url = API + "?" + urllib.parse.urlencode({**params, "format": "json"})
    for i in range(6):
        try:
            time.sleep(6)
            return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA)))
        except urllib.error.HTTPError as e:
            if e.code != 429: raise
            time.sleep(30 * (i + 1))
    raise RuntimeError("rate limited")
for term in sys.argv[1:]:
    r = q({"action": "query", "generator": "search", "gsrsearch": term, "gsrnamespace": 6, "gsrlimit": 12,
           "prop": "imageinfo", "iiprop": "size|extmetadata", "iiextmetadatafilter": "LicenseShortName|DateTimeOriginal"})
    print("==", term)
    for p in sorted(r.get("query", {}).get("pages", {}).values(), key=lambda p: p.get("index", 0)):
        ii = p["imageinfo"][0]; m = ii.get("extmetadata", {})
        print(f'  {p["title"]} | {ii["width"]}x{ii["height"]} | {m.get("LicenseShortName",{}).get("value")} | {str(m.get("DateTimeOriginal",{}).get("value",""))[:20]}')

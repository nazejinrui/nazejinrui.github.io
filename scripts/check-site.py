"""Check the sitemap, local HTML resources, and literal JS/CSS asset paths."""
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from collections import Counter
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
HOST = "nazejinrui.github.io"
ASSET = re.compile(r"""["'(](?P<url>(?:assets/|data/|\.\./)[^\s#?)"'<>]+?\.(?:css|svg|jpg|js|json))(?=[?#)"'])""")
errors = []
story_links = set()
map_data = json.loads((ROOT / "data/data.json").read_text(encoding="utf-8"))
public_stories = {n["id"] for n in map_data["nodes"] if set(n["categories"]) - {"evolution", "homes"}}


def check(source, value):
    url = urlsplit(value)
    if (url.netloc and url.hostname != HOST) or (url.scheme and url.scheme not in {"http", "https"}) or not url.path:
        return
    file = (ROOT / url.path.lstrip("/")) if (url.netloc or url.path.startswith("/")) else (source.parent / url.path)
    if not file.exists() or (file.is_dir() and not (file / "index.html").is_file()):
        errors.append(f"{source.relative_to(ROOT)}: {value}")
    if file.resolve() in {ROOT, ROOT / "index.html"} and url.fragment.startswith("story-"):
        story_links.add((source, value))
        match = re.fullmatch(r"story-(\d+)", url.fragment)
        if not match or int(match[1]) not in public_stories:
            errors.append(f"{source.relative_to(ROOT)}: invalid story link {value}")


class HTMLLinks(HTMLParser):
    def __init__(self, source):
        super().__init__()
        self.source = source

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        for key in ("href", "src", "poster", "xlink:href"):
            if attrs.get(key):
                check(self.source, attrs[key])
        if tag == "meta" and attrs.get("property") in {"og:image", "og:url"} and attrs.get("content"):
            check(self.source, attrs["content"])


sitemap = ROOT / "sitemap.xml"
sitemap_namespace = "http://www.sitemaps.org/schemas/sitemap/0.9"
sitemap_root = ET.parse(sitemap).getroot()
if sitemap_root.tag != f"{{{sitemap_namespace}}}urlset":
    errors.append("sitemap.xml: expected a sitemap urlset")
urls = [
    (entry.findtext(f"{{{sitemap_namespace}}}loc") or "").strip()
    for entry in sitemap_root.findall(f"{{{sitemap_namespace}}}url")
]
for url, count in Counter(urls).items():
    if count > 1:
        errors.append(f"sitemap.xml: duplicate URL {url}")
expected_stories = {f"https://{HOST}/stories/"}
for node in map_data["nodes"]:
    if node["id"] in public_stories:
        slug = node.get("page", f"story-{node['id']}")
        expected_stories.add(f"https://{HOST}/stories/{slug}/")
for url in sorted(expected_stories.difference(urls)):
    errors.append(f"sitemap.xml: missing public article URL {url}")
for url in urls:
    parts = urlsplit(url)
    if parts.scheme != "https" or parts.netloc != HOST or not parts.path or parts.query or parts.fragment:
        errors.append(f"sitemap.xml: expected a canonical site URL, got {url!r}")
    check(sitemap, url)
pages = sorted([*ROOT.glob("*.html"), *(ROOT / "stories").rglob("*.html")])
for page in pages:
    HTMLLinks(page).feed(page.read_text(encoding="utf-8-sig"))
for person in map_data["peopleCards"].values():
    if person.get("portrait"):
        check(ROOT / "index.html", person["portrait"])
for node in map_data["nodes"]:
    if "diagram" in node:
        diagram = node["diagram"]
        check(ROOT / "index.html", diagram["src"])
        if not all(diagram.get(key) for key in ("title", "alt", "caption")):
            errors.append(f"Node {node['id']}: diagram needs a title, alt text, and caption")
for src in (ROOT / "assets").rglob("*"):
    if src.suffix not in {".css", ".js"}:
        continue
    # CSS url() is relative to the stylesheet; dynamic JS links are relative to the HTML.
    base = src if src.suffix == ".css" else ROOT / "index.html"
    for match in ASSET.finditer(src.read_text(encoding="utf-8")):
        check(base, match["url"])
if errors:
    raise SystemExit("\n".join(errors))
print(f"Checked {len(pages)} HTML files, {len(urls)} sitemap URLs, and {len(story_links)} map story links.")

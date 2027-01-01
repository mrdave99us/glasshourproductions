"""Puts the homepage live: copies the finished site (dream/site/) into public/, which is what the build ships at /.

    python tools/golive.py          then build, gate, commit and push as usual

Changes are made and looked at in dream/site/. The copies in public/ are written only by this script: never edit
public/index.html, public/*.js, public/*.css, public/a/, public/show/ or public/web/ by hand.
Give a changed script or style sheet a new ?v= in dream/site/index.html, so returning visitors get it.
"""
import filecmp
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC, OUT = ROOT / "dream/site", ROOT / "public"
SITE = "https://glasshourproductions.com/"
# try-out pages that are not part of the public site
SKIP = {"look-flyer.html", "look-room.html", "look-wall.html", "showpieces.html", "show/js"}
OWN = ("a", "show", "web")          # folders in public/ that belong to this page alone

html = (SRC / "index.html").read_text(encoding="utf-8")


def swap(old, new):
    global html
    if html.count(old) != 1:
        raise SystemExit(f"expected once in dream/site/index.html, found {html.count(old)}: {old}")
    html = html.replace(old, new)


start = html.index('<meta property="og:image" content="') + len('<meta property="og:image" content="')
share = html[start:html.index('"', start)]
swap('<meta name="robots" content="noindex, nofollow">\n', "")
swap(share, SITE + "a/share.jpg")
swap('<meta property="og:type" content="website">', f'<link rel="canonical" href="{SITE}">\n<meta property="og:type" content="website">\n<meta property="og:site_name" content="Glass Hour Productions">\n<meta property="og:url" content="{SITE}">')

want = {}
for f in SRC.rglob("*"):
    rel = f.relative_to(SRC).as_posix()
    if f.is_file() and rel != "index.html" and not any(rel == s or rel.startswith(s + "/") for s in SKIP):
        want[rel] = f
n = 0
for rel, f in want.items():
    t = OUT / rel
    if t.exists() and filecmp.cmp(f, t, shallow=False):
        continue
    t.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(f, t)
    n += 1
for d in OWN:
    for f in (OUT / d).rglob("*"):
        if f.is_file() and f.relative_to(OUT).as_posix() not in want:
            print("no longer in dream/site, remove by hand:", f.relative_to(ROOT).as_posix())
(OUT / "index.html").write_text(html, encoding="utf-8", newline="\n")
print(f"front page written from dream/site: {n} of {len(want)} files changed")

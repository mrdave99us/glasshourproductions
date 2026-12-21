"""Puts the staging page live: copies /staging-v3/ onto the front page.

    python tools/golive.py          then build, gate, commit and push as usual

staging-v3/index.html + src/v3/ are where changes are made and looked at. The front page is index.html + src/live/,
written only by this script, so nothing on staging reaches the public page until it is run. Never edit those by hand.
Pictures and films in public/v3/ are shared by both: give a changed file a new name or a ?v= so the live page keeps its own.
"""
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://glasshourproductions.com/"
html = (ROOT / "staging-v3/index.html").read_text(encoding="utf-8")


def swap(old, new):
    global html
    if html.count(old) != 1:
        raise SystemExit(f"expected once in staging-v3/index.html, found {html.count(old)}: {old}")
    html = html.replace(old, new)


title = re.search(r"<title>(.*?)</title>", html).group(1)
desc = re.search(r'<meta name="description" content="(.*?)">', html).group(1)
swap('<meta name="robots" content="noindex, nofollow">\n', "")
swap('<a class="mark" href="/staging-v3/"', '<a class="mark" href="/"')
swap('src="/src/v3/home.js"', 'src="/src/live/home.js"')
swap("</head>", f"""<link rel="canonical" href="{SITE}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Glass Hour Productions">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{SITE}">
<meta property="og:image" content="{SITE}og.png?v=2">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
</head>""")
if "staging" in html:
    raise SystemExit("the live page would still mention staging")
(ROOT / "index.html").write_text(html, encoding="utf-8", newline="\n")
shutil.copytree(ROOT / "src/v3", ROOT / "src/live", dirs_exist_ok=True)
for f in (ROOT / "src/live").iterdir():
    if not (ROOT / "src/v3" / f.name).exists():
        raise SystemExit(f"src/live/{f.name} is no longer in src/v3: remove it")
print("front page written from staging-v3")

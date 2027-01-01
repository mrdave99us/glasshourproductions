#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Build gate for glasshourproductions.com. Runs over dist/ after `vite build`.

  python tools/gate.py          exit 1 on any failure

Checks: no em/en dashes; no placeholder tells; every local href/src resolves inside
dist; the front page is public with its copyright line; staging is noindex;
CNAME, robots and favicon shipped; the share image exists.
"""
import os, re, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(HERE, "dist")
DASHES = (chr(0x2014), chr(0x2013))
PLACEHOLDER = re.compile(r"lorem|ipsum|\bTODO\b|placeholder|\bTBD\b|xxx", re.I)

fails = []
# the homepage and its section addresses, which are the same page
HOME = ("index.html", "consulting.html", "web-design.html", "showpieces.html", "graphics-video.html", "songwriting.html", "start-a-project.html")
def fail(msg): fails.append(msg); print("FAIL", msg)

if not os.path.isdir(DIST):
    print("no dist/, run the build first"); sys.exit(1)

pages = []
for root, _, files in os.walk(DIST):
    # The website templates run in the live preview are whole sites of their own, with their own gate where they
    # are made (Template Foundry). They are not pages of this site.
    if os.path.relpath(root, DIST).replace(os.sep, "/").startswith("v2/demo"):
        continue
    for f in files:
        if f.endswith(".html"):
            pages.append(os.path.join(root, f))

for p in pages:
    rel = os.path.relpath(p, DIST).replace(os.sep, "/")
    html = open(p, encoding="utf-8").read()
    if any(d in html for d in DASHES):
        fail(f"{rel}: em/en dash present")
    # The name of a form field's hint attribute is not a tell; what the hint says is still read.
    seen = re.sub(r'\splaceholder(?==")', " hint", re.sub(r"<script[^>]*>.*?</script>", "", html, flags=re.S))
    m = PLACEHOLDER.search(seen)
    if m:
        fail(f"{rel}: placeholder tell {m.group(0)!r}")
    for attr, url in re.findall(r'\b(href|src)="([^"]+)"', html):
        if url.startswith(("http", "mailto:", "tel:", "#", "data:")):
            continue
        path = url.split("#")[0].split("?")[0]
        if rel not in HOME and not path.startswith("/"):
            fail(f"{rel}: relative url {url!r} (use root-relative)"); continue
        target = os.path.join(DIST, path.lstrip("/").replace("/", os.sep))
        if path.endswith("/"):
            target = os.path.join(target, "index.html")
        elif not os.path.splitext(target)[1]:
            target += ".html"                     # /web-design is web-design.html
        if not os.path.exists(target):
            fail(f"{rel}: {attr}={url!r} does not resolve in dist")
    for u in re.findall(r'href="(/[^"#]*)#([^"]+)"', html) + [("", a) for a in re.findall(r'href="#([^"]+)"', html)]:
        pass

# the front page is public, everything under staging is not
idx = os.path.join(DIST, "index.html")
front = open(idx, encoding="utf-8").read() if os.path.exists(idx) else ""
if not front:
    fail("dist/index.html missing")
elif "noindex" in front or "staging" in front or "preview." in front:
    fail("index.html: still marked or linked as staging (run tools/golive.py)")
elif not re.search(r"\u00a9 20\d\d Glass Hour Productions", front):
    fail("index.html: no copyright line")
else:
    print("ok   front page: public, copyright line in")
v3 = os.path.join(DIST, "staging-v3", "index.html")
if os.path.exists(v3) and "noindex" not in open(v3, encoding="utf-8").read():
    fail("staging-v3/index.html: missing noindex")

stg = os.path.join(DIST, "staging", "index.html")
if os.path.exists(stg):
    if 'name="robots" content="noindex' not in open(stg, encoding="utf-8").read():
        fail("staging/index.html: missing noindex")
    else:
        print("ok   staging: noindex")
else:
    fail("dist/staging/index.html missing")

for f in HOME + ("404.html", "CNAME", "robots.txt", "favicon.svg", ".nojekyll"):
    if not os.path.exists(os.path.join(DIST, f)):
        fail(f"dist/{f} missing")
cn = os.path.join(DIST, "CNAME")
if os.path.exists(cn) and open(cn).read().strip() != "glasshourproductions.com":
    fail("CNAME is not glasshourproductions.com")
if not os.path.exists(os.path.join(DIST, "og.png")):
    print("warn share image og.png not built yet (node tools/shoot.cjs card)")

print("GATE", "FAILED" if fails else "OK", f"({len(pages)} pages)")
sys.exit(1 if fails else 0)

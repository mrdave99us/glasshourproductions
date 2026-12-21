"""Join pageshots slices back into one tall picture per site and view, and write a small overview sheet.
  python tools/v3_stitch.py   (reads review/v3_caps/<site>/<view>_N.jpg, writes review/v3_caps/_full/<site>-<view>.png and _sheet.jpg)"""
import glob, os, re
from PIL import Image
ROOT = os.path.join(os.path.dirname(__file__), "..", "review", "v3_caps")
OUT = os.path.join(ROOT, "_full"); os.makedirs(OUT, exist_ok=True)
thumbs = []
for site in sorted(d for d in os.listdir(ROOT) if not d.startswith("_")):
    for view in ("desk", "phone"):
        parts = sorted(glob.glob(os.path.join(ROOT, site, f"{view}_*.jpg")), key=lambda p: int(re.search(r"_(\d+)\.jpg$", p).group(1)))
        if not parts: continue
        ims = [Image.open(p).convert("RGB") for p in parts]
        w = ims[0].width; h = sum(i.height for i in ims)
        full = Image.new("RGB", (w, h)); y = 0
        for i in ims: full.paste(i, (0, y)); y += i.height
        full.save(os.path.join(OUT, f"{site}-{view}.png"))
        print(site, view, w, h)
        th = full.resize((150 if view == "desk" else 60, max(1, int(h * (150 if view == "desk" else 60) / w))))
        thumbs.append(th.crop((0, 0, th.width, min(th.height, 1400))))
sheet = Image.new("RGB", (sum(t.width + 10 for t in thumbs), 1400), "white"); x = 0
for t in thumbs: sheet.paste(t, (x, 0)); x += t.width + 10
sheet.save(os.path.join(ROOT, "_sheet.jpg"), quality=85)

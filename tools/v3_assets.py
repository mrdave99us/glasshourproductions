"""Turn the screen-by-screen captures in review/v3_frames into the web pictures V3 uses.
  python tools/v3_assets.py
Drops repeated screens (stops past the end of a page), writes public/v3/sites/<slug>/d-NN.webp and p-NN.webp,
and src/v3/frames.json with how many of each there are."""
import glob, json, os
from PIL import Image, ImageChops, ImageStat
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
SRC = os.path.join(ROOT, "review", "v3_frames"); OUT = os.path.join(ROOT, "public", "v3", "sites")
SITES = ["hollywoodnights", "mmd", "blueraven", "wideawake", "lip", "gogogadjet", "pinball"]
def differs(a, b):
    d = ImageChops.difference(a.resize((160, 100)), b.resize((160, 100)))
    return sum(ImageStat.Stat(d).mean) / 3 > 2.0
counts = {}
for s in SITES:
    os.makedirs(os.path.join(OUT, s), exist_ok=True)
    for old in glob.glob(os.path.join(OUT, s, "*.webp")): os.remove(old)
    counts[s] = {}
    for view, key, width in (("desk", "d", 1280), ("phone", "p", 390)):
        files = sorted(glob.glob(os.path.join(SRC, s, f"{view}_*.jpg")))
        ims = [Image.open(f).convert("RGB") for f in files]
        if s == "blueraven":   # the opening capture caught the logo intro. Paul, Dec 17: show the first picture AFTER
            # the intro ("America's Number One Tribute Agency"), not a later roster slide. _br0 shot 2 is that moment.
            late = sorted(glob.glob(os.path.join(SRC, "_br0", f"{view}_*.jpg")))
            if len(late) > 2: ims[0] = Image.open(late[2]).convert("RGB")
        if s == "pinball": ims = ims[-1:]
        keep = []
        for im in ims:
            if not keep or differs(keep[-1], im): keep.append(im)
        for i, im in enumerate(keep):
            if im.width > width: im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
            im.save(os.path.join(OUT, s, f"{key}-{i:02d}.webp"), quality=74, method=5)
        counts[s][key] = len(keep)
    print(s, counts[s])
os.makedirs(os.path.join(ROOT, "src", "v3"), exist_ok=True)
json.dump(counts, open(os.path.join(ROOT, "src", "v3", "frames.json"), "w"), indent=1)

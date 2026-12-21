"""Frames from film_long.py -> a small silent looping mp4 (H.264 on the graphics card).
  python tools/clip.py <outdir> <start s> <end s> <out.mp4> [width=960] [crop=w:h:x:y of the 1440x900 frame]"""
import re, subprocess, sys, os
out, t0, t1, dest = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
width = int(sys.argv[5]) if len(sys.argv) > 5 else 960
crop = sys.argv[6] if len(sys.argv) > 6 else ""
rows = [(m.group(1), float(m.group(2))) for m in re.finditer(r"^\s*(f_\d+)\s+([\d.]+) s", open(os.path.join(out, "report.txt"), encoding="utf-8").read(), re.M)]
before = [r for r in rows if r[1] < t0]
rows = ([(before[-1][0], t0)] if before else []) + [r for r in rows if t0 <= r[1] <= t1]      # the picture already on screen at the start
assert len(rows) > 2, f"only {len(rows)} frames between {t0} and {t1}"
lst = os.path.join(out, "clip.txt")
with open(lst, "w", encoding="utf-8") as f:
    for (name, t), nxt in zip(rows, rows[1:] + [(None, t1)]):
        f.write(f"file '{name}.jpg'\nduration {max(0.016, nxt[1] - t):.3f}\n")
    f.write(f"file '{rows[-1][0]}.jpg'\n")
vf = (f"crop={crop}," if crop else "") + f"fps=30,scale={width}:-2:flags=lanczos"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-vf", vf, "-an",
                "-c:v", "h264_nvenc", "-preset", "p5", "-cq", "24", "-pix_fmt", "yuv420p", "-movflags", "+faststart", dest], check=True, cwd=out)
print(dest, os.path.getsize(dest) // 1024, "KB", len(rows), "frames", f"{t1 - t0:.1f} s")

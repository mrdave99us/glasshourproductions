"""pagefilm.py with room for a longer film (clips for the showcase section). Same tool, same browser handling:
only the frame cap is raised and every second frame is kept (about 30 a second).
  python tools/film_long.py <outdir> <url> <from> <to> [pagefilm options]
then  python tools/clip.py <outdir> <start s> <end s> <out.mp4> [width]  turns the frames into a looping mp4."""
import sys
src = open("E:/Development/ClientHub/tools/pagefilm.py", encoding="utf-8").read()
assert "MAXF = 240" in src and "everyNthFrame=1" in src
src = src.replace("MAXF = 240", "MAXF = 1200").replace("everyNthFrame=1", "everyNthFrame=2").replace("quality=72", "quality=92")
exec(compile(src, "pagefilm.py", "exec"))

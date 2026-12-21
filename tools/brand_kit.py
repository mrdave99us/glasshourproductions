"""The thin line Glass Hour mark as finished logo files.

Same drawing as the site's top bar (two triangles, tips meeting) and the same lettering (Outfit 400, tracked .34em),
every shape a filled outline so the files scale in any program. Writes SVG and transparent PNG, dark and white, to
brand-kit/final and a preview page to brand-kit/index.html.

  "E:/Tools/design-venv/Scripts/python.exe" tools/brand_kit.py
"""
import io, math, os, sys, zipfile
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'brand-kit')
FINAL = os.path.join(OUT, 'final')
FONT = os.path.join(ROOT, 'node_modules/@fontsource-variable/outfit/files/outfit-latin-wght-normal.woff2')
INK, WHITE = '#0e0f11', '#ffffff'
TRACK = 0.34          # the site's letter-spacing, in em

_font = instancer.instantiateVariableFont(TTFont(FONT), {'wght': 400})
_gs, _cmap, _upm = _font.getGlyphSet(), _font.getBestCmap(), _font['head'].unitsPerEm
CAP = _font['OS/2'].sCapHeight / _upm     # cap height in em


def text(s, size, x, base, track=TRACK):
    """Outlined text. Returns (path data, width). x is the left edge of the first letter's ink, base the baseline."""
    parts, pen_x, first, last_right = [], 0.0, None, 0.0
    k = size / _upm
    for ch in s:
        name = _cmap[ord(ch)]
        adv = _gs[name].width
        bp = BoundsPen(_gs); _gs[name].draw(bp)
        if bp.bounds:
            if first is None:
                first = bp.bounds[0] * k           # left bearing of the first letter, removed below
            last_right = pen_x + bp.bounds[2] * k
            sp = SVGPathPen(_gs, ntos=lambda v: ('%.3f' % v).rstrip('0').rstrip('.'))
            _gs[name].draw(TransformPen(sp, (k, 0, 0, -k, x + pen_x - first, base)))
            parts.append(sp.getCommands())
        pen_x += adv * k + track * size
    return ''.join(parts), last_right - first


def _offset(pts, d):
    """A convex polygon grown (d > 0) or shrunk by d, corners kept sharp."""
    n, lines = len(pts), []
    area = sum(pts[i][0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * pts[i][1] for i in range(n))
    sgn = 1 if area > 0 else -1
    for i in range(n):
        (x1, y1), (x2, y2) = pts[i], pts[(i + 1) % n]
        L = math.hypot(x2 - x1, y2 - y1)
        nx, ny = sgn * (y2 - y1) / L, -sgn * (x2 - x1) / L      # pointing out
        lines.append((x1 + nx * d, y1 + ny * d, x2 - x1, y2 - y1))
    out = []
    for i in range(n):
        ax, ay, adx, ady = lines[i - 1]
        bx, by, bdx, bdy = lines[i]
        t = ((bx - ax) * bdy - (by - ay) * bdx) / (adx * bdy - ady * bdx)
        out.append((ax + adx * t, ay + ady * t))
    return out


def mark(x, y, h, stroke):
    """The hourglass, h tall, its line `stroke` thick, top left at x,y. Returns (path, width).
    At the site's own proportions (h 18, stroke 1) this is the top bar path M1 1h12L7 8.4z M7 9.6 13 17H1z."""
    w = h * 14 / 18
    s2 = stroke / 2
    tip = stroke * 0.6                       # how far each apex stops short of the middle; the sharp points then meet
    top = [(s2 * 2, s2 * 2), (w - s2 * 2, s2 * 2), (w / 2, h / 2 - tip)]
    bot = [(w / 2, h / 2 + tip), (w - s2 * 2, h - s2 * 2), (s2 * 2, h - s2 * 2)]
    d = ''
    for tri in (top, bot):
        for ring in (_offset(tri, s2), list(reversed(_offset(tri, -s2)))):
            d += 'M' + ' L'.join('%.3f %.3f' % (x + px, y + py) for px, py in ring) + 'Z'
    return d, w


def horizontal(words, sub=None):
    """Mark, then the name on one line: the top bar's own arrangement (mark 18, type 16.15, gap 12.9 in mark units)."""
    size, gap, h = 15 * 14 / 13, 12 * 14 / 13, 18.0
    m, mw = mark(0, 0, h, 1.0)
    base = h / 2 + CAP * size / 2
    t, tw = text(words, size, mw + gap, base)
    return m + t, mw + gap + tw, h


def stacked():
    """Mark above, GLASS HOUR, then PRODUCTIONS small and spread to the same width."""
    size = 16.0
    t1, w1 = text('GLASS HOUR', size, 0, 0)
    sub = size * 0.42
    _, natural = text('PRODUCTIONS', sub, 0, 0, track=0)
    track = (w1 - natural) / 10 / sub                     # ten gaps spread the word to the width of the name
    mh = w1 * 0.50
    stroke = 1.0
    _, mw = mark(0, 0, mh, stroke)
    m, _ = mark((w1 - mw) / 2, 0, mh, stroke)
    b1 = mh + size * 0.95 + CAP * size
    t1, _ = text('GLASS HOUR', size, 0, b1)
    b2 = b1 + sub * 1.25 + CAP * sub
    t2, _ = text('PRODUCTIONS', sub, 0, b2, track=track)
    return m + t1 + t2, w1, b2


def svg(d, w, h, colour, pad):
    return ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="%.3f %.3f %.3f %.3f">'
            '<path fill="%s" fill-rule="nonzero" d="%s"/></svg>\n' % (-pad, -pad, w + 2 * pad, h + 2 * pad, colour, d))


def png(svg_text, path, long_side):
    import pymupdf
    doc = pymupdf.open(stream=svg_text.encode('utf-8'), filetype='svg')
    page = doc[0]
    z = long_side / max(page.rect.width, page.rect.height)
    page.get_pixmap(matrix=pymupdf.Matrix(z, z), alpha=True).save(path)
    doc.close()


def main():
    os.makedirs(FINAL, exist_ok=True)
    m, mw = mark(0, 0, 18.0, 1.0)
    pieces = {
        'glass-hour-mark': (m, mw, 18.0, 1.5, 3000),
        'glass-hour-logo': horizontal('GLASS HOUR') + (3.0, 5000),
        'glass-hour-productions-logo': horizontal('GLASS HOUR PRODUCTIONS') + (3.0, 6000),
        'glass-hour-productions-stacked': stacked() + (5.0, 4000),
    }
    made = []
    for name, (d, w, h, pad, px) in pieces.items():
        for tone, colour in (('dark', INK), ('white', WHITE)):
            s = svg(d, w, h, colour, pad)
            base = os.path.join(FINAL, '%s-%s' % (name, tone))
            io.open(base + '.svg', 'w', encoding='utf-8', newline='\n').write(s)
            png(s, base + '.png', px)
            made += [base + '.svg', base + '.png']
    zpath = os.path.join(FINAL, 'glass-hour-logos.zip')
    with zipfile.ZipFile(zpath, 'w', zipfile.ZIP_DEFLATED) as z:
        for f in made:
            z.write(f, os.path.basename(f))
    print('made %d files and %s' % (len(made), os.path.basename(zpath)))


if __name__ == '__main__':
    main()

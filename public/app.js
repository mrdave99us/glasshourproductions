import { clamp, span, SCREENS, storyAt, openingAt, DRIFT, TURN, WORDS, wordAt, lineAt, OPEN, ART, LEAF, STACK, stacked, heroOut, settle, letterAt, PACE, HURRY, STOPS, LAST, follow, swipeAt, stepTo } from './story.js?v=28'
import { IDEAS, DOORS } from './sketches.js?v=23'
import { FORMULAS, COLUMNS, DIAGRAMS, formula } from './formulas.js?v=23'
import { space, ROW } from './space.js?v=28'

const $ = q => document.querySelector(q), cv = $('#c'), ctx = cv.getContext('2d'), sky = $('#space'), story = $('#story'), h1 = $('h1'), stage = story.querySelector('.stage')
const still = matchMedia('(prefers-reduced-motion: reduce)').matches
story.style.height = `calc(${SCREENS}*var(--sv) + var(--sv) + var(--slack))`
const img = (src, left = 3) => { const i = new Image; i.src = 'a/' + src; return i.decode().then(() => i, () => left ? new Promise(go => setTimeout(go, 1200)).then(() => img(src, left - 1)) : null) }      // a picture that fails to arrive is asked for again, then left out; a broken one would stop the drawing
const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x) }

const [meta, bin] = await Promise.all([fetch('a/meta.json?v=23').then(r => r.json()), fetch('a/strokes.bin?v=23').then(r => r.arrayBuffer())])
const { N, K, targets, ratio, font } = meta, ST = N * K * 2, C = K + 1
const raw = {}, col = {}
targets.forEach((k, i) => { raw[k] = new Int16Array(bin, i * ST * 2, ST); col[k] = new Uint8Array(bin, targets.length * ST * 2 + i * N * 3, N * 3) })
const pic = {}
const pics0 = Object.entries({ mark: 'mark.svg', stacked: 'stacked.svg', line: 'line.svg', emblem: 'emblem.webp', doors: 'doors.jpg', w1: 'w1.jpg', w2: 'w2.jpg', w3: 'w3.jpg' }).map(([k, f]) => img(f).then(i => { pic[k] = i; if (i && k === 'doors') split(i) }))
const gl = space(sky, K)

// ---- a drawing or a formula, cut into short pencil strokes and centred on its own middle, about 100 units tall for a drawing
const tmp = document.createElementNS('http://www.w3.org/2000/svg', 'path')
function resample(pts, per, out) {
  const d = [0]; for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]))
  const L = d.at(-1); if (!L) return; const n = Math.max(1, Math.round(L / per)); let i = 1
  for (let j = 0; j < n; j++) { const p = []; for (let k = 0; k < K; k++) { const q = (j + k / (K - 1)) / n * L; while (i > 1 && d[i - 1] > q) i--; while (i < d.length - 1 && d[i] < q) i++; const f = clamp((q - d[i - 1]) / (d[i] - d[i - 1] || 1)); p.push(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * f, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * f) } out.push(p) }
}
function finish(out, wob) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of out) for (let k = 0; k < K; k++) { x0 = Math.min(x0, p[k * 2]); x1 = Math.max(x1, p[k * 2]); y0 = Math.min(y0, p[k * 2 + 1]); y1 = Math.max(y1, p[k * 2 + 1]) }
  const w = x1 - x0, h = y1 - y0
  out.forEach((p, i) => { const a = rnd(i) * 6.28; for (let k = 0; k < K; k++) { const m = Math.sin(k * .8 + a) * wob; p[k * 2] += m - (x0 + x1) / 2; p[k * 2 + 1] += m * .8 - (y0 + y1) / 2 } })
  return { s: out, w, h }
}
function drawing(def) {
  const out = []
  for (const d of def.p) for (const one of d.split(/(?=M)/)) { tmp.setAttribute('d', one); const L = tmp.getTotalLength(); if (L < 1) continue; const n = Math.max(2, Math.ceil(L / 4)), q = []; for (let i = 0; i <= n; i++) { const c = tmp.getPointAtLength(L * i / n); q.push([c.x, c.y]) } resample(q, 80, out) }
  for (const [text, x, y, h] of def.t) { const f = formula(text, font); for (const s of f.st) resample(s.map(([a, b]) => [x + a * h / 21, y + (b - 21) * h / 21]), 80, out) }
  return finish(out, .7)
}
const written = str => { const out = []; for (const s of formula(str, font).st) resample(s, 60, out); return finish(out, .28) }
const column = str => { const out = []; [...str].forEach((ch, i) => { for (const s of font[ch][1]) resample(s.map(([a, b]) => [a, b + i * 30]), 60, out) }); return finish(out, .2) }
const F = FORMULAS.map(f => ({ ...written(f), text: 1 })), G0 = Object.values(DIAGRAMS).map(drawing), COL = COLUMNS.map(c => ({ ...column(c), col: 1 }))
const sk = (o, ks) => ks.split(' ').map(k => drawing(o[k]))
const MMD = sk(DOORS, 'trio ajar key hole keyM scroll holes stairs ship page3 what three3 bub'), WA = sk(IDEAS, 'eyeA tv slant glass eye bolt crown page boxW music swatch aa awake sum')

const upright = matchMedia(STACK), halves = [...document.querySelectorAll('.half')]
const nameBox = $('.name h2'), big = nameBox.querySelector('.big'), letters = [...nameBox.querySelectorAll('i')]
let deep = 0      // H is the window with the phone's toolbar showing: everything is laid out in it. deep is the window without it: the picture runs down to there
let head, snug, L, W, H, D, tall, px, M, fit = {}, cl, cr
// hangs the drawings in space, then writes everything the graphics card needs
function build() {
  const small = W < 820 || W < H, carry = N * 2, amb = small ? 1500 : Math.round(5200 * clamp(W / H / 1.6, 1, 1.6)), streaks = small ? 90 : 260, total = carry + amb + streaks, rows = Math.ceil(total / ROW)
  const A = new Float32Array(rows * ROW * C * 4), Gs = []; let at = 0, seed = 1; const R = () => rnd(seed++ * 1.31), unit = Math.min(H * clamp(W / H / 1.75, 1, 1.18), W * 1.15)
  const put = (p, g, c, z) => { const o = at++ * C * 4; for (let k = 0; k < K; k++) { A[o + k * 4] = p[k * 3]; A[o + k * 4 + 1] = p[k * 3 + 1]; A[o + k * 4 + 2] = p[k * 3 + 2]; A[o + k * 4 + 3] = g } A.set(c, o + K * 4) }
  const chalk = [.9, .95, .97], teal = [.42, .86, .88], amber = [1, .74, .32]
  const hang = (it, size, c, a, left) => { const z = size / Math.max(it.w * (it.text ? .5 : 1), it.h * (it.col ? .4 : 1)), g = Gs.length; for (const s of it.s) { if (at >= left) return z; const p = []; for (let k = 0; k < K; k++) p.push(s[k * 2] * z, s[k * 2 + 1] * z, 0); put(p, g, [...c, a], 0) } return z }
  // ideas that will become the two pictures: their own side of the screen, close enough to read
  const taken = []
  for (const [list, sgn, end] of [[MMD, -1, N], [WA, 1, carry]]) {
    const pool = []; for (let i = 0; i < 40; i++) pool.push(list[i % list.length], F[(i * 5 + (sgn > 0 ? 0 : 3)) % F.length], i % 2 ? G0[(i * 2 + (sgn > 0 ? 1 : 0)) % G0.length] : F[(i * 7 + 2) % F.length])
    for (const it of pool) {
      if (at >= end) break
      const z = (-2.05 + 2.4 * ((taken.length * .618 + .37) % 1)) * D, pr = D / (D - z); let best, bd = -1
      for (let j = 0; j < 26; j++) {
        const q = R(), r2 = R(), sx = tall ? (q - .5) * W * 1.02 : sgn * (.06 + .5 * q) * W, sy = tall ? sgn * (.1 + .42 * r2) * H : (r2 - .5) * H * 1.04
        const e = Math.hypot(sx / (tall ? W * .62 : W * .3), sy / (H * (tall ? .17 : .24))); if (e < 1.05) continue
        let d = 1e9; for (const o of taken) d = Math.min(d, Math.hypot((o[0] - sx) / 1.7, o[1] - sy) + Math.abs(o[2] - pr) * unit * .12); if (d > bd) { bd = d; best = [sx, sy, pr] }
      }
      best ||= [sgn * W * .4, H * .4, pr]; taken.push(best); const text = it.text
      hang(it, unit * (text ? .125 + .06 * R() : .2 + .08 * R()), R() < .07 ? amber : chalk, 1, end)
      const x = best[0] / pr, y = best[1] / pr; Gs.push([x, y, z, 1, (R() - .5) * .7, -Math.sign(x) * (.15 + .6 * R()), (R() - .5) * .3, 0])
    }
    while (at < end) { const s = Math.floor(R() * (at - (end - N))) + end - N, o = s * C * 4, n = at++ * C * 4; for (let k = 0; k < C * 4; k++) A[n + k] = A[o + k] + (k < K * 4 && k % 4 < 2 ? Math.sin(at + (k % 4)) * 1.4 : 0); A[n + K * 4 + 3] *= .45 }
  }
  // the deep field: formulas on the walls, floor and roof of a long hall, and some adrift inside it
  const all = [...F, ...F, ...G0, ...COL, ...MMD.slice(1, 9), ...WA.slice(0, 8)], X = W * .72, Y = H * .7
  while (at < carry + amb) {
    const it = all[Math.floor(R() * all.length)], wall = it.col ? 9 : Math.floor(R() * 7), z = (-5.2 + 5.9 * R()) * D, s = unit * (it.text ? .1 + .12 * R() : .17 + .13 * R()) * (it.col ? .55 : 1); let g
    if (wall === 0 || wall === 1) g = [(wall ? 1 : -1) * X * (.95 + .3 * R()), (R() - .5) * Y * 2, z, 1, 0, (wall ? -1 : 1) * (1.0 + .25 * R()), (R() - .5) * .1, 1]
    else if (wall === 2 || wall === 3) g = [(R() - .5) * X * 2.1, (wall === 2 ? 1 : -1) * Y * (.92 + .25 * R()), z, 1, (wall === 2 ? 1 : -1) * (.98 + .22 * R()), 0, (R() - .5) * .3, 1]
    else { const a = R() * 6.283, r = .62 + .8 * R(); g = [Math.cos(a) * r * X, Math.sin(a) * r * Y, z, 1, (R() - .5) * .8, (R() - .5) * 1.1, it.col ? 0 : (R() - .5) * .5, 1] }
    const c = R() < .07 ? amber : R() < .45 ? teal : chalk; hang(it, s, c, it.col ? .5 : .85, carry + amb); Gs.push(g)
  }
  // long ruled lines running to the vanishing point
  while (at < total) { const a = R(), L = (.25 + 1.1 * R()) * D, e = Math.floor(R() * 4), x = e < 2 ? (e ? 1 : -1) * X * 1.12 : (R() - .5) * X * 2.2, y = e < 2 ? (R() - .5) * Y * 2.1 : (e === 2 ? 1 : -1) * Y * 1.05, p = []; for (let k = 0; k < K; k++) p.push(0, 0, -L * k / (K - 1)); put(p, Gs.length, [...(a < .1 ? amber : [.25, .75, .8]), .34], 0); Gs.push([x, y, (-5.2 + 5.9 * R()) * D, 1.5, 0, 0, 0, 1]) }
  // where each stroke ends up: left half the doors, right half the logos
  const rank = {}; for (const n of ['mark', 'stacked', 'line']) rank[n] = Array.from({ length: N }, (_, i) => i).sort((a, b) => raw[n][(a * K + 6) * 2] - raw[n][(b * K + 6) * 2]); rank.doors = Array.from({ length: N }, (_, i) => i).sort((a, b) => raw.doors[(a * K + 6) * 2] - raw.doors[(b * K + 6) * 2])
  const layer = (parts) => { const o = new Float32Array(Math.ceil(carry / ROW) * ROW * C * 4); let i = 0; for (const [name, f, n, al] of parts) for (let j = 0; j < n; j++, i++) { const m = rank[name][n === N ? j : Math.floor(j * N / n)], b = i * C * 4, q = raw[name]; for (let k = 0; k < K; k++) { o[b + k * 4] = f.x + q[(m * K + k) * 2] / 8192 * f.w - W / 2; o[b + k * 4 + 1] = f.y + q[(m * K + k) * 2 + 1] / 8192 * f.w - H / 2 } o.set([col[name][m * 3] / 255, col[name][m * 3 + 1] / 255, col[name][m * 3 + 2] / 255, al], b + K * 4) } return o }
  const d = ['doors', fit.doors, N, .95], third = Math.floor(N / 3)
  gl?.load({ N: total, carry, A, G: new Float32Array(Gs.flat()), S: [layer([d, ['mark', fit.mark, N, tall ? .36 : .62]]), layer([d, ['stacked', fit.stacked, N, tall ? .36 : .62]]), layer([d, ['line', fit.line, N, tall ? .36 : .62]]), layer([d, ['mark', fit.mark2, third, .8], ['stacked', fit.stacked2, third, .8], ['line', fit.line2, N - 2 * third, .8]])] })
}
function size() {
  const r = stage.getBoundingClientRect(), h = (story.getBoundingClientRect().height - r.height) / SCREENS; if (r.width === W && Math.abs(h - H) < 2 && Math.abs(r.height - deep) < 2 && tall === upright.matches) return
  W = r.width; H = h; deep = r.height; tall = upright.matches; D = Math.max(H, W * .62) * 1.05; px = Math.min(devicePixelRatio || 1, 2, Math.sqrt(5.2e6 / (W * H)))
  for (const e of [cv, sky]) { e.width = Math.round(W * px); e.height = Math.round((e === cv ? deep : H) * px) } ctx.setTransform(cv.width / W, 0, 0, cv.height / deep, 0, 0)
  const at = (k, cx, cy, w, n = k) => { fit[n] = { x: cx - w / 2, y: cy - w * ratio[k] / 2, w, h: w * ratio[k], cx, cy } }
  // the name: as big as the width and the height allow, measured from its own letters
  { const pad = parseFloat(getComputedStyle($('.world')).left), wide = Math.min(W - pad * 2, tall ? H * .85 : H * 1.7), sum = q => [...nameBox.querySelectorAll(q)].reduce((a, e) => a + e.getBoundingClientRect().width, 0); for (const e of letters) e.style.transform = 'none'
    nameBox.style.setProperty('--fs', '100px'); nameBox.style.setProperty('--lo', '100px'); const [g, h] = [sum('.big .r:first-child i'), sum('.big .r:last-child i')], one = tall ? Math.max(g, h) * 1.05 : (g + h) * 1.05 + 34
    nameBox.style.setProperty('--nw', wide + 'px'); nameBox.style.setProperty('--fs', wide / one * 100 + 'px'); nameBox.style.setProperty('--lo', wide / (sum('.low i') * (tall ? 1.32 : 2.25)) * 100 + 'px') }
  // measured from the page itself: the headline, and how far down the menu bar reaches
  h1.style.transform = 'none'; const rg = document.createRange(); rg.selectNodeContents(h1); const tr = rg.getBoundingClientRect(), bar = $('.top').getBoundingClientRect().height
  head = { w: tr.width, h: h1.offsetHeight, z: tall ? .62 : .58 }; snug = tall || W < 1100; const hh = head.h * head.z
  if (tall) {
    const p = L = stacked(W, H, bar, hh, halves[0].offsetHeight, halves[1].offsetHeight), u = p.u, mid = p.logos + .19 * u; head.y = bar + 4 + hh / 2
    at('doors', W / 2, p.doors + p.w * (ratio.doors / 2 - .022), p.w); at('mark', W / 2, mid, u * .52); at('stacked', W / 2, mid, u * .46); at('line', W / 2, mid, u * .84)
    at('mark', W / 2 - u * .21, p.logos + .1 * u, u * .34, 'mark2'); at('stacked', W / 2 + u * .22, p.logos + .1 * u, u * .27, 'stacked2'); at('line', W / 2, p.logos + .315 * u, u * .66, 'line2')
    halves[0].style.top = p.left + 'px'; halves[1].style.top = p.right + 'px'
  } else {
    L = { dropL: 0, dropR: 0 }; for (const e of halves) e.style.top = ''; head.y = Math.max(H * .175, bar + hh / 2)
    const u = Math.min(W, H * 1.75); at('doors', W * .255, H * .535, Math.min(W * .66, H * 1.16, (H * .535 - head.y - hh / 2) / .2544)); at('mark', W * .75, H * .5, u * .31); at('stacked', W * .75, H * .5, u * .27); at('line', W * .75, H * .5, u * .38)
    at('mark', W * .75 - u * .115, H * .37, u * .19, 'mark2'); at('stacked', W * .75 + u * .115, H * .375, u * .15, 'stacked2'); at('line', W * .75, H * .62, u * .34, 'line2')
  }
  M = fit.doors; cl = [M.cx - W / 2, M.cy - H / 2, tall ? W * .6 : W * .23, tall ? H * .22 : H * .44]; cr = [fit.mark.cx - W / 2, fit.mark.cy - H / 2, tall ? W * .55 : W * .21, tall ? H * .2 : H * .44]; build()
}

// the painting in three upright parts, so each door can light up by itself
let part = []
function split(im) {
  const cut = [[-1, -.5, .345, .43], [.345, .43, .605, .69], [.605, .69, 2, 3]]
  part = cut.map(([a, b, c, d]) => {
    const e = document.createElement('canvas'); e.width = ART[0]; e.height = ART[1]; const g = e.getContext('2d'); g.drawImage(im, 0, 0)
    const m = g.createLinearGradient(0, 0, ART[0], 0), st = (x, o) => x > 0 && x < 1 && m.addColorStop(x, `rgba(0,0,0,${o})`)
    m.addColorStop(0, `rgba(0,0,0,${a < 0 ? 1 : 0})`); st(a, 0); st(b, 1); st(c, 1); st(d, 0); m.addColorStop(1, `rgba(0,0,0,${d > 1 ? 1 : 0})`)
    g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, ...ART)
    // dark parts let the space behind show through, except in the middle where the doors stand
    const D0 = g.getImageData(0, 0, ...ART), q = D0.data, sm = (x, a, b) => span(x, a, b)
    for (let y = 0, j = 0; y < ART[1]; y++) { const Y = y / ART[1], my = sm(Y, .06, .3) * (1 - sm(Y, .74, .92)); for (let x = 0; x < ART[0]; x++, j += 4) { const X = x / ART[0], edge = sm(X, 0, .1) * (1 - sm(X, .9, 1)) * sm(Y, 0, .05) * (1 - sm(Y, .84, 1)), l = Math.min(1, Math.max(q[j], q[j + 1], q[j + 2]) / 150), k = Math.max(l, my * sm(X, .12, .24) * (1 - sm(X, .78, .9))); if (k > .004) { const n = 1 / Math.max(k, .12); if (k === l) { q[j] = Math.min(255, q[j] * n); q[j + 1] = Math.min(255, q[j + 1] * n); q[j + 2] = Math.min(255, q[j + 2] * n) } } q[j + 3] *= k * edge } }
    g.putImageData(D0, 0, 0); return e
  })
}


// ---- the finished things
function solid(k, a, n = k) { const i = pic[k]; if (!i || a < .004) return; const f = fit[n]; ctx.globalAlpha = a; ctx.drawImage(i, f.x, f.y, f.w, f.h); ctx.globalAlpha = 1 }
function cover(i, x, y, w, h, grow = 1) { const z = Math.max(w / i.width, h / i.height) * grow, a = w / z, b = h / z; ctx.drawImage(i, (i.width - a) / 2, (i.height - b) / 2, a, b, x, y, w, h) }
const GLOW = ['255,170,50', '214,90,235', '90,235,110']
function doors(s) {
  if (s < 1.2 || part.length < 3) return
  const m = LEAF[1], z0 = M.w / ART[0], fx = M.x + (m[0] + m[2]) / 2 * z0, fy = M.y + (m[1] + m[3]) / 2 * z0
  const e = span(s, 5.08, 5.9), top = Math.max(W / ((m[2] - m[0]) * z0), (2 * deep - H) / ((m[3] - m[1]) * z0)) * 1.12, z = Math.exp(Math.log(top) * e)
  const px = fx + (W / 2 - fx) * e, py = fy + (H / 2 - fy) * e, X = u => px + (M.x + u * z0 - fx) * z, Y = v => py + (M.y + v * z0 - fy) * z
  if (e < .999) {
    ctx.globalCompositeOperation = 'lighter'
    part.forEach((p, i) => { const a = span(s, 1.25 + i * .14, 1.62 + i * .14); if (a > .003) { ctx.globalAlpha = a; ctx.drawImage(p, X(0), Y(0), ART[0] * z0 * z, ART[1] * z0 * z) } })
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'
  }
  LEAF.forEach(([x0, y0, x1, y1, right], i) => {
    const o = span(s, ...OPEN[i]); if (o <= 0) return
    const x = X(x0), y = Y(y0), w = X(x1) - x, h = Y(y1) - y, l = Math.max(0, x), t = Math.max(0, y), r = Math.min(W, x + w), b = Math.min(deep, y + h)
    if (r <= l || b <= t) return
    const world = pic['w' + (i + 1)]
    if (world) { ctx.save(); ctx.beginPath(); ctx.rect(l, t, r - l, b - t); ctx.clip(); if (i === 1) cover(world, l, t, r - l, b - t, 1.12 - .12 * e + .07 * span(s, 6, 7)); else cover(world, x, y, w, h); ctx.restore() }
    if (e < .6) {                                      // the door itself, swinging in, drawn in thin upright slices
      const phi = o * 1.36, n = 40, c = Math.cos(phi), q = Math.sin(phi), at = u => u * c / (1 + u * q * .34), ht = u => 1 / (1 + u * q * .34)
      for (let k = 0; k < n; k++) {
        const u = k / n, v = (k + 1) / n, a = at(u) * w, d = (at(v) - at(u)) * w, hh = h * ht(u), yy = y + (h - hh) * .52, sw = (x1 - x0) / n
        const dx = right ? x + w - a - d : x + a, sx = right ? x1 - (k + 1) * sw : x0 + k * sw
        ctx.drawImage(pic.doors, sx, y0, sw, y1 - y0, dx, yy, d + .7, hh); ctx.fillStyle = `rgba(4,2,8,${.55 * o})`; ctx.fillRect(dx, yy, d + .7, hh)
      }
      const g = ctx.createRadialGradient(x + w / 2, y + h, 0, x + w / 2, y + h, w * 2.1); g.addColorStop(0, `rgba(${GLOW[i]},${.42 * o * (1 - e)})`); g.addColorStop(1, `rgba(${GLOW[i]},0)`)
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(x - w * 2, y + h - w * 2.2, w * 5, w * 4.4); ctx.globalCompositeOperation = 'source-over'
    }
  })
  const d = span(s, 5.75, 6); if (d) { const g = ctx.createLinearGradient(0, H * .4, 0, deep); g.addColorStop(0, 'rgba(7,8,10,0)'); g.addColorStop(1, `rgba(7,8,10,${.8 * d})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, deep) }
}

const says = [...document.querySelectorAll('.say')], lines = [...document.querySelectorAll('.half')].map(h => [...h.querySelectorAll('p')])
let fly = [0, 0], sway = 0
function draw(s, t, dt) {
  const f = clamp(s), a = s < 2 ? 0 : Math.min(3, Math.floor(s) - 2), b = s < 2 ? 0 : Math.min(3, a + 1), g = s < 2 ? (s < 1 ? f : 1) : clamp(s - 2 - a)
  const done = (n, first) => span(s, n - (first ? .3 : .14), n) * (1 - span(s, n + .02, n + .2)), d2 = done(2, 1), d3 = done(3), d4 = done(4), d5 = span(s, 4.86, 5) * (1 - span(s, 5.04, 5.3))
  fly[0] += dt * D * .05 * (1 - span(s, 0, .12)); fly[1] += dt * D * (.05 + .22 * Math.sin(Math.PI * f) * (s < 1 ? 1 : 0))
  // the headline sits in the calm middle of the space, then rises above the two pictures
  const up = span(s, .2, .85), y1 = head.y, z = 1 - (1 - head.z) * up, k = settle(s), dl = L.dropL * k, dr = L.dropR * k; h1.style.transform = `translateY(${((y1 - H / 2) * up).toFixed(1)}px) scale(${z.toFixed(4)})`
  gl?.draw({ W, H, D, px, t, a, b, f: s < 1 ? f : s < 2 ? 1 : g, move: s < 1 ? 0 : 1, fly, cl: [cl[0], cl[1] + dl, cl[2], cl[3]], cr: [cr[0], cr[1] + dr, cr[2], cr[3]], drop: [dl, dr], box: snug ? 1 : 0, cam: [mouse.px * W * .16 + Math.sin(t * .11) * W * .02, mouse.py * H * .14 + Math.cos(t * .13) * H * .02], W1: Math.max(.95, Math.min(W * 1.15, H * 1.7) / 1150),
    eye: snug ? [0, (y1 - H / 2) * up, (head.w / 2 + 26) / .8 * z, (head.h / 2 + 22) / .8 * z] : [0, (y1 - H / 2) * up, W * .36 * (1 - .1 * up), H * .25 * (1 - .4 * up)], calm: span(s, .55, 1), hush: 1 - span(s, 1.1, 1.5), amb: (1 - .3 * span(s, .1, .9) - .1 * span(s, 1.2, 1.9)) * (1 - span(s, 5.2, 5.7)),
    ink: [1 - span(s, 1.3, 1.95), (1 - Math.max(d2, d3, d4, d5) * .96) * (1 - span(s, 5.02, 5.15))] })
  ctx.clearRect(0, 0, W, deep); solid('mark', d2); solid('stacked', d3); solid('line', d4); solid('mark', d5, 'mark2'); solid('stacked', d5, 'stacked2'); solid('line', d5, 'line2'); ctx.save(); ctx.translate(0, dl); doors(s); ctx.restore()
  for (const el of says) { const o = wordAt(el.dataset.w, s) * (tall && el.dataset.w === 'hero' ? heroOut(s) : 1); el.style.opacity = o.toFixed(3); el.style.visibility = o < .01 ? 'hidden' : 'visible' }
  if (s > 6.3) letters.forEach((e, i) => { const o = letterAt(s, i, letters.length); e.style.opacity = o.toFixed(3); e.style.transform = `translateY(${((1 - o) * .3).toFixed(3)}em)` })
  const n = lineAt(s); for (const l of lines) l.forEach((p, i) => p.classList.toggle('on', i === n))
}

// the very bottom: the same field of formulas, moved down there once the opening is out of sight, with a clearing around the last words
const endsky = $('#endsky'), last_ = $('.last'); let low = false
new IntersectionObserver(([e]) => { low = e.isIntersecting }).observe(endsky)
const host = to => { if (sky.parentNode !== to) to.prepend(sky) }
function drawEnd(t, dt) {
  host(endsky); const a = endsky.getBoundingClientRect(), p = last_.firstElementChild.getBoundingClientRect(), q = last_.lastElementChild.getBoundingClientRect(), h = q.bottom - p.top; fly[0] += dt * D * .05; fly[1] += dt * D * .05
  gl?.draw({ W, H, D, px, t, a: 0, b: 0, f: 0, move: 0, fly, cl, cr, cam: [mouse.px * W * .16 + Math.sin(t * .11) * W * .02, mouse.py * H * .14 + Math.cos(t * .13) * H * .02], W1: Math.max(.95, Math.min(W * 1.15, H * 1.7) / 1150),
    eye: [p.left + p.width / 2 - a.left - W / 2, p.top + h / 2 - a.top - H / 2, p.width * (tall ? .6 : .64), h * .74], calm: 0, hush: 1, amb: 1, ink: [1, 1] })
}

const mouse = { px: 0, py: 0, tx: 0, ty: 0 }
let open = still ? DRIFT + TURN : 0, at = 1, last = performance.now(), forced = null, s = 0, wasPast = false
await document.fonts?.ready; size(); addEventListener('resize', size)
addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mouse.tx = e.clientX / W - .5; mouse.ty = e.clientY / H - .5 })
addEventListener('gh-top', () => { if (!still) { open = 0; at = 1 } })      // the logo and Back to top start the opening over
// Touch: one swipe, one step. The page may glide on as far as it likes; the stage stays in front, and once the glide is over the page is
// set down where the step it reached belongs (nothing moves on the screen: the stage is pinned). From the last step a swipe leaves for the
// next section, and a swipe back up from there arrives at the last step. Links, keys and wheels go where they are told.
let touch = false, swiping = false, outside = false, finger = false, held = false, step = 1, from = 0, anchor = 0, moved = 0
const over = () => scrollY > story.offsetHeight - deep + 1, hold = on => { if (held !== on) { stage.classList.toggle('held', held = on); document.documentElement.classList.toggle('telling', on) } }
function commit() {
  if (!swiping) return
  swiping = false; const was = step, by = scrollY - from; if (!outside) step = stepTo(was, by)
  const go = STOPS[step - 1] * H; if (outside ? scrollY < go : !(was === LAST && step === LAST)) scrollTo({ top: go, behavior: 'instant' })
  hold(false); anchor = scrollY
}
addEventListener('touchstart', e => {
  finger = true; if (e.touches.length > 1) return
  commit(); outside = over()
  if (outside) { step = LAST; at = LAST } else if (!touch) step = Math.round(storyAt(scrollY / H))
  touch = swiping = true; from = scrollY; moved = performance.now()
}, { passive: true })
for (const k of ['touchend', 'touchcancel']) addEventListener(k, e => { finger = e.touches.length > 0; moved = performance.now() }, { passive: true })
addEventListener('scroll', () => { moved = performance.now(); if (touch && !swiping && Math.abs(scrollY - anchor) > H * .5) touch = false }, { passive: true })      // moved by something else, such as the browser's own back to top button
for (const k of ['wheel', 'keydown', 'click']) addEventListener(k, e => { if (k !== 'click' || e.target.closest('a')) { touch = swiping = false; hold(false) } }, { passive: true, capture: true })
addEventListener('resize', () => { if (touch && !swiping && !over()) { scrollTo({ top: STOPS[step - 1] * H, behavior: 'instant' }); anchor = scrollY } })
function tick(now) {
  requestAnimationFrame(tick)
  const dt = clamp((now - last) / 1000, 0, .05); last = now
  const v = scrollY / H, to = !touch ? storyAt(v) : swiping && !outside ? swipeAt(step, (scrollY - from) / H) : step, early = openingAt(open) < 1
  if (swiping && !finger && now - moved > 110) commit()
  if (swiping && !outside && step < LAST && scrollY > story.offsetHeight - deep - H * .6) hold(true)
  const past = !held && scrollY > story.offsetHeight - 90
  if (past !== wasPast) document.body.classList.toggle('past', wasPast = past)
  if (!held && scrollY > story.offsetHeight + 10) {
    if (low) { mouse.px += (mouse.tx - mouse.px) * .04; mouse.py += (mouse.ty - mouse.py) * .04; drawEnd(still ? 0 : now / 1000, still ? 0 : dt) }
    return
  }
  host(stage)
  if (early) open += dt * (v > .05 ? touch ? 6 : 4 : 1)
  if (still) at = to; else if (!(touch && early)) at = follow(at, to, dt, !touch ? 1e9 : Math.abs(to - at) > 1.2 ? HURRY : PACE)
  if (Math.abs(at - to) < .0006) at = to
  mouse.px += (mouse.tx - mouse.px) * .04; mouse.py += (mouse.ty - mouse.py) * .04
  s = forced ?? (openingAt(open) < 1 ? openingAt(open) : at)
  draw(s, still ? 0 : now / 1000, still ? 0 : dt)
}
requestAnimationFrame(tick)
window.gh = { get s() { return s }, get where() { return sky.parentNode.id || 'top' }, force(x) { forced = x }, words: WORDS, ready: false }
Promise.all(pics0).then(() => window.gh.ready = true)

// ---- who we have worked with: the picture beside the name
const pane = $('#pane'), pics = {}
for (const a of document.querySelectorAll('[data-p]')) {
  a.target = '_blank'; a.rel = 'noopener'
  const src = `a/c-${a.dataset.p}.webp`, big = new Image, small = new Image
  big.src = small.src = src; big.alt = small.alt = ''; big.loading = small.loading = 'lazy'; small.className = 'thumb'; a.prepend(small); pane.append(big); pics[a.dataset.p] = big
  const show = () => { let z = 0; for (const p of Object.values(pics)) { z = Math.max(z, +p.style.zIndex || 0) } for (const p of Object.values(pics)) if (p !== big && p.classList.contains('on')) { setTimeout(() => { if (cur !== p) p.classList.remove('on') }, 600) } cur = big; big.classList.remove('on'); big.style.zIndex = z + 1; void big.offsetWidth; big.classList.add('on') }
  a.addEventListener('pointerenter', show); a.addEventListener('focus', show)
}
let cur = pics.mmd; cur?.classList.add('on')      // the section is off the page for now (dream/_later/worked.html)

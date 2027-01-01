// The consulting columns: the pointer carries the same lamp as the headline. What it is near glows, its column wakes, the rest eases back.
// d is how far a line is from the pointer in line heights, mine says it is in the column under the pointer.
export const reach = (d, mine) => Math.max(mine ? .5 : 0, Math.exp(-d * d / (mine ? 2.2 : 5)) * (mine ? 1 : .45))
export const shade = (rest, v, room) => { const k = 1 - room * .34 * (1 - Math.min(1, v * 1.6)), w = room * v; return rest.map((c, i) => Math.round((c + ([255, 228, 158][i] - c) * w) * k)) }
// without a pointer the scroll lights the columns a row at a time. Nothing travels: one row fades out where it is, the next fades in. -1 is off.
// It must be through before the next section turns the page light, from 42% of the window up here (lightsAt, late, in src/web/lights.js).
export const AUTO = '(hover:none),(max-width:820px)'
// A row keeps the light until the next one is halfway up the window; near the end of the list they take over a little earlier, so each has its time in the dark.
export const turn = (tops, bottom, H) => {
  const n = tops.length, a = H * .78 - tops[0]; if (a < 0 || bottom < H * .34) return -1
  if (n > 1 && tops[n - 1] - tops[0] < 4) return Math.min(n - 1, Math.floor(a / (H * .3 + bottom - tops[0]) * n))        // all in one row: shared out evenly
  let k = 0; for (let i = 1; i < n; i++) if (tops[i] < H * .5 || bottom < H * (.62 + .16 * (n - 1 - i))) k = i
  return k
}
// how many light together: the row they stand in (two on a phone, three on a sideways tablet), or two when all six share one row
export const together = tops => { const n = tops.filter(t => Math.abs(t - tops[0]) < 4).length; return n > 3 ? 2 : n }
export function start(dl) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return            // the plain hover colour in the style sheet stays
  const room = dl.closest('section'), cols = [...dl.children], els = cols.flatMap((c, i) => [...c.querySelectorAll('dt,dd span')].map(e => ({ e, i, head: e.tagName === 'DT', v: 0 })))
  const pool = document.createElement('div'); pool.className = 'pool'; pool.setAttribute('aria-hidden', 'true'); const box = document.createElement('div'); box.className = 'poolbox'; box.append(pool); room.prepend(box)
  let px = 0, py = 0, over = false, hold = 0, on = 0, raf = 0, before = 0, pair = -1, po = 1, big = 1; const auto = matchMedia(AUTO)
  function frame(now) {
    raf = 0; const dt = Math.min(.05, (now - before) / 1000 || .016); before = now
    const dark = (+getComputedStyle(document.documentElement).getPropertyValue('--d') || 0) > .9
    const s = box.getBoundingClientRect(), l = dl.getBoundingClientRect(), C = cols.map(c => c.getBoundingClientRect()), B = els.map(o => o.e.getBoundingClientRect()), per = together(C.map(r => r.top)), step = auto.matches && !over && hold <= now ? turn(C.filter((r, i) => i % per === 0).map(r => r.top), l.bottom, innerHeight) : -1, live = dark && (over || hold > now || step >= 0)
    if (over || hold > now) { pair = -1; po = big = 1 }
    else if (step >= 0 && pair !== step) { po = pair < 0 ? 0 : po * Math.exp(-dt * 7); if (po < .03) { pair = step; po = 0 } }        // the glow only changes place while it is out
    else if (pair >= 0) po += (1 - po) * (1 - Math.exp(-dt * 5))
    if (pair >= 0) { const a = C[pair * per] || C[0], b = C[Math.min(C.length, (pair + 1) * per) - 1]; px = (a.left + b.right) / 2; py = a.top + Math.max(a.height, b.height) * .45; big = Math.max(1, (b.right - a.left) / innerWidth * 2.1) }
    const mine = step >= 0 ? -1 : C.findIndex(r => px >= r.left - 12 && px <= r.right + 12 && py >= r.top - 30 && py <= r.bottom + 30)
    on += ((live ? 1 : 0) - on) * (1 - Math.exp(-dt * (live ? 10 : 4.5))); if (!live && on < .004) { on = 0; pair = -1 }
    let still = live && step >= 0 && on > .995 && pair === step && po > .995
    els.forEach((o, n) => {
      const r = B[n], dx = Math.max(0, r.left - px, px - r.right), dy = py - (r.top + r.height / 2), d = Math.hypot(dx, dy) / 26
      const want = !live ? 0 : step >= 0 ? (Math.floor(o.i / per) === step ? (o.head ? 1 : .85) : 0) : reach(d, mine === o.i); if (Math.abs(want - o.v) > .01) still = false; o.v += (want - o.v) * (1 - Math.exp(-dt * (step >= 0 ? 5 : want > o.v ? 14 : 5)))
      if (!on) { o.v = 0; o.e.style.color = o.e.style.textShadow = ''; return }
      o.e.style.color = `rgb(${shade(o.head ? [243, 244, 246] : [164, 167, 173], o.v, on)})`
      o.e.style.textShadow = o.v * on > .04 ? `0 0 ${o.head ? 22 : 14}px rgba(255,186,80,${(.7 * o.v * on).toFixed(3)})` : 'none'
    })
    pool.style.transform = `translate(${(px - s.left).toFixed(1)}px,${(py - s.top).toFixed(1)}px) scale(${big.toFixed(2)})`; pool.style.opacity = (on * po).toFixed(3)
    dl.style.setProperty('--x', (px - l.left).toFixed(0) + 'px'); dl.style.setProperty('--on', (on * po).toFixed(3)); dl.dataset.on = on.toFixed(2)
    dl.dataset.step = step; if ((live || on) && !still) wake()        // settled: rest until the next scroll
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame) }
  const at = e => { px = e.clientX; py = e.clientY }
  dl.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { at(e); over = true; hold = 0; before = performance.now(); wake() } })
  dl.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') at(e) }, { passive: true })
  dl.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { over = false; wake() } })
  const nudge = () => { if (!raf) { before = performance.now(); wake() } }; let inview = false
  new IntersectionObserver(([e]) => { inview = e.isIntersecting; if (inview && auto.matches) nudge() }).observe(dl)
  addEventListener('scroll', () => { if (auto.matches && (inview || on)) nudge() }, { passive: true })
  dl.addEventListener('click', e => { if (over) return; at(e); hold = performance.now() + 2600; before = performance.now(); wake() })      // a tap on a phone
}
if (globalThis.document) start(document.querySelector('.think dl'))

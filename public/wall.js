// A wall at night: the mouse is a flashlight; the flyer in its light wakes up and moves. Without a mouse the light goes from flyer to flyer by itself:
// it stays on a moving one until its film has run once from the first frame to the last, and on a still one for STILL seconds.
// A finger on the flyers leads the light too, while the page still scrolls under it; let go, and the light settles on the nearest flyer and the round goes on from there.
const wall = document.querySelector('.wall'), night = wall.querySelector('.night'), sheets = [...wall.querySelectorAll('.bill')], big = document.querySelector('#flyer'), film = big.querySelector('video')
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, B = t => { const r = wall.getBoundingClientRect(), s = sheets.map(e => e.getBoundingClientRect()); return { r, s } }
let mx = null, my = 0, x = null, y = 0, t0 = 0, lit = -1, seen = false
const STILL = 3.4, GLIDE = 1.6, HOLD = .7, STUCK = 5      // seconds; STUCK: a film that will not run (saver mode, no signal) does not keep the light
let at = 0, from = -1, go = 0, stay = 0, idle = 0, was = -1, fresh = true, near = false
// true when flyer i has had its time in the light
function had(i, dt) {
  const v = sheets[i].querySelector('video'); if (!near || big.open) return false
  if (!v || calm) return (stay += dt) > STILL
  if (lit !== i || fresh) return false
  if (v.ended) return (stay += dt) > HOLD
  idle = v.currentTime !== was ? 0 : idle + dt; was = v.currentTime
  return idle > STUCK
}
// the film starts over the moment the light reaches it, not when the light has settled: it must never jump back while it is seen
function begin(i) { const v = sheets[i].querySelector('video'); fresh = false; was = -1; idle = stay = 0; if (v && !calm) { v.loop = false; v.currentTime = 0; v.play().catch(() => 0) } }
new IntersectionObserver(([e]) => { near = e.isIntersecting; if (!near) { fresh = true; stay = 0 } }, { threshold: .4 }).observe(wall.querySelector('.paste'))
wall.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; mx = e.clientX; my = e.clientY }); wall.addEventListener('pointerleave', () => { mx = null })
new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen) { seen = true; requestAnimationFrame(step) } else { seen = e.isIntersecting; if (!seen) wake(-1) } }).observe(wall)
// touch: fx, fy is the finger; the light stays with it for LINGER ms after it lifts. before: which flyer was lit when the finger came down
const LINGER = 900, paste = wall.querySelector('.paste'); let fx = null, fy = 0, down = false, left = 0, touched = -1e9, before = -1
const finger = e => { const q = e.touches[0]; fx = q.clientX; fy = q.clientY }
wall.addEventListener('touchstart', e => { const q = paste.getBoundingClientRect(), y = e.touches[0].clientY; if (y < q.top - 60 || y > q.bottom + 40) return; if (!down) before = lit; down = true; touched = performance.now(); finger(e) }, { passive: true })
wall.addEventListener('touchmove', e => { if (down) finger(e) }, { passive: true })
for (const k of ['touchend', 'touchcancel']) wall.addEventListener(k, e => { if (down && !e.touches.length) { down = false; left = touched = performance.now() } }, { passive: true })
const wake = i => { if (i === lit) return; lit = i; sheets.forEach((s, j) => { const v = s.querySelector('video'); s.classList.toggle('lit', i === j); if (!v) return; if (i === j && !calm) { if (!v.src) v.src = v.dataset.src; v.muted = true; v.loop = mx !== null; if (mx !== null || !v.ended) v.play().catch(() => 0) } else v.pause() }) }
function step(t) {
  if (!seen) return
  const dt = Math.min(.05, (t - t0) / 1000 || 0); t0 = t; const { r, s } = B()
  let tx, ty
  if (mx !== null) { tx = mx - r.left; ty = my - r.top; if (lit >= 0) { at = lit; from = -1; fresh = true; stay = 0; const v = sheets[lit].querySelector('video'); if (v && !v.loop) { v.loop = true; if (v.ended && !calm) v.play().catch(() => 0) } } } else if (fx !== null) {
    tx = fx - r.left; ty = fy - r.top; from = -1; stay = 0; if (lit >= 0 && lit !== at) { at = lit; fresh = true }
    if (!down && performance.now() - left > LINGER) { fx = null; if (lit < 0) { const far = s.map(q => Math.hypot(q.left + q.width / 2 - r.left - tx, q.top + q.height / 2 - r.top - ty)); at = far.indexOf(Math.min(...far)); fresh = true } }
  } else {
    if (calm) at = touched > 0 ? at : 1; else if (from >= 0) { if ((go += dt) >= GLIDE) from = -1 } else if (had(at, dt)) { from = at; at = (at + 1) % s.length; go = stay = 0; fresh = true }
    const a = from < 0 ? at : from, b = at, f = from < 0 ? 1 : Math.min(1, go / GLIDE), g = f * f * (3 - 2 * f), c = q => [q.left + q.width / 2 - r.left, q.top + q.height * .5 - r.top], [p, q] = [c(s[a]), c(s[b])]
    tx = p[0] + (q[0] - p[0]) * g + Math.sin(t / 900) * 14; ty = p[1] + (q[1] - p[1]) * g + Math.cos(t / 1100) * 12
  }
  if (x === null) { x = tx; y = ty } const e = 1 - Math.exp(-dt * (mx !== null ? 14 : fx !== null ? 9 : 4)); x += (tx - x) * e; y += (ty - y) * e
  night.style.setProperty('--x', x.toFixed(1) + 'px'); night.style.setProperty('--y', y.toFixed(1) + 'px')
  let best = -1, d0 = 1e9; s.forEach((q, i) => { const d = Math.hypot(q.left + q.width / 2 - r.left - x, q.top + q.height / 2 - r.top - y); if (d < d0 && d < q.width * .95) { d0 = d; best = i } }); if (!big.open) wake(best); else wake(-1)
  if (mx === null && fresh && near && lit === at && !big.open) begin(at)
  requestAnimationFrame(step)
}
for (const b of wall.querySelectorAll('.bill button')) b.addEventListener('click', () => { if (performance.now() - touched < 700 && before !== sheets.indexOf(b.closest('.bill'))) return      // a tap on a dark flyer brings the light; a tap on the lit one opens it
  const v = b.firstElementChild, m = v.dataset.src; big.setAttribute('aria-label', b.getAttribute('aria-label').replace('Open the flyer: ', '')); film.poster = v.poster || v.src; if (m) film.src = m; big.showModal(); if (m && !calm) film.play().catch(() => 0) })
big.addEventListener('click', () => big.close()); big.addEventListener('close', () => { film.pause(); film.removeAttribute('src'); film.load() })
globalThis.__wall = { get lit() { return lit }, get at() { return [x, y] }, get aim() { return at } }

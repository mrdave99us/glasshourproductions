// "Hire us for the ideas." The pointer carries a light; over the last word the dot of the i goes off like a bulb.
import { strike, FLICK } from './strike.js'
export { strike, FLICK }
// how lit a letter is: by the pointer (d in letter heights), and by the bulb (b in letter heights)
export const lit = (d, b, L) => Math.min(1.2, Math.max(Math.exp(-d * d / 1.1), L * (.62 + .58 * Math.exp(-b * b / 9))))
// without a pointer the scroll is the switch: y is the middle of the line, H the window. It lets go a third from the top,
// and always before the lists under it light up (list is where they start, .78 is START in lamp.js): one lit thing at a time.
export const AUTO = '(hover:none),(max-width:820px)'
export const near = (y, H, was, list = 1e9) => list > H * .78 && (was ? y > H * .33 && y < H * .86 : y > H * .38 && y < H * .72)
export function start(h) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return
  const words = h.textContent.trim().split(' '), chars = [], sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = h.textContent; h.replaceChildren(sr)
  words.forEach((w, k) => { const s = document.createElement('span'); s.className = 'w'; s.setAttribute('aria-hidden', 'true'); for (const c of w) { const e = document.createElement('span'); e.textContent = c; s.append(e); chars.push(e) } h.append(s, k < words.length - 1 ? ' ' : '') })
  const last = h.lastElementChild, eye = last.firstElementChild, room = h.closest('section'), glow = document.createElement('div'); glow.className = 'spill'; glow.setAttribute('aria-hidden', 'true'); room.prepend(glow)
  // rays drawn like the pencil lines of the opening: two uneven strokes each
  let rays = ''; for (let i = 0; i < 9; i++) { const a = (-90 + (i - 4) * 27) * Math.PI / 180, r = 35, l = i % 2 ? 15 : 25; for (const j of [-1, 1]) { const p = (q, o) => `${(50 + Math.cos(a + o * j) * q).toFixed(1)} ${(40 + Math.sin(a + o * j) * q).toFixed(1)}`; rays += `<path pathLength="1" d="M${p(r + (j > 0 ? 2 : 0), .025)}L${p(r + l - (j > 0 ? 4 : 0), .012)}"/>` } }
  eye.insertAdjacentHTML('beforeend', `<svg class="bulb" viewBox="0 0 100 100"><g class="rays">${rays}</g><path class="glass" d="M50 14a26 26 0 0 0-15 47c4 3 5 6 5 10h20c0-4 1-7 5-10a26 26 0 0 0-15-47z"/><path class="wire" d="M44 69V52l-5-9 7 5 4-8 4 8 7-5-5 9v17"/><path class="cap" d="M41 77h18M42 84h16M46 91h8"/></svg>`)
  const bulb = eye.querySelector('.bulb'), R = [...bulb.querySelectorAll('.rays path')]
  let em = 100, box = [], bx = 0, by = 0
  const place = () => {                                    // the bulb stands where the dot is, measured from the letter itself
    em = parseFloat(getComputedStyle(h).fontSize); const g = document.createElement('canvas').getContext('2d'); g.font = `500 ${em}px Outfit`; const m = g.measureText('i')
    const probe = document.createElement('i'); probe.style.cssText = 'display:inline-block;width:0;height:0'; eye.prepend(probe); const base = probe.getBoundingClientRect().bottom, e = eye.getBoundingClientRect(); probe.remove()
    const size = em * .5, foot = base - m.actualBoundingBoxAscent + em * .135                         // foot of the dot
    bulb.style.width = bulb.style.height = size + 'px'; bulb.style.left = (m.actualBoundingBoxRight - m.actualBoundingBoxLeft) / 2 - size / 2 + 'px'; bulb.style.top = foot - size * .94 - e.top + 'px'
  }
  const measure = () => { box = chars.map(c => { const r = c.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] }); const r = bulb.getBoundingClientRect(), s = room.getBoundingClientRect(); bx = r.left + r.width / 2; by = r.top + r.height * .4; glow.style.setProperty('--x', bx - s.left + 'px'); glow.style.setProperty('--y', by - s.top + innerHeight * .2 + 'px') }
  let px = -1e4, py = -1e4, over = false, on = false, since = 0, hold = 0, dim = 0, L = 0, raf = 0, before = 0, seen = false, shown = false; const auto = matchMedia(AUTO), list = room.querySelector('dl')
  const light = now => { if (!on) { on = true; since = now } }
  function frame(now) {
    raf = 0; const dt = Math.min(.05, (now - before) / 1000 || .016); before = now
    const dark = (+getComputedStyle(document.documentElement).getPropertyValue('--d') || 0) > .9           // only while the room is dark
    measure()
    const w = last.getBoundingClientRect(), at = over && px > w.left - em * .1 && px < w.right + em * .1 && py > w.top - em * .25 && py < w.bottom
    const r = h.getBoundingClientRect(); shown = auto.matches && dark && near((r.top + r.bottom) / 2, innerHeight, shown, list ? list.getBoundingClientRect().top : 1e9)
    if (dark && (at || shown || hold > now)) light(now); else if (on && (!at && !shown && hold <= now || !dark)) on = false
    const active = dark && (over || on || hold > now) ? 1 : 0
    dim += (active - dim) * (1 - Math.exp(-dt * (active ? 11 : 4))); L = on ? strike((now - since) / 1000) : L * Math.exp(-dt * 4.2)
    if (!active && dim < .004) dim = 0; if (!on && L < .004) L = 0
    chars.forEach((c, i) => {
      if (!dim && !L) { c.style.cssText = ''; return }
      const [x, y] = box[i], v = lit(over ? Math.hypot(x - px, (y - py) * .8) / em : 99, Math.hypot(x - bx, y - by) / em, L), k = 1 - dim * (1 - Math.min(1, .3 + .7 * v)), warm = Math.min(1, v) * dim, a = Math.min(1, v) * dim
      c.style.color = `rgb(${Math.round((243 + 12 * warm) * k)},${Math.round((244 - 14 * warm) * k)},${Math.round((246 - 86 * warm) * k)})`
      c.style.textShadow = a > .03 ? `0 0 ${(em * .28).toFixed(0)}px rgba(255,190,84,${(.62 * a).toFixed(3)})` : 'none'
    })
    bulb.style.opacity = Math.min(1, L * 1.4); bulb.style.setProperty('--l', Math.min(1.2, L)); glow.style.opacity = Math.min(1.15, L)
    const grow = on ? Math.max(0, Math.min(1, ((now - since) / 1000 - .36) / .34)) : 1; R.forEach((p, i) => { p.style.strokeDashoffset = 1 - Math.max(0, Math.min(1, grow * 1.5 - (i >> 1) * .055)) })
    h.dataset.l = L.toFixed(2)
    if ((active || dim || L) && !(shown && !over && hold <= now && now - since > 1500 && dim > .998)) wake()        // lit by the scroll and settled: rest until the next scroll
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame) }
  h.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { over = true; before = performance.now(); wake() } })
  h.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { px = e.clientX; py = e.clientY } })
  h.addEventListener('pointerleave', () => { over = false; wake() })
  h.addEventListener('click', () => { on = false; hold = performance.now() + 2600; before = performance.now(); wake() })       // a tap on a phone
  let inview = false; new IntersectionObserver(([e]) => { inview = e.isIntersecting; if (inview && auto.matches) nudge() }).observe(h)
  const nudge = () => { if (!raf) { before = performance.now(); wake() } }
  addEventListener('scroll', () => { if (auto.matches && (inview || on)) nudge() }, { passive: true })
  addEventListener('resize', place); document.fonts.ready.then(place)
  // it goes off once by itself when the section arrives, so people learn it is there
  new IntersectionObserver(([e], o) => { if (!e.isIntersecting || seen || auto.matches) return; seen = true; o.disconnect(); setTimeout(() => { place(); hold = performance.now() + 2300; before = performance.now(); wake() }, 350) }, { threshold: 1, rootMargin: '-8% 0px -30% 0px' }).observe(h)
}
const lead = globalThis.document?.querySelector('.think .lead'); if (lead) start(lead)

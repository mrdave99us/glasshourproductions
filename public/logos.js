// Who we have worked with: the logos drift by slowly. They rest under the mouse, can be dragged or swiped, and follow the keyboard.
export const wrap = (x, w) => ((x % w) + w) % w
export const near = (x, to, w) => { let d = wrap(to - x, w); if (d > w / 2) d -= w; return x + d }      // the short way round the loop
const box = globalThis.document?.querySelector('#logos')
if (box && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const row = box.firstElementChild, one = [...row.children]
  let w = 0, x = 0, v = 0, seen = false, hover = false, held = null, aim = null, last = 0, moved = 0
  box.classList.add('go')
  const size = () => {
    w = one.at(-1).getBoundingClientRect().right - one[0].getBoundingClientRect().left + parseFloat(getComputedStyle(row).columnGap)
    const need = Math.ceil(box.clientWidth / w) + 1
    while (row.children.length < need * one.length) for (const li of one) { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.querySelector('a')?.setAttribute('tabindex', '-1'); c.classList.remove('lit'); c.querySelector('img').alt = ''; row.append(c) }
  }
  // a finger cannot hover: on a phone the logo passing the middle takes its colour
  const touch = matchMedia('(hover:none)').matches; let lit = null, tick = 0
  const light = () => { const mid = wrap(x, w) + box.clientWidth / 2, li = [...row.children].find(e => Math.abs(e.offsetLeft + e.offsetWidth / 2 - mid) < e.offsetWidth / 2 + 14); if (li !== lit) { lit?.classList.remove('lit'); li?.classList.add('lit'); lit = li } }
  const pace = () => Math.max(26, box.clientWidth * .02)      // pixels a second: about 50 seconds to cross any window
  const step = (t) => {
    if (!seen) return
    const dt = Math.min(.05, (t - last) / 1000 || 0); last = t
    if (held === null) {
      if (aim !== null) { x += (aim - x) * Math.min(1, dt * 7); v = 0 }
      else { v += ((hover ? 0 : pace()) - v) * Math.min(1, dt * 2.6); x += v * dt }
    }
    row.style.transform = `translate3d(${-wrap(x, w)}px,0,0)`; if (touch && ++tick % 8 === 0) light(); requestAnimationFrame(step)
  }
  new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) { last = performance.now(); size(); requestAnimationFrame(step) } }, { rootMargin: '80px' }).observe(box)
  addEventListener('resize', size); Promise.all([...row.querySelectorAll('img')].map(i => i.decode().catch(() => 0))).then(size)
  box.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true }); box.addEventListener('pointerleave', () => { hover = false })
  let px = 0, pt = 0
  box.addEventListener('pointerdown', e => { if (e.button) return; held = e.pointerId; px = e.clientX; pt = e.timeStamp; moved = 0; v = 0; aim = null })
  addEventListener('pointermove', e => {
    if (e.pointerId !== held) return
    const d = px - e.clientX; if (!d) return
    moved += Math.abs(d); x += d; v = .6 * v + .4 * d / Math.max(.004, (e.timeStamp - pt) / 1000); px = e.clientX; pt = e.timeStamp; if (moved > 6) box.classList.add('drag')
  })
  const drop = e => { if (e.pointerId !== held) return; held = null; v = e.timeStamp - pt > 90 ? 0 : Math.max(-2600, Math.min(2600, v)); box.classList.remove('drag') }
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop)
  box.addEventListener('click', e => { if (moved > 6) { e.preventDefault(); e.stopPropagation() } moved = 0 }, true)
  box.addEventListener('dragstart', e => e.preventDefault())
  box.addEventListener('focusin', e => { const li = e.target.closest('li'); if (!li || !e.target.matches(':focus-visible')) return; aim = near(x, li.offsetLeft + li.offsetWidth / 2 - box.clientWidth / 2, w) })
  box.addEventListener('focusout', () => { aim = null })
  globalThis.__logos = { get x() { return x }, get w() { return w }, get v() { return v } }
}

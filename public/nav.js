// The menu: marks the section you are in. A near link glides there; a far one fades across, so the opening is not run at speed.
export const current = (tops, line) => { let on = -1; tops.forEach((t, i) => { if (t <= line) on = i }); return on }
const links = [...document.querySelectorAll('.nav a[data-to]:not(.start)')], spots = links.map(a => document.getElementById(a.dataset.to)), calm = matchMedia('(prefers-reduced-motion:reduce)')
const more = document.querySelector('.more'), list = document.querySelector('.links'), open = on => { more.setAttribute('aria-expanded', on); list.classList.toggle('open', on) }      // small windows: the four sections sit behind a Menu button
more.addEventListener('click', () => open(more.getAttribute('aria-expanded') !== 'true'))
document.addEventListener('click', e => { if (!e.target.closest('.more') && !(e.target.closest('.links') && !e.target.closest('a'))) open(false) })
addEventListener('keydown', e => { if (e.key === 'Escape' && list.classList.contains('open')) { open(false); more.focus() } })
let queued = false
const mark = () => {
  queued = false
  const end = spots.at(-1).getBoundingClientRect().bottom, on = end < innerHeight * .4 ? -1 : current(spots.map(s => s.getBoundingClientRect().top), innerHeight * .4)
  links.forEach((a, i) => i === on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))
}
const ask = () => { if (!queued) { queued = true; requestAnimationFrame(mark) } }
// The address names the section you are in (/web-design). It is written only once the page has come to rest.
const all = [...document.querySelectorAll('.nav a[data-to]')], front = document.querySelector('.mark'), path = a => new URL(a.href).pathname, at = () => all.find(a => path(a) === location.pathname.replace(/\/$/, '')), name = 'Glass Hour Productions'
const title = a => { document.title = a && a !== front ? a.textContent + ' | ' + name : name + ' | Web Design & Creative Consulting' }
let rest = 0
const settle = () => {
  const top = a => document.getElementById(a.dataset.to).getBoundingClientRect().top, i = current(all.map(top), innerHeight * .4), a = i < 0 ? front : all[i]
  if (path(a) !== location.pathname || location.hash) history.replaceState(history.state, '', a.href)
  title(a)
}
addEventListener('scroll', () => { ask(); clearTimeout(rest); rest = setTimeout(settle, 300) }, { passive: true }); addEventListener('resize', ask); mark()
// Opened at /web-design: go there, and stay there while pictures and type are still arriving, until the visitor moves.
const kind = performance.getEntriesByType('navigation')[0]?.type, first = at()
if (first && !location.hash && kind !== 'reload' && kind !== 'back_forward') {
  const to = document.getElementById(first.dataset.to), go = () => { if (Math.abs(to.getBoundingClientRect().top) > 2) to.scrollIntoView({ behavior: 'instant' }) }, grow = new ResizeObserver(go), off = () => grow.disconnect()
  go(); grow.observe(document.body); document.fonts.ready.then(go)
  for (const k of ['wheel', 'touchstart', 'keydown', 'pointerdown']) addEventListener(k, off, { once: true, passive: true })
  addEventListener('load', () => setTimeout(off, 1500), { once: true })
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[data-to]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return
  const to = document.getElementById(a.dataset.to); if (!to) return
  e.preventDefault(); if (a.href !== location.href) history.pushState(null, '', a.href); title(a.dataset.to === 'top' ? front : a)
  const start = a.dataset.to === 'top', land = () => { to.scrollIntoView(); if (start) dispatchEvent(new Event('gh-top')); to.setAttribute('tabindex', '-1'); to.focus({ preventScroll: true }) }
  if (calm.matches) return land()
  if (!start && Math.abs(to.getBoundingClientRect().top) < innerHeight * 1.6) return to.scrollIntoView({ behavior: 'smooth' })
  document.body.classList.add('hop'); setTimeout(() => { land(); requestAnimationFrame(() => document.body.classList.remove('hop')) }, 190)
})

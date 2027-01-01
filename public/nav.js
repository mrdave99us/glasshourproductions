// The menu: marks the section you are in. A near link glides there; a far one fades across, so the opening is not run at speed.
export const current = (tops, line) => { let on = -1; tops.forEach((t, i) => { if (t <= line) on = i }); return on }
const links = [...document.querySelectorAll('.nav a[href^="#"]:not(.start)')], spots = links.map(a => document.querySelector(a.hash)), calm = matchMedia('(prefers-reduced-motion:reduce)')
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
addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); mark()
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.classList.contains('skip') || e.ctrlKey || e.metaKey || e.shiftKey) return
  const to = document.querySelector(a.hash); if (!to) return
  e.preventDefault(); history.pushState(null, '', a.hash)
  const start = a.hash === '#top', land = () => { to.scrollIntoView(); if (start) dispatchEvent(new Event('gh-top')); to.setAttribute('tabindex', '-1'); to.focus({ preventScroll: true }) }
  if (calm.matches) return land()
  if (!start && Math.abs(to.getBoundingClientRect().top) < innerHeight * 1.6) return to.scrollIntoView({ behavior: 'smooth' })
  document.body.classList.add('hop'); setTimeout(() => { land(); requestAnimationFrame(() => document.body.classList.remove('hop')) }, 190)
})

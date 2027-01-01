// Run Rabbit Run: the hare runs for as long as the mouse is on the logo, then settles back into the mark exactly as drawn.
const T = Math.PI * 2, c = x => Math.cos(T * x), s = x => Math.sin(T * x)
export const JOINT = { tail: [50, 245], far: [324, 148], ear: [291, 158], hindfar: [62, 311], hind: [134, 369], fore: [285, 323], forefar: [258, 340] }
// p: place in the stride (0 = stretched out in the air, .5 = gathered under). e: 0 standing as the logo, 1 running
export const pose = (p, e) => ({
  y: e * -15 * (1 + c(p)), tilt: e * 5 * s(p + .06), sx: 1 + e * .05 * c(p), sy: 1 - e * .04 * c(p),
  tail: e * 12 * s(p - .1), ear: e * (-13 + 7 * s(p - .12)), far: e * (-20 + 8 * s(p - .16)),
  hind: e * (34 + 58 * c(p - .04)), hindfar: e * (12 + 38 * c(p + .06)), fore: e * (16 - 40 * c(p + .04)), forefar: e * (8 - 44 * c(p - .09)),
})
const svg = globalThis.document?.querySelector('#rabbit')
if (svg && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
  const hare = svg.querySelector('.hare'), part = [...hare.children].filter(i => JOINT[i.dataset.part]), words = [...svg.querySelectorAll('.w')], wind = [...svg.querySelectorAll('.wind path')]
  let on = false, until = 0, e = 0, p = .5, run = false, last = 0
  const draw = () => {
    const q = pose(p, e)
    hare.setAttribute('transform', `translate(200 ${440 + q.y}) rotate(${q.tilt}) scale(${q.sx} ${q.sy}) translate(-200 -440)`)
    for (const i of part) i.setAttribute('transform', `rotate(${q[i.dataset.part]} ${JOINT[i.dataset.part]})`)
    words.forEach((w, i) => { const k = e * (4 + 9 * Math.max(0, s(p - i * .16))), y = 142 + i * 136; w.setAttribute('transform', `translate(${k} ${y}) skewX(${-7 * e}) translate(0 ${-y})`) })
    wind.forEach((l, i) => { const u = (p * .5 + i * .37) % 1; l.setAttribute('transform', `translate(${40 - 230 * u} 0)`); l.style.opacity = e * Math.sin(Math.PI * u) * .7 })
  }
  const step = t => {
    const dt = Math.min(.05, (t - last) / 1000 || 0), go = on || t < until; last = t
    e += ((go ? 1 : 0) - e) * (1 - Math.exp(-dt * (go ? 9 : 6))); p = (p + dt * (.9 + 1.25 * e)) % 2
    if (!go && e < .004) { e = 0; p = .5; draw(); run = false; return }
    draw(); requestAnimationFrame(step)
  }
  const start = () => { if (!run) { run = true; last = performance.now(); requestAnimationFrame(step) } }
  svg.addEventListener('pointerenter', v => { if (v.pointerType === 'mouse') { on = true; start() } }); svg.addEventListener('pointerleave', () => { on = false })
  const burst = () => { until = performance.now() + 1900; start() }
  svg.addEventListener('click', burst)
  // a finger cannot hover: on a phone it runs once as it comes into view, and again on a tap
  if (matchMedia('(hover:none)').matches) new IntersectionObserver(([v]) => { if (v.isIntersecting) burst() }, { threshold: 1, rootMargin: '-12% 0px' }).observe(svg)
  globalThis.__rabbit = { get e() { return e }, get p() { return p }, get run() { return run } }
}

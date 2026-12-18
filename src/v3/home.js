import './site.css'
import counts from './frames.json'
import { SITES, PINBALL, VIEW, framePaths, mapIndex, indexFromScroll, clampIndex, fitScale } from './sites.js'

const $ = (id) => document.getElementById(id)
const stage = $('stage'), picker = $('picker'), count = $('count')
const reels = { d: $('reel-d'), p: $('reel-p') }
const screens = { d: reels.d.parentElement, p: reels.p.parentElement }
const small = matchMedia('(max-width:700px)')
const calm = matchMedia('(prefers-reduced-motion:reduce)')

const state = { site: 0, device: 'p', mode: 'reel', at: { d: 0, p: 0 } }
const ignoreUntil = { d: 0, p: 0 }   // a reel we moved ourselves must not answer back (no feedback loop)
window.__v3 = state                   // read by the page checks
let tt = null                         // the 3D turntable, when the browser can draw it
let liveKey = 'd', liveFrame = null   // which screen the live site is on in the 3D view, and its frame
const wrap = $('ttwrap').parentElement

const site = () => SITES[state.site]
const total = (key) => counts[site().slug][key]
const lead = () => (tt ? 'd' : small.matches ? state.device : 'd')   // the screen the buttons and counter follow
const other = (key) => (key === 'd' ? 'p' : 'd')

// ---- picker
SITES.forEach((s, i) => {
  const b = document.createElement('button')
  b.setAttribute('role', 'tab')
  b.innerHTML = `<span class="n">${s.name}</span><span class="more"><span><b>${s.kind}</b><i>${s.line}</i></span></span>`
  b.addEventListener('click', () => showSite(i))
  picker.append(b)
})

// ---- reels
function fill(key) {
  if (tt) { state.at[key] = 0; tt.showFrame(state.site, key, 0, true); return }
  const reel = reels[key]
  reel.replaceChildren(...framePaths(site().slug, key, total(key)).map((src, i) => {
    const im = new Image()
    im.alt = i === 0 ? `${site().name}, ${key === 'd' ? 'desktop' : 'phone'} view` : ''
    im.width = VIEW[key].w; im.height = VIEW[key].h
    im.loading = i < 2 ? 'eager' : 'lazy'
    im.decoding = 'async'
    im.src = src
    return im
  }))
  reel.scrollTop = 0
  state.at[key] = 0
}

function go(key, index, smooth = true) {
  const reel = reels[key]
  const i = clampIndex(index, total(key))
  if (tt) { state.at[key] = i; tt.showFrame(state.site, key, i, !smooth); return }
  ignoreUntil[key] = performance.now() + 900
  state.at[key] = i
  reel.scrollTo({ top: i * reel.clientHeight, behavior: smooth && !calm.matches ? 'smooth' : 'auto' })
}

for (const key of ['d', 'p']) {
  let queued = false
  reels[key].addEventListener('scroll', () => {
    if (queued) return
    queued = true
    requestAnimationFrame(() => {
      queued = false
      if (performance.now() < ignoreUntil[key]) return
      const i = indexFromScroll(reels[key].scrollTop, reels[key].clientHeight, total(key))
      if (i === state.at[key]) return
      state.at[key] = i
      go(other(key), mapIndex(i, total(key), total(other(key))))
      paint()
    })
  }, { passive: true })
}

function step(delta) {
  const key = lead()
  const i = clampIndex(state.at[key] + delta, total(key))
  if (i === state.at[key]) return
  go(key, i)
  go(other(key), mapIndex(i, total(key), total(other(key))))
  paint()
}

function paint() {
  const key = lead(), n = total(key), i = state.at[key]
  const live = state.mode === 'live'
  count.textContent = live ? `Live: ${site().host}` : n > 1 ? `Screen ${i + 1} of ${n}` : 'Opening screen'
  $('prev').disabled = live || i === 0
  $('next').disabled = live || i >= n - 1
}

// ---- live sites inside the drawn screens
const fit = new ResizeObserver((entries) => {
  for (const e of entries) {
    const frame = e.target.querySelector('iframe')
    if (frame) frame.style.transform = `scale(${fitScale(e.contentRect.width, e.target.dataset.key)})`
  }
})
fit.observe(screens.d); fit.observe(screens.p)

function setLive(on) {
  state.mode = on && site().live ? 'live' : 'reel'
  stage.dataset.mode = state.mode
  $('livebtn').setAttribute('aria-pressed', String(state.mode === 'live'))
  $('livebtn').textContent = state.mode === 'live' ? (tt ? 'Back to the turntable' : 'Back to screens') : site().live ? 'Use it live' : 'Open it live'
  wrap.classList.toggle('live', state.mode === 'live')
  if (tt) {
    liveFrame?.remove(); liveFrame = null
    if (state.mode === 'live') {
      liveFrame = document.createElement('iframe')
      liveFrame.src = site().url
      liveFrame.title = `${site().name}, the live site at ${liveKey === 'd' ? 'laptop' : 'phone'} size`
      liveFrame.width = VIEW[liveKey].w; liveFrame.height = VIEW[liveKey].h
      liveFrame.style.width = VIEW[liveKey].w + 'px'; liveFrame.style.height = VIEW[liveKey].h + 'px'
      liveFrame.dataset.key = liveKey
      $('ttwrap').append(liveFrame)
    }
    for (const b of $('deviceswitch').children) b.setAttribute('aria-pressed', String(b.dataset.device === liveKey))
    tt.setView(state.mode === 'live' ? liveKey : 'home')
    if (state.mode === 'live') requestAnimationFrame(() => $('ttwrap').scrollIntoView({ block: 'start', behavior: calm.matches ? 'auto' : 'smooth' }))
    paint()
    return
  }
  for (const key of ['d', 'p']) {
    screens[key].querySelector('iframe')?.remove()
    const shown = !small.matches || state.device === key
    if (state.mode !== 'live' || !shown) continue
    const frame = document.createElement('iframe')
    frame.src = site().url
    frame.title = `${site().name}, the live site at ${key === 'd' ? 'desktop' : 'phone'} size`
    frame.width = VIEW[key].w; frame.height = VIEW[key].h
    frame.style.width = VIEW[key].w + 'px'; frame.style.height = VIEW[key].h + 'px'
    frame.style.transform = `scale(${fitScale(screens[key].clientWidth, key)})`
    screens[key].append(frame)
  }
  paint()
}
// three of the six refuse to be shown inside another page, so for those the same button opens the site itself
$('livebtn').addEventListener('click', () => (site().live ? setLive(state.mode !== 'live') : window.open(site().url, '_blank', 'noopener')))

// ---- choosing a site
let swapTimer = 0
let turns = 0, ink = null
function showSite(i, instant = false, turned = false) {
  if (i !== state.site) document.querySelector('.mark svg').style.transform = `rotate(${++turns * 180}deg)`      // the hourglass turns over with every change
  state.site = i
  if (tt && !turned) tt.turnTo(i)
  ;[...picker.children].forEach((b, n) => b.setAttribute('aria-selected', String(n === i)))
  picker.children[i].scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
  const apply = () => {
    setLive(false)
    fill('d'); fill('p')
    $('visit').href = site().url
    $('visit').textContent = `Visit ${site().host}`
    $('caption').innerHTML = `<b>${site().kind}</b>${site().line}`
    const cw = $('caption').parentElement; cw.classList.remove('fresh'); void cw.offsetWidth; cw.classList.add('fresh')
    if (!tt) placeInk(i * (Math.PI * 2 / SITES.length))
    stage.classList.remove('swap')
    paint()
  }
  clearTimeout(swapTimer)
  if (instant || tt || calm.matches) return apply()
  stage.classList.add('swap')
  swapTimer = setTimeout(apply, 280)
}

// ---- one device at a time on a small screen
function setDevice(key) {
  if (tt) { liveKey = key; if (state.mode === 'live') setLive(true); return }
  state.device = key
  stage.dataset.device = small.matches ? key : 'both'
  for (const b of $('deviceswitch').children) b.setAttribute('aria-pressed', String(b.dataset.device === key))
  if (state.mode === 'live') setLive(true)
  // a reel that was hidden has no height until now: put it back where its partner is
  requestAnimationFrame(() => { go(key, state.at[key], false); paint() })
}
for (const b of $('deviceswitch').children) b.addEventListener('click', () => setDevice(b.dataset.device))
small.addEventListener('change', () => setDevice(state.device))

$('prev').addEventListener('click', () => step(-1))
$('next').addEventListener('click', () => step(1))
const keys = (e) => {
  const d = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key]
  if (!d || state.mode === 'live') return
  e.preventDefault(); step(d)
}
stage.addEventListener('keydown', keys)
$('tt').addEventListener('keydown', keys)

// ---- the pinball table loads only when asked for
$('playbtn').addEventListener('click', () => {
  const frame = document.createElement('iframe')
  frame.src = PINBALL.url
  frame.title = 'Midnight in Paris pinball table'
  frame.allow = 'autoplay; fullscreen'
  $('cabinet').replaceChildren(frame)
  frame.focus()
})

setDevice('p')
showSite(0, true)

// ---- the turntable replaces the flat frames wherever the browser can draw 3D and motion is welcome
if (!calm.matches) {
  wrap.classList.add('three')
  import('./turntable.js').then(({ createTurntable }) => {
    tt = createTurntable($('tt'), { sites: SITES, counts, onSelect: (i) => showSite(i, true, true), onTurn: placeInk,
      // the camera has settled square on to a screen: lay the real site exactly over it
      onLive: (rect, key) => {
        if (!liveFrame || liveFrame.dataset.key !== key) return
        if (!rect) { liveFrame.classList.remove('on'); return }
        liveFrame.style.left = rect.left + 'px'; liveFrame.style.top = rect.top + 'px'
        liveFrame.style.transform = `scale(${rect.width / VIEW[key].w})`
        liveFrame.style.borderRadius = key === 'p' ? '50px' : '12px'
        liveFrame.classList.add('on')
      } })
    window.__tt = tt.state
    tt.setDark(state.dark || 0)
    showSite(state.site, true, true)
  }).catch((err) => {
    console.warn('turntable not available, using the flat frames', err)
    tt = null
    wrap.classList.remove('three')
  })
}

// ---- one underline for the six names. It rides the platter's own angle, so it glides, overshoots and settles with it.
ink = document.createElement('span'); ink.className = 'ink'; ink.setAttribute('aria-hidden', 'true'); picker.append(ink)
function placeInk(angle) {
  if (!ink) return
  const n = SITES.length, f = (((angle / (Math.PI * 2 / n)) % n) + n) % n
  const a = picker.children[Math.floor(f) % n], b = picker.children[(Math.floor(f) + 1) % n], t = f - Math.floor(f)
  const x = a.offsetLeft + (b.offsetLeft - a.offsetLeft) * t, w = a.offsetWidth + (b.offsetWidth - a.offsetWidth) * t
  ink.style.transform = `translateX(${x}px) scaleX(${w})`
  ink.style.top = a.offsetTop + a.offsetHeight - 1 + 'px'
}
placeInk(0)
new ResizeObserver(() => placeInk(tt ? tt.state.angle : state.site * (Math.PI * 2 / SITES.length))).observe(picker)

// ---- the headline is built to be explored too: its letters swell toward the pointer
;(() => {
  const h1 = document.querySelector('.hero h1')
  if (calm.matches || !h1) return
  h1.setAttribute('aria-label', h1.textContent.replace(/\s+/g, ' ').trim())
  const chars = []
  for (const node of [...h1.childNodes]) {
    if (node.nodeType !== 3) continue
    const frag = document.createDocumentFragment()
    for (const part of node.textContent.split(/(\s+)/)) {
      if (!part.trim()) { frag.append(part ? ' ' : ''); continue }
      const word = document.createElement('span'); word.className = 'word'; word.setAttribute('aria-hidden', 'true')
      for (const ch of part) { const c = document.createElement('span'); c.className = 'ch'; c.textContent = ch; word.append(c); chars.push(c) }
      frag.append(word)
    }
    node.replaceWith(frag)
  }
  let spots = [], px = -9999, py = -9999, queued = false
  const measure = () => { spots = chars.map((c) => { const r = c.getBoundingClientRect(); return [r.left + r.width / 2 + scrollX, r.top + r.height / 2 + scrollY] }) }
  const paint = () => {
    queued = false
    chars.forEach((c, i) => {
      const d = Math.hypot(spots[i][0] - px, spots[i][1] - py), k = Math.max(0, 1 - d / 170)
      c.style.setProperty('--w', Math.round(300 + 330 * k * k))
    })
  }
  const at = (x, y) => { px = x; py = y; if (!queued) { queued = true; requestAnimationFrame(paint) } }
  addEventListener('pointermove', (e) => at(e.pageX, e.pageY), { passive: true })
  document.documentElement.addEventListener('pointerleave', () => at(-9999, -9999))
  new ResizeObserver(measure).observe(h1)
  document.fonts.ready.then(() => {
    measure()
    // one swell across the line on arrival, so people learn it is alive
    const r = h1.getBoundingClientRect(), t0 = performance.now()
    const sweep = (now) => {
      const t = (now - t0 - 500) / 1300
      if (t > 1.15) return at(-9999, -9999)
      if (t >= 0) at(r.left + scrollX - 120 + (r.width + 240) * t, r.top + scrollY + r.height / 2)
      requestAnimationFrame(sweep)
    }
    requestAnimationFrame(sweep)
  })
})()

// ---- lights out: as the page is scrolled down from the turntable, the room goes dark and the screens become the only light.
// A strip just below the first screen is watched as it rises into view; how much of it has arrived is how dark it is.
;(() => {
  const strip = document.createElement('div'); strip.className = 'dusk'; strip.setAttribute('aria-hidden', 'true'); document.body.append(strip)
  const set = (p) => {
    const t = Math.max(0, Math.min(1, (p - 0.12) / 0.7)), d = t * t * (3 - 2 * t)
    document.documentElement.style.setProperty('--d', d.toFixed(3))
    document.documentElement.classList.toggle('night', d > 0.5)
    state.dark = d
    tt?.setDark(d)
  }
  new IntersectionObserver(([e]) => set(e.boundingClientRect.top < 0 ? 1 : e.intersectionRatio),
    { threshold: Array.from({ length: 101 }, (_, i) => i / 100) }).observe(strip)
})()

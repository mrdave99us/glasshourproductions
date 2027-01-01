// The listening room: drag a record onto the turntable (or press it; on phones and small windows only a press, a swipe belongs to the page). The room turns into that song. YouTube is only fetched when a record lands.
const room = document.querySelector('.room'), deck = document.querySelector('#player'), stop = deck.querySelector('.stop'), tag = deck.querySelector('.tag'), screen = room.querySelector('.telly'), nw = room.querySelector('.nw'), HOST = 'https://www.youtube-nocookie.com'
const LABEL = [[31.207, 33.581], [49.715, 33.959], [49.276, 52.189], [29.967, 51.778]], RATIO = .86, REST = 0, HOVER = 17, START = 21.5, END = 52, FRAMES = 53      // the corners of the label in the picture, in %; and which picture of the arm is which
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, recs = [...room.querySelectorAll('.crate li')].map(li => { const d = document.createElement('div'), pic = `url(${li.querySelector('img').getAttribute('src')})`; d.className = 'disc'; d.innerHTML = '<b></b><i></i>'; room.append(d); return { li, d, pic, k: li.dataset.k, btn: li.querySelector('button') } })
let ran = false, on = null, frame = null, playing = false, heard = false, part = 0, turn = 0
const spot = e => { const r = e.getBoundingClientRect(), o = room.getBoundingClientRect(); return [r.left - o.left + r.width / 2, r.top - o.top + r.height / 2, r.width, r.height] }
const put = (r, x, y, w, h, fly) => { r.d.classList.toggle('fly', !!fly && !calm); r.d.style.transform = `translate(${x - 50}px,${y - 50}px) scale(${w / 100},${h / 100})` }
const home = (r, fly) => { const [x, y, w] = spot(r.btn); r.d.classList.remove('gone'); put(r, x + w * .16, y, w * .95, w * .95, fly) }, down = (r, fly) => put(r, ...spot(stop), fly)
// lays the flat label into the picture's perspective
const lean = () => { const W = deck.clientWidth / 100, [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = LABEL.map(([x, y]) => [x * W, y * W * RATIO]), S = 400, a = x1 - x2, b = x3 - x2, c = x0 - x1 + x2 - x3, d = y1 - y2, e = y3 - y2, f = y0 - y1 + y2 - y3, D = a * e - b * d, g = (c * e - b * f) / D, h = (a * f - c * d) / D; tag.style.transform = `matrix3d(${[(x1 - x0 + g * x1) / S, (y1 - y0 + g * y1) / S, 0, g / S, (x3 - x0 + h * x3) / S, (y3 - y0 + h * y3) / S, 0, h / S, 0, 0, 1, 0, x0, y0, 0, 1].join()})` }
const lay = () => { lean(); for (const r of recs) r === on ? down(r) : home(r) }
// the arm: one picture for every position
const cvs = deck.querySelector('.arm'), ink = cvs.getContext('2d'), pics = []; let kit = 'a/deck/silver/', armAt = 0, armTo = 0, drawn = -1, busy = false, at = 0
const pic = i => pics[i] ||= Object.assign(new Image(), { onload: e => { if (Math.round(armAt) === i && pics[i] === e.target) paint(true) }, src: `${kit}arm/${String(i).padStart(2, '0')}.webp` })
function paint(force) { const i = Math.max(0, Math.round(armAt)), p = pic(i); if ((i === drawn && !force) || !p.complete || !p.naturalWidth) return; drawn = i; ink.clearRect(0, 0, cvs.width, cvs.height); ink.drawImage(p, 0, 0, cvs.width, cvs.height) }
function swing(t) { const dt = Math.max(0, Math.min(.05, (t - at) / 1000 || .016)); at = t; const d = armTo - armAt, v = Math.max(3, Math.min(26, Math.abs(d) * 3.4)) * dt; armAt = calm || Math.abs(d) <= v ? armTo : armAt + Math.sign(d) * v; paint(); if (armAt !== armTo) requestAnimationFrame(swing); else busy = false }
const needle = () => { armTo = !on ? REST : playing ? START + part * (END - START) : HOVER; if (!busy && armTo !== armAt) { busy = true; at = performance.now(); requestAnimationFrame(swing) } }
let over = false; const small = matchMedia('(max-width:820px),(max-aspect-ratio:1/1)')
const say = (f, args = []) => frame?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: f, args }), HOST)
const spin = v => { if (v && !playing) dispatchEvent(new CustomEvent('gh-play', { detail: 'record' })); playing = v; deck.classList.toggle('spin', v); stop.setAttribute('aria-label', v ? 'Pause the record' : 'Play the record'); needle() }
addEventListener('gh-play', e => { if (e.detail !== 'record' && playing) { say('pauseVideo'); spin(false) } })
function play(r) {
  if (on === r) { if (!playing && over) { over = false; say('seekTo', [+(r.li.dataset.from || 0), true]) } say(playing ? 'pauseVideo' : 'playVideo'); return spin(!playing) }
  if (on) { on.li.classList.remove('on'); deck.classList.remove('laid'); down(on); home(on, true) }
  on = r; part = 0; len = 0; over = false; playing = false; frame = null; const me = ++turn; deck.classList.remove('spin'); down(r, true); r.li.classList.add('on'); needle(); stop.hidden = false
  for (const m of room.querySelectorAll('.moods i')) { const mine = m.classList.contains('m-' + r.k); if (mine) m.classList.add('near'); m.classList.toggle('on', mine) } mood = r.k; nw.querySelector('h3').textContent = r.li.querySelector('h3').textContent; nw.querySelector('p').replaceChildren(...r.li.querySelector('.by').cloneNode(true).childNodes); room.classList.add('laidout'); room.classList.toggle('long', nw.querySelector('p').textContent.length > 90); screen.replaceChildren()
  if (small.matches) { const a = deck.getBoundingClientRect(); if (a.bottom > innerHeight || a.top < 60) room.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }) }      // the record landing is worth seeing
  setTimeout(() => {
    if (me !== turn) return; tag.firstElementChild.style.backgroundImage = r.pic; deck.classList.add('laid'); setTimeout(() => { if (me === turn) r.d.classList.add('gone') }, 160)
    heard = false; const f = frame = document.createElement('iframe'); f.title = nw.querySelector('h3').textContent + ' on YouTube'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin'
    f.src = `${HOST}/embed/${r.li.dataset.yt}?autoplay=1&playsinline=1&rel=0&enablejsapi=1${r.li.dataset.from ? '&start=' + r.li.dataset.from : ''}&origin=${encodeURIComponent(location.origin)}`
    f.addEventListener('load', () => { let n = 0; const hi = setInterval(() => { if (heard || n++ > 20 || f !== frame) return clearInterval(hi); f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: 'room' }), HOST) }, 250) }); screen.replaceChildren(f); spin(true)
    // some phones will not start a film by themselves: then the record stops turning and the words say where to press
    ran = false; setTimeout(() => { if (me === turn && !ran && heard) { spin(false); nw.querySelector('p').textContent = 'Press play on the picture to start the song.' } }, 5000)
  }, calm ? 0 : 700)
}
addEventListener('message', e => {
  if (e.origin !== HOST || e.source !== frame?.contentWindow) return; let d; try { d = JSON.parse(e.data) } catch { return } heard = true
  const i = d.info || {}, st = d.event === 'onStateChange' ? d.info : i.playerState; if (i.duration) len = i.duration; if (i.currentTime && len) { part = i.currentTime / len; if (playing) needle() }
  if (st === 1) { if (!ran) { ran = true; if (on) nw.querySelector('p').replaceChildren(...on.li.querySelector('.by').cloneNode(true).childNodes) } spin(true) } else if (st === 0 || st === 2) { over = st === 0; spin(false) }
}); let len = 0
stop.addEventListener('click', () => on && play(on))
for (const r of recs) {
  let id = null, sx, sy, far = 0
  r.btn.addEventListener('pointerdown', e => { if (e.button || on === r || small.matches) return; id = e.pointerId; r.btn.setPointerCapture(id); sx = e.clientX; sy = e.clientY; far = 0 })
  r.btn.addEventListener('pointermove', e => { if (e.pointerId !== id) return; far = Math.max(far, Math.hypot(e.clientX - sx, e.clientY - sy)); if (far < 7) return; const o = room.getBoundingClientRect(), [px, py, pw, ph] = spot(stop), x = e.clientX - o.left, y = e.clientY - o.top; r.d.classList.add('held'); const w = spot(r.btn)[2] * 1.25; put(r, x, y, w, w); deck.classList.toggle('over', Math.hypot((x - px) / pw, (y - py) / ph) < .6) })
  const drop = e => { if (e.pointerId !== id) return; id = null; const hit = deck.classList.contains('over'); deck.classList.remove('over'); r.d.classList.remove('held'); if (far >= 7) { if (hit) play(r); else home(r, true) } }
  r.btn.addEventListener('pointerup', drop); r.btn.addEventListener('pointercancel', drop); r.btn.addEventListener('click', () => { if (far < 7) play(r); far = 0 }); r.btn.addEventListener('dragstart', e => e.preventDefault())
}
new ResizeObserver(lay).observe(room); addEventListener('load', lay); lay(); pic(0)
new IntersectionObserver(([e], o) => { if (!e.isIntersecting) return; o.disconnect(); for (const r of recs) r.d.lastChild.style.backgroundImage = r.pic; for (let i = 1; i < FRAMES; i++) pic(i) }, { rootMargin: '30% 0px' }).observe(room)
// the air in the room: smoke, the train's lamp and steam, sparks from the laboratory
const cv = room.querySelector('canvas'), g = cv.getContext('2d'); let mood = null, W, H, seen = false, lt = 0; const N = 26, bits = Array.from({ length: N }, (_, i) => ({ x: Math.random(), y: Math.random(), r: .12 + Math.random() * .2, s: .4 + Math.random(), a: i }))
const puff = document.createElement('canvas'); puff.width = puff.height = 128; { const c = puff.getContext('2d'), q = c.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(210,205,195,.5)'); q.addColorStop(1, 'rgba(210,205,195,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128) }
const air = t => {
  if (!seen) return; const dt = Math.min(.05, (t - lt) / 1000 || 0); lt = t; if (W !== room.clientWidth || H !== room.clientHeight) { W = room.clientWidth; H = room.clientHeight; cv.width = W / 2; cv.height = H / 2 } const w = cv.width, h = cv.height; g.clearRect(0, 0, w, h); const T = t / 1000
  if (mood === 'smoke' || mood === 'tide') for (const b of bits) { b.x += dt * .018 * b.s * (mood === 'tide' ? -5 : 1); b.y -= dt * .012 * b.s; if (b.x > 1.25) b.x = -.25; if (b.x < -.25) b.x = 1.25; if (b.y < -.2) b.y = 1.15; const r = b.r * w * 1.3; g.globalAlpha = (mood === 'smoke' ? .24 : .13) * (.6 + .4 * Math.sin(T * .3 + b.a)); g.drawImage(puff, b.x * w - r, b.y * h - r * .7, r * 2, r * 1.4) }
  if (mood === 'tide') { const k = (T % 9) / 9, x = (1.3 - 1.6 * k) * w, q = g.createRadialGradient(x, h * .45, 0, x, h * .45, w * .3); g.globalAlpha = Math.sin(Math.PI * k) * .3; q.addColorStop(0, '#ffe2a8'); q.addColorStop(1, 'rgba(255,220,160,0)'); g.fillStyle = q; g.fillRect(0, 0, w, h) }
  if (mood === 'odd') { const q = g.createRadialGradient(w * .7, h * .5, 0, w * .7, h * .5, w * .45); q.addColorStop(0, '#7fc4ff'); q.addColorStop(1, 'rgba(90,160,255,0)'); g.globalAlpha = .1 + .05 * Math.sin(T * 1.7) + .03 * Math.sin(T * 4.3); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#bfe4ff'; for (const b of bits) { b.y -= dt * .07 * b.s; if (b.y < -.05) { b.y = 1.05; b.x = Math.random() } g.globalAlpha = .5 * Math.sin(Math.PI * Math.min(1, Math.max(0, b.y))); g.beginPath(); g.arc((b.x + Math.sin(T + b.a) * .006) * w, b.y * h, 1 + b.s, 0, 7); g.fill() } }
  g.globalAlpha = 1; if (!calm) requestAnimationFrame(air)
}
new IntersectionObserver(([e]) => { const was = seen; seen = e.isIntersecting; if (seen && !was) requestAnimationFrame(air) }).observe(room)
// the visitor's choice of record player: silver first, walnut on request (its pictures are only fetched then)
{
  const row = deck.querySelector('.pick'), ALT = { silver: 'A silver record player', walnut: 'A walnut record player' }; let want = 'silver'
  const load = src => new Promise(ok => { const m = new Image(); m.onload = m.onerror = () => ok(m); m.src = src })
  const pick = async k => {
    if (k === want) return; want = k; const dir = k === 'walnut' ? 'a/deck/' : 'a/deck/silver/'; for (const b of row.children) b.setAttribute('aria-pressed', b.dataset.k === k)
    await Promise.all([dir + 'empty2.webp', dir + 'record2.webp', dir + 'post.webp', `${dir}arm/${String(Math.round(armAt)).padStart(2, '0')}.webp`].map(load)); if (want !== k) return
    kit = dir; pics.length = 0; drawn = -1; const base = deck.querySelector('.base'); base.src = dir + 'empty2.webp'; base.alt = ALT[k]; deck.querySelector('.wax').src = dir + 'record2.webp'; deck.querySelector('.post').src = dir + 'post.webp'; paint(true); for (let n = 0; n < FRAMES; n++) pic(n)
  }
  row.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(b.dataset.k) })
}
globalThis.__room = { get kit() { return kit },  get arm() { return [Math.round(armAt), drawn] }, get on() { return on?.k }, get playing() { return playing }, get part() { return part } }

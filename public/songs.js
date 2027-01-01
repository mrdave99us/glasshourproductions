// The film on the wall. As it comes near, YouTube starts it silently behind our still picture, so its own symbols are gone and it is loaded by the time someone presses play. It creeps at quarter speed near the right second, because any pause or jump brings the symbols back; a press gives it full speed and sound and takes the still away.
const songs = [...document.querySelectorAll('.song')], HOST = 'https://www.youtube-nocookie.com', COVER = 3300, DRIFT = 4.5, now = () => performance.now()      // COVER: how long YouTube shows its symbols after a start
const tell = (s, func, ...args) => s.frame?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), HOST)
const show = (s, on) => { if (on && !s.classList.contains('playing')) dispatchEvent(new CustomEvent('gh-play', { detail: 'film' })); s.classList.toggle('playing', on); s.classList.toggle('on', on || s.classList.contains('on')); s.querySelector('.deck').setAttribute('aria-label', (on ? 'Pause ' : 'Play ') + s.querySelector('h3').textContent) }
function build(s, sound) {
  const f = s.frame = document.createElement('iframe'), box = document.createElement('div'); s.classList.add('warm')
  f.title = s.querySelector('h3').textContent + ' on YouTube'; f.tabIndex = -1; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.referrerPolicy = 'strict-origin-when-cross-origin'
  f.src = `${HOST}/embed/${s.dataset.yt}?autoplay=1${sound ? '' : '&mute=1'}&playsinline=1&rel=0&controls=0&disablekb=1&fs=0&iv_load_policy=3&enablejsapi=1&origin=${encodeURIComponent(location.origin)}`
  f.addEventListener('load', () => { let n = 0; const hi = setInterval(() => { if (s.heard || n++ > 40) return clearInterval(hi); f.contentWindow.postMessage(JSON.stringify({ event: 'listening', id: s.dataset.k }), HOST) }, 120) })
  box.append(f); s.querySelector('.tv').append(box)
}
const reveal = s => { clearTimeout(s.wait); if (s.want && s.state === 1) s.wait = setTimeout(() => { if (s.want) s.classList.add('live') }, Math.max(s.settle - now(), COVER - (now() - s.since), 0)) }
const rest = s => { s.want = false; clearTimeout(s.wait); s.classList.remove('live'); tell(s, 'mute'); tell(s, 'setPlaybackRate', .25); if (!s.near) tell(s, 'pauseVideo'); show(s, false) }      // stays ready close to the same second, silent, under the still
function start(s) {
  for (const o of songs) if (o !== s && o.want) rest(o)
  s.want = true; s.pressed = now(); s.settle = now() + 60; show(s, true)
  if (!s.frame) build(s, true); else { tell(s, 'setPlaybackRate', 1); tell(s, 'unMute'); tell(s, 'setVolume', 100); tell(s, 'playVideo'); reveal(s) }
  const me = s.pressed; setTimeout(() => { if (s.want && s.pressed === me && s.state !== 1) s.classList.add('help') }, 4000)      // a browser that will not start sound by itself: show YouTube's own button
}
for (const s of songs) {
  s.t = 0; s.state = -1; s.since = 0; s.settle = 0; s.want = s.near = false
  s.querySelector('.deck').addEventListener('click', () => s.want ? rest(s) : start(s)); s.querySelector('.yt')?.addEventListener('click', () => { if (s.want) rest(s) })
  const idle = () => { if (s.want) return; if (s.near && !document.hidden) { if (s.frame) { tell(s, 'mute'); tell(s, 'playVideo') } else if (!navigator.connection?.saveData) build(s, false) } else tell(s, 'pauseVideo') }
  new IntersectionObserver(([e]) => { s.near = e.isIntersecting; idle() }, { rootMargin: '60% 0px' }).observe(s); document.addEventListener('visibilitychange', idle)
}
addEventListener('message', e => {
  if (e.origin !== HOST) return
  const s = songs.find(o => o.frame?.contentWindow === e.source); if (!s) return
  let d; try { d = JSON.parse(e.data) } catch { return }
  s.heard = true; const i = d.info || {}, st = d.event === 'onStateChange' ? d.info : i.playerState
  if (typeof i.currentTime === 'number') { if (s.want) { if (now() > s.pressed + 600) s.t = i.currentTime } else if (s.state === 1 && (i.currentTime > s.t + DRIFT || i.currentTime < s.t - 2) && now() - s.since > 1000) { s.since = now(); tell(s, 'seekTo', s.t, true) } }
  if (typeof st !== 'number' || st === s.state) return
  if (st === 1 && s.state !== 3 || !s.since) s.since = now(); s.state = st
  if (st === 1) { if (s.want) { s.classList.remove('help'); reveal(s) } else { tell(s, 'mute'); tell(s, 'setPlaybackRate', .25) } }
  else if (st === 0) { if (s.want) { s.t = 0; rest(s) } tell(s, 'seekTo', 0, true) }
  else if (st === 2 && s.want) { if (now() - s.pressed < 1500) { s.classList.remove('live'); s.classList.add('help') } else rest(s) }      // stopped at once: the browser refused the sound
})
addEventListener('gh-play', e => { if (e.detail !== 'film') for (const o of songs) if (o.want) rest(o) })
globalThis.__film = songs[0]

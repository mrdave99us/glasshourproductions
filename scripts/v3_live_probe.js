void (async () => {
  const L = (window.__L = []), wait = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (id) => document.getElementById(id)
  const fr = () => { const f = document.querySelector('#ttwrap iframe'); if (!f) return null; const r = f.getBoundingClientRect(), c = $('tt').getBoundingClientRect(); return { on: f.classList.contains('on'), w: Math.round(r.width), h: Math.round(r.height), left: Math.round(r.left - c.left), top: Math.round(r.top - c.top), canvasW: Math.round(c.width), canvasH: Math.round(c.height), src: f.src } }
  const snap = (label) => L.push({ label, view: __tt.view, zoom: +__tt.zoom.toFixed(3), front: __tt.front, turning: __tt.turning, mode: __v3.mode, frame: fr(), liveBtn: $('livebtn').hidden ? 'hidden' : $('livebtn').textContent, count: $('count').textContent })
  await wait(2400); snap('home, Hollywood Nights (no live)')
  document.querySelectorAll('#picker button')[2].click(); await wait(2600); snap('Blue Raven at the front')
  $('livebtn').click(); await wait(2200); snap('live on the laptop')
  document.querySelector('#deviceswitch [data-device=p]').click(); await wait(2200); snap('live on the phone')
  $('livebtn').click(); await wait(1500); snap('back to the turntable')
  const f0 = __tt.frames; await wait(900); L.push({ label: 'idle draws nothing', extra: __tt.frames - f0 })
})()

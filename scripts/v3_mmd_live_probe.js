void (async () => {
  const L = (window.__L = []), wait = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (id) => document.getElementById(id)
  const fr = () => { const f = document.querySelector('#ttwrap iframe'); if (!f) return null; const r = f.getBoundingClientRect(); return { on: f.classList.contains('on'), w: Math.round(r.width), h: Math.round(r.height), src: f.src } }
  const snap = (label) => L.push({ label, front: __tt.front, mode: __v3.mode, frame: fr(), liveBtn: $('livebtn').textContent })
  await wait(2400)
  document.querySelectorAll('#picker button')[1].click(); await wait(2800); snap('Magical Mystery Doors at the front')
  $('livebtn').click(); await wait(7000); snap('live on the laptop')
})()

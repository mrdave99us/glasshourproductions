void (async () => {
  const L = (window.__L = []), wait = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (id) => document.getElementById(id), c = $('tt')
  const snap = (label) => L.push({ label, front: __tt.front, angle: +__tt.angle.toFixed(3), turning: __tt.turning, site: __v3.site, at: { ...__v3.at },
    picked: [...document.querySelectorAll('#picker button')].findIndex((b) => b.getAttribute('aria-selected') === 'true'), count: $('count').textContent, visit: $('visit').href, frames: __tt.frames })
  await wait(2600); snap('arrived')
  $('next').click(); await wait(700); $('next').click(); await wait(700); snap('next x2')
  const f0 = __tt.frames; await wait(1200); L.push({ label: 'idle draws nothing', extraFrames: __tt.frames - f0 })
  document.querySelectorAll('#picker button')[4].click(); await wait(300); snap('mid turn to Lost In Paris'); await wait(2600); snap('at Lost In Paris')
  const r = c.getBoundingClientRect(), y = r.top + r.height / 2, P = (type, x) => c.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 7, bubbles: true }))
  P('pointerdown', r.left + r.width * 0.7); for (let i = 1; i <= 10; i++) { P('pointermove', r.left + r.width * (0.7 - 0.045 * i)); await wait(30) }
  snap('dragging left'); P('pointerup', r.left + r.width * 0.25); await wait(2200); snap('after drag left (next site)')
  P('pointerdown', r.left + r.width * 0.5); P('pointermove', r.left + r.width * 0.5 + 3); P('pointerup', r.left + r.width * 0.5 + 3); await wait(400); snap('a click does not turn it')
  L.push({ label: 'done' })
})()

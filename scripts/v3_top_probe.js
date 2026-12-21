void (async () => {
  const L = (window.__L = []), wait = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (id) => document.getElementById(id)
  const ink = () => { const r = document.querySelector('.picker .ink').getBoundingClientRect(), b = document.querySelector('#picker [aria-selected=true]').getBoundingClientRect(); return { inkLeft: Math.round(r.left), inkW: Math.round(r.width), nameLeft: Math.round(b.left), nameW: Math.round(b.width) } }
  const h = () => { const cs = [...document.querySelectorAll('.hero h1 .ch')]; return { letters: cs.length, label: document.querySelector('.hero h1').getAttribute('aria-label'), max: Math.max(...cs.map((c) => +(c.style.getPropertyValue('--w') || 300))) } }
  await wait(3200); L.push({ label: 'at rest', ...ink(), ...h(), mark: document.querySelector('.mark svg').style.transform })
  const r = document.querySelector('.hero h1').getBoundingClientRect()
  dispatchEvent(new PointerEvent('pointermove', { clientX: r.left + r.width * 0.75, clientY: r.top + r.height / 2 })); await wait(500)
  L.push({ label: 'pointer over the headline', ...h() })
  document.documentElement.dispatchEvent(new PointerEvent('pointerleave')); await wait(600); L.push({ label: 'pointer gone', ...h() })
  document.querySelectorAll('#picker button')[3].click(); await wait(2800); L.push({ label: 'Wide Awake', ...ink(), mark: document.querySelector('.mark svg').style.transform, sub: document.querySelector('.hero p').textContent })
})()

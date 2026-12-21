(async () => {
  const L = (window.__L = []), wait = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (id) => document.getElementById(id)
  const names = [...document.querySelectorAll('#picker button')].map((b) => b.textContent.trim().slice(0, 14)); L.push(names.join(' | '))
  await wait(2000)
  document.querySelectorAll('#picker button')[window.__pick ?? 4].click(); await wait(2800)
  $('livebtn').click()
  if (window.__phone) { await wait(300); document.querySelector('#deviceswitch [data-device=p]').click() }
  await wait(120); L.push('loading label: ' + document.querySelector('.stagewrap').classList.contains('loading') + ' "' + $('liveload').textContent + '"')
  await wait(window.__w || 5000)
  const f = document.querySelector('#ttwrap iframe')
  L.push('d=' + getComputedStyle(document.documentElement).getPropertyValue('--d') + ' scrollY=' + Math.round(scrollY) + ' on=' + f.classList.contains('on') + ' loading=' + document.querySelector('.stagewrap').classList.contains('loading') + ' src=' + f.src)
})()

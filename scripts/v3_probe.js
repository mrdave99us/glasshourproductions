void (async () => {
  const L = (window.__L = []), wait = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (id) => document.getElementById(id)
  const snap = (label) => L.push({ label, site: __v3.site, at: { ...__v3.at }, mode: __v3.mode,
    topD: Math.round($('reel-d').scrollTop), hD: $('reel-d').clientHeight, topP: Math.round($('reel-p').scrollTop), hP: $('reel-p').clientHeight,
    count: $('count').textContent, liveHidden: $('livebtn').hidden, liveShown: getComputedStyle($('livebtn')).display,
    prevOff: $('prev').disabled, nextOff: $('next').disabled, frames: document.querySelectorAll('.screen iframe').length,
    imgsD: $('reel-d').children.length, imgsP: $('reel-p').children.length, visit: $('visit').href })
  snap('start')
  $('next').click(); await wait(1300); $('next').click(); await wait(1300); snap('next x2')
  $('reel-d').scrollTo({ top: 5 * $('reel-d').clientHeight }); await wait(1500); snap('visitor scrolls desktop to screen 6')
  $('reel-p').scrollTo({ top: 15 * $('reel-p').clientHeight }); await wait(1500); snap('visitor scrolls phone to its last screen')
  document.querySelectorAll('#picker button')[2].click(); await wait(900); snap('choose Blue Raven')
  $('livebtn').click(); await wait(400); snap('live on')
  L.push({ label: 'live scale', d: document.querySelector('.monitor iframe')?.style.transform, p: document.querySelector('.phone iframe')?.style.transform })
  $('livebtn').click(); await wait(300); snap('live off')
  $('fullbtn').click(); await wait(300)
  L.push({ label: 'full page', open: $('full').open, title: $('fulltitle').textContent, d: $('full-d').children.length, p: $('full-p').children.length })
  $('fullclose').click(); await wait(200); L.push({ label: 'full closed', open: $('full').open })
  document.querySelectorAll('#picker button')[3].click(); await wait(900); snap('choose Wide Awake')
  document.querySelectorAll('#picker button')[5].click(); await wait(900); snap('choose Go Go Gadjet')
  L.push({ label: 'done' })
})()

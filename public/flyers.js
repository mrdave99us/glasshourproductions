// Flyers: the moving ones run silently while they are on screen; a press opens any of them large (a still one shows as the large film's picture).
const box = document.querySelector('.flyers'), big = document.querySelector('#flyer')
if (box) {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, all = [...box.querySelectorAll('video')], film = big.querySelector('video'); let seen = false
  const run = () => { for (const v of all) if (seen && !calm && !big.open) { if (!v.src) v.src = v.dataset.src; v.muted = true; v.play().catch(() => 0) } else v.pause() }
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; run() }, { threshold: .15 }).observe(box)
  for (const b of box.querySelectorAll('button')) b.addEventListener('click', () => {
    const v = b.firstElementChild, moves = v.dataset.src
    film.poster = v.poster || v.src; if (moves) film.src = moves; film.muted = true; big.setAttribute('aria-label', b.getAttribute('aria-label').replace('Open the flyer: ', '')); film.controls = calm && !!moves; big.showModal(); run(); if (!calm && moves) film.play().catch(() => 0)
  })
  big.addEventListener('click', e => { if (e.target !== film || !calm) big.close() }); big.addEventListener('close', () => { film.pause(); film.removeAttribute('src'); film.load(); run() })
}

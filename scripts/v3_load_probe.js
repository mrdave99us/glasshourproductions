void (async () => {
  const L = (window.__L = []), sites = [...new Set(__sitesForProbe)]
  for (const [name, url] of sites) for (const [key, w, h] of [['laptop', 1440, 900], ['phone', 390, 844]]) {
    const f = document.createElement('iframe'); f.width = w; f.height = h
    f.style.cssText = `position:fixed;left:0;top:0;width:${w}px;height:${h}px;opacity:.01;pointer-events:none;z-index:99`
    const t0 = performance.now()
    const ms = await new Promise((r) => { f.onload = () => r(Math.round(performance.now() - t0)); setTimeout(() => r(-1), 30000); f.src = url; document.body.append(f) })
    L.push(`${name} ${key} ${ms}`); f.remove(); await new Promise((r) => setTimeout(r, 400))
  }
  L.push('END')
})()

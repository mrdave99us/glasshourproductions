// The turntable: six laptop and phone pairs standing on one round platter, in real 3D.
// Choosing a site swings its station to the front; lids lift and phones turn to face you as they arrive.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { makeDevices, LAPTOP_SCREEN, PHONE_SCREEN } from './devices.js'
import { framePaths, stationAngle, stationStep, nearestStation, shortestTurn, wakeAt, lidAngle } from './sites.js'

const R = 50                                 // platter radius to the middle of a station
const SIZE = { d: [1280, 800], p: [390, 844] }
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export function createTurntable(canvas, { sites, counts, onSelect, onLive, onTurn }) {
  const n = sites.length, step = stationStep(n)
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2))
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.NeutralToneMapping
  renderer.toneMappingExposure = 1.0
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(0xffffff, 100, 200)
  const pmrem = new THREE.PMREMGenerator(renderer)
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture
  scene.environmentIntensity = 0.88
  const camera = new THREE.PerspectiveCamera(30, 1.6, 10, 600)

  const sun = new THREE.DirectionalLight(0xffffff, 2.2)
  sun.position.set(-34, 90, R + 46)
  sun.target.position.set(0, 0, R)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -80, right: 80, top: 60, bottom: -70, near: 10, far: 240 })
  sun.shadow.radius = 7; sun.shadow.bias = -0.0004
  scene.add(sun, sun.target)

  const maxAniso = renderer.capabilities.getMaxAnisotropy()
  const devices = makeDevices(maxAniso)

  const TW = 48, TH = 30
  const tiny = Object.assign(document.createElement('canvas'), { width: TW, height: TH }).getContext('2d', { willReadFrequently: true })
  tiny.imageSmoothingQuality = 'high'
  // lights out: the room goes dark and the screens are the only light left
  const glow = new THREE.PointLight(0xffffff, 0, 0, 1.6); scene.add(glow)
  const DAY = [255, 255, 255], NIGHT = [8, 9, 11]
  let dark = 0
  function light() {
    const k = 1 - dark
    sun.intensity = 2.2 * k * k
    scene.environmentIntensity = 0.88 * (0.05 + 0.95 * k * k)
    shade.material.opacity = 0.2 * k
    scene.fog.color.setRGB(...DAY.map((c, i) => (c + (NIGHT[i] - c) * dark) / 255), THREE.SRGBColorSpace)
    glow.intensity = 0
    if (dark <= 0.01) return
    platter.updateMatrixWorld(true)
    const s = stations[state.front], g = s.glow || [1, 1, 1], top = Math.max(0.25, ...g)
    state.glow = g.map((v) => Math.round(v / top * 255))
    s.scr.getWorldPosition(glow.position); s.scr.getWorldDirection(tmp); glow.position.addScaledVector(tmp, 7)
    glow.color.setRGB(g[0] / top, g[1] / top, g[2] / top, THREE.SRGBColorSpace)
    glow.intensity = 520 * dark * dark * Math.max(0, Math.min(1, parts[state.front].x))
  }

  // The colour a screen throws on the desk. It used to be one
  // sample from the middle of the screen, which on that page is a brown jacket. Now it is the average of the whole screen,
  // the lower rows counting most because they are nearest the keys, with the colour strengthened so it reads like the page.
  function screenColour(canvas) {
    tiny.drawImage(canvas, 0, 0, TW, TH)
    const px = tiny.getImageData(0, 0, TW, TH).data
    let r = 0, g = 0, b = 0, n = 0
    for (let y = 0; y < TH; y++) {
      const w = 0.5 + y / TH
      for (let x = 0; x < TW; x++) { const i = (y * TW + x) * 4; r += px[i] * w; g += px[i + 1] * w; b += px[i + 2] * w; n += w * 255 }
    }
    r /= n; g /= n; b /= n
    const m = (r + g + b) / 3, boost = 1.5
    return [r, g, b].map((v) => Math.max(0, Math.min(1, m + (v - m) * boost)))
  }

  // ---- screens are canvases, so a new capture can slide in the way a page scrolls
  const images = new Map()
  function image(src) {
    if (!images.has(src)) {
      const im = new Image(); im.decoding = 'async'
      const rec = { im, ready: false }
      im.onload = () => { rec.ready = true; stations.forEach((s) => ['d', 'p'].forEach((k) => s.uses(k, src) && draw(s, k))); wake() }
      im.src = src
      images.set(src, rec)
    }
    return images.get(src)
  }
  function makeScreen(view) {
    const c = document.createElement('canvas'); [c.width, c.height] = SIZE[view]
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = maxAniso
    return { c, g: c.getContext('2d'), tex, at: 0, from: 0, t0: -1, mat: new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }) }
  }
  function draw(s, view, now = performance.now()) {
    const sc = s.screen[view], [w, h] = SIZE[view], g = sc.g
    const sliding = sc.t0 >= 0, t = sliding ? Math.min(1, (now - sc.t0) / 460) : 1, k = ease(t)
    const dir = Math.sign(sc.at - sc.from) || 1
    g.save()
    g.fillStyle = '#08080a'; g.fillRect(0, 0, w, h); g.beginPath(); g.roundRect(0, 0, w, h, view === 'p' ? 50 : 12); g.clip()      // real screens have round corners
    g.fillStyle = '#101114'; g.fillRect(0, 0, w, h)
    const put = (i, y) => { const rec = image(s.paths[view][i]); if (rec.ready) g.drawImage(rec.im, 0, y, w, h) }
    if (t < 1) put(sc.from, -dir * k * h)
    put(sc.at, dir * (1 - k) * h)
    g.restore()
    sc.tex.needsUpdate = true
    if (view === 'd') {                          // remember the screen's overall colour: in the dark it is the light on the desk
      s.glow = screenColour(sc.c)
    }
    if (sliding && t >= 1) sc.t0 = -1
    return sliding && t < 1
  }

  // ---- the platter and its stations
  const platter = new THREE.Group(); scene.add(platter)
  // No visible platter: the sites turn on nothing,
  // and only their soft shadows say there is a floor.
  const shade = new THREE.Mesh(new THREE.CircleGeometry(R + 60, 96), new THREE.ShadowMaterial({ opacity: 0.2 }))
  shade.rotation.x = -Math.PI / 2; shade.receiveShadow = true
  platter.add(shade)

  const stations = sites.map((site, i) => {
    const g = new THREE.Group()
    const a = stationAngle(i, n)
    g.position.set(Math.sin(a) * R, 0, Math.cos(a) * R); g.rotation.y = a
    const s = { site, g, screen: { d: makeScreen('d'), p: makeScreen('p') },
      paths: { d: framePaths(site.slug, 'd', counts[site.slug].d), p: framePaths(site.slug, 'p', counts[site.slug].p) },
      uses(view, src) { const sc = this.screen[view]; return this.paths[view][sc.at] === src || this.paths[view][sc.from] === src } }

    const lap = devices.laptop(s.screen.d.mat), ph = devices.phone(s.screen.p.mat)
    const laptop = lap.group, phone = ph.group, { lid, scr } = lap, { lean, ps } = ph
    laptop.position.set(-4.1, 0, -1); laptop.rotation.y = 0.06
    phone.position.set(16.3, 0, 7.6); phone.rotation.y = -0.2       // close in beside the laptop's front corner
    g.add(laptop, phone); platter.add(g)
    Object.assign(s, { lid, laptop, phone, lean, scr, ps })
    return s
  })
  stations.forEach((s) => { draw(s, 'd'); draw(s, 'p') })

  // ---- motion: the platter's angle rides a spring (push off, slight overshoot, settle),
  // and every lid and phone rides a softer spring of its own, so they open a beat after arriving.
  const state = { angle: -step, target: 0, front: 0, turning: true, dragging: false, frames: 0, view: 'home', zoom: 0, mode: 'spin', phase: 'rest' }
  const K = 21, C = 6.3, LK = 34, LC = 7.6
  const parts = stations.map(() => ({ x: 0, v: 0 }))
  const home = { wide: 80, close: 60, rest: 0 }      // pulled back while it turns, pushed in once a site has landed
  const pa = new THREE.Vector3(), pb = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion()
  const c0 = new THREE.Vector3(), nrm = new THREE.Vector3(), up = new THREE.Vector3(), right = new THREE.Vector3(), tmp = new THREE.Vector3()
  const HALF = Math.tan(THREE.MathUtils.degToRad(15))
  // the other way to change sites ('drop'): the pair sinks into the floor and the next one falls in from above
  const drop = { t0: 0, shown: 0, l: { y: 0, v: 0, hit: true }, p: { y: 0, v: 0, hit: true } }
  const floor = [new THREE.Plane(new THREE.Vector3(0, 1, 0), 0.02)]
  const fall = (o, dt) => {
    if (o.hit && o.v === 0) return false
    o.v -= 300 * dt; o.y += o.v * dt
    if (o.y <= 0) { o.y = 0; o.hit = true; o.v = Math.abs(o.v) > 28 ? -o.v * 0.2 : 0 }
    return true
  }
  let vel = 0, raf = 0, visible = true, last = 0, zoomT0 = -1, zoomFrom = 0, zoomTo = 0, liveView = 'd', rectSent = false

  function pose() {
    platter.rotation.y = -state.angle
    stations.forEach((s, i) => {
      const w = Math.max(0, Math.min(1.15, parts[i].x))
      s.lid.rotation.x = -lidAngle(w)
      s.lean.rotation.x = -(0.2 + (1 - w) * 1.05)
      const mine = state.mode === 'drop' && i === drop.shown
      s.g.visible = state.mode === 'spin' || mine
      s.laptop.position.y = mine ? drop.l.y : 0
      s.phone.position.y = mine ? drop.p.y : 0
    })
  }

  function aim() {
    // the resting view, with a little drift against the turn
    const drift = Math.max(-7, Math.min(7, -vel * 4.5))
    camera.up.set(0, 1, 0)
    const r = home.rest * home.rest * (3 - 2 * home.rest), dist = home.wide + (home.close - home.wide) * r
    // landed, the camera comes down and in, so the screen fills the picture and the base foreshortens
    camera.position.set(drift, 9 + dist * (0.22 - 0.135 * r), R + dist + Math.abs(vel) * 2.2)
    camera.lookAt(drift * 0.35, 7.4 + 1.05 * r, R)
    scene.fog.near = dist + 2; scene.fog.far = dist + 96 - 44 * r      // the waiting ones fade back further once a site has landed
    if (state.zoom <= 0) return null
    pa.copy(camera.position); qa.copy(camera.quaternion)
    // the live view: square on to the screen at the front, close enough for it to fill the picture
    platter.updateMatrixWorld(true)
    const s = stations[state.front], mesh = liveView === 'd' ? s.scr : s.ps
    const [sw, sh] = liveView === 'd' ? LAPTOP_SCREEN : PHONE_SCREEN
    mesh.getWorldPosition(c0); mesh.getWorldDirection(nrm)
    right.setFromMatrixColumn(mesh.matrixWorld, 0).normalize(); up.setFromMatrixColumn(mesh.matrixWorld, 1).normalize()
    const d = Math.max(sh / 2 / (HALF * 0.9), sw / 2 / (HALF * camera.aspect * 0.92))
    camera.position.copy(c0).addScaledVector(nrm, d); camera.up.copy(up); camera.lookAt(c0)
    pb.copy(camera.position); qb.copy(camera.quaternion)
    camera.position.lerpVectors(pa, pb, state.zoom); camera.quaternion.slerpQuaternions(qa, qb, state.zoom)
    return { sw, sh }
  }

  function screenRect({ sw, sh }) {
    const w = canvas.clientWidth, h = canvas.clientHeight
    const px = (sx, sy) => { tmp.copy(c0).addScaledVector(right, sx * sw / 2).addScaledVector(up, sy * sh / 2).project(camera); return [(tmp.x + 1) / 2 * w, (1 - tmp.y) / 2 * h] }
    const [x0, y0] = px(-1, 1), [x1, y1] = px(1, -1)
    return { left: x0, top: y0, width: x1 - x0, height: y1 - y0 }
  }

  function frame(now) {
    raf = 0
    const dt = last ? Math.min(0.034, (now - last) / 1000) : 0.016
    last = now
    let busy = false
    let landed = 0
    if (state.mode === 'drop') {
      const el = (now - drop.t0) / 1000
      if (state.phase === 'sink') {
        const dip = (t) => { const k = Math.max(0, Math.min(1, t)); return -46 * k * k * k }
        drop.l.y = dip(el / 0.55); drop.p.y = dip((el - 0.12) / 0.55)
        if (el >= 0.7) {                                     // gone: bring the next pair in, high above
          state.angle = state.target; vel = 0; drop.shown = state.front; parts[drop.shown].x = 0; parts[drop.shown].v = 0
          Object.assign(drop.l, { y: 58, v: -30, hit: false }); Object.assign(drop.p, { y: 58, v: -30, hit: false })
          state.phase = 'fall'; drop.t0 = now
        }
        busy = true
      } else if (state.phase === 'fall') {
        const a = fall(drop.l, dt), b = el > 0.16 ? fall(drop.p, dt) : true
        if (a || b) busy = true; else { state.phase = 'rest'; state.turning = false }
      }
      landed = state.phase === 'rest' ? 1 : 0
      const p = parts[drop.shown], goal = state.phase !== 'sink' && drop.l.hit ? 1 : 0
      p.v += ((goal - p.x) * LK - p.v * LC) * dt; p.x += p.v * dt
      if (Math.abs(goal - p.x) > 0.0006 || Math.abs(p.v) > 0.004) busy = true; else { p.x = goal; p.v = 0 }
    } else {
      if (!state.dragging) {
        for (let k = 0; k < 2; k++) { vel += ((state.target - state.angle) * K - vel * C) * (dt / 2); state.angle += vel * (dt / 2) }
        if (Math.abs(state.target - state.angle) < 0.0004 && Math.abs(vel) < 0.003) { state.angle = state.target; vel = 0; state.turning = false } else busy = true
      }
      stations.forEach((s, i) => {
        const p = parts[i], goal = Math.pow(wakeAt(state.angle, i, n), 2.6)
        p.v += ((goal - p.x) * LK - p.v * LC) * dt; p.x += p.v * dt
        if (Math.abs(goal - p.x) > 0.0006 || Math.abs(p.v) > 0.004) busy = true; else { p.x = goal; p.v = 0 }
      })
      landed = !state.dragging && Math.abs(state.target - state.angle) < 0.03 && Math.abs(vel) < 0.08 ? 1 : 0
    }
    home.rest += (landed - home.rest) * Math.min(1, dt * (landed ? 2.6 : 5))
    if (Math.abs(landed - home.rest) > 0.002) busy = true; else home.rest = landed
    if (zoomT0 >= 0) {
      const t = Math.min(1, (now - zoomT0) / 950)
      state.zoom = zoomFrom + (zoomTo - zoomFrom) * ease(t)
      if (t >= 1) zoomT0 = -1; else busy = true
    }
    for (const s of stations) for (const k of ['d', 'p']) if (s.screen[k].t0 >= 0 && draw(s, k, now)) busy = true
    pose()
    light()
    const live = aim()
    renderer.render(scene, camera)
    state.frames++
    onTurn?.(state.angle)
    if (live && state.zoom >= 0.999 && !busy) { onLive?.(screenRect(live), liveView); rectSent = true }
    else if (rectSent) { onLive?.(null, liveView); rectSent = false }
    if ((busy || state.dragging) && visible) wake(); else last = 0
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame) }

  function turnTo(index) {
    state.front = index; state.target = shortestTurn(state.angle, index, n); state.turning = true
    if (state.mode === 'drop' && (index !== drop.shown || state.phase !== 'rest') && state.phase !== 'sink') { state.phase = 'sink'; drop.t0 = performance.now() }
    wake()
  }
  // 'spin' is the turntable; 'drop' sinks the pair into the floor and lets the next fall in from above
  function setMode(mode) {
    state.mode = mode; state.phase = 'rest'; state.angle = state.target; vel = 0
    drop.shown = state.front; Object.assign(drop.l, { y: 0, v: 0, hit: true }); Object.assign(drop.p, { y: 0, v: 0, hit: true })
    renderer.clippingPlanes = mode === 'drop' ? floor : []
    wake()
  }
  function showFrame(index, view, i, instant = false) {
    const sc = stations[index].screen[view]
    if (sc.at === i && !instant) return
    sc.from = sc.at; sc.at = i; sc.t0 = instant ? -1 : performance.now()
    image(stations[index].paths[view][i])
    draw(stations[index], view); wake()
  }
  // 'home' is the platter; 'd' or 'p' pushes the camera in on the laptop or the phone at the front
  function setDark(d) { d = Math.max(0, Math.min(1, d)); if (Math.abs(d - dark) < 0.002) return; dark = d; state.dark = d; wake() }
  function setView(view) {
    if (view !== 'home' && state.view !== 'home' && view !== liveView) state.zoom = 0.3      // step back, then in on the other one
    if (view !== 'home') liveView = view
    state.view = view
    zoomFrom = state.zoom; zoomTo = view === 'home' ? 0 : 1; zoomT0 = performance.now()
    wake()
  }

  // ---- grab the platter and spin it
  let drag = null
  canvas.addEventListener('pointerdown', (e) => {
    if (state.view !== 'home' || state.mode !== 'spin') return
    drag = { x: e.clientX, a: state.angle, moved: 0, lastA: state.angle, lastT: e.timeStamp }
    try { canvas.setPointerCapture(e.pointerId) } catch { /* a pointer that is already gone */ }
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return
    const dx = e.clientX - drag.x
    drag.moved = Math.max(drag.moved, Math.abs(dx))
    if (drag.moved < 6) return
    state.dragging = true; canvas.classList.add('grabbing')
    state.angle = drag.a - dx * (step / Math.min(canvas.clientWidth * 0.5, 620))
    const dtm = Math.max(1, e.timeStamp - drag.lastT) / 1000
    vel = vel * 0.5 + ((state.angle - drag.lastA) / dtm) * 0.5              // the hand's speed carries into the spin
    drag.lastA = state.angle; drag.lastT = e.timeStamp
    wake()
  })
  const release = () => {
    if (!drag) return
    drag = null
    canvas.classList.remove('grabbing')
    if (!state.dragging) return
    state.dragging = false
    vel = Math.max(-9, Math.min(9, vel))
    const index = nearestStation(state.angle + vel * 0.15, n)
    turnTo(index)
    onSelect?.(index)
  }
  canvas.addEventListener('pointerup', release)
  canvas.addEventListener('pointercancel', release)

  // ---- fit the camera so the front pair fills the picture at any shape
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    const across = (camera.aspect < 1.4 ? 24.5 : 27) / (HALF * camera.aspect)
    home.wide = Math.max(across, 17.5 / HALF) * 1.16
    home.close = Math.max(across * (camera.aspect < 1.4 ? 1.04 : 0.9), 12.2 / HALF)
    camera.updateProjectionMatrix()
    wake()
  }
  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake() }).observe(canvas)
  resize(); pose()
  turnTo(0)                                    // arrive with one turn of the platter

  return { state, turnTo, showFrame, setView, setMode, setDark, stations }
}

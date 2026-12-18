// The turntable: six laptop and phone pairs standing on one round platter, in real 3D.
// Choosing a site swings its station to the front; lids lift and phones turn to face you as they arrive.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { framePaths, stationAngle, stationStep, nearestStation, shortestTurn, wakeAt, lidAngle } from './sites.js'

const R = 50                                 // platter radius to the middle of a station
const SIZE = { d: [1280, 800], p: [390, 844] }
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export function createTurntable(canvas, { sites, counts, onSelect, onLive }) {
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
  const camera = new THREE.PerspectiveCamera(30, 1.6, 10, 600)

  const sun = new THREE.DirectionalLight(0xffffff, 2.2)
  sun.position.set(-34, 90, R + 46)
  sun.target.position.set(0, 0, R)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  Object.assign(sun.shadow.camera, { left: -80, right: 80, top: 60, bottom: -70, near: 10, far: 240 })
  sun.shadow.radius = 7; sun.shadow.bias = -0.0004
  scene.add(sun, sun.target)

  // ---- materials
  const alu = new THREE.MeshStandardMaterial({ color: 0xc9ccd2, metalness: 1, roughness: 0.34 })
  const glass = new THREE.MeshBasicMaterial({ color: 0x0a0a0c })      // the black surround of a screen: it must stay black in any light
  const titan = new THREE.MeshStandardMaterial({ color: 0x2b2d31, metalness: 1, roughness: 0.3 })
  const rubber = new THREE.MeshStandardMaterial({ color: 0x1b1c1f, metalness: 0, roughness: 0.8 })
  const maxAniso = renderer.capabilities.getMaxAnisotropy()

  // the top of the laptop base: the well, the rows of caps and the trackpad, drawn once
  function deckTexture() {
    const c = document.createElement('canvas'); c.width = 1280; c.height = 880
    const g = c.getContext('2d')
    g.fillStyle = '#c6c9ce'; g.fillRect(0, 0, c.width, c.height)
    const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill() }
    g.fillStyle = '#17181b'; rr(92, 70, 1096, 420, 14)
    const rows = [14, 14, 14, 13, 12], ch = 62, gap = 10
    rows.forEach((caps, r) => {
      const cw = (1076 - gap * (caps - 1)) / caps
      for (let k = 0; k < caps; k++) { g.fillStyle = '#26282c'; rr(102 + k * (cw + gap), 80 + r * (ch + gap), cw, ch, 9) }
    })
    g.fillStyle = '#26282c'
    let x = 102
    for (const w of [80, 80, 80, 96, 410, 96, 80]) { rr(x, 80 + 5 * (ch + gap), w, ch - 14, 9); x += w + gap }
    g.fillStyle = '#bfc2c8'; rr(430, 540, 420, 280, 16)
    g.strokeStyle = 'rgba(0,0,0,.14)'; g.lineWidth = 2; g.beginPath(); g.roundRect(430, 540, 420, 280, 16); g.stroke()
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso
    return t
  }
  const deck = new THREE.MeshStandardMaterial({ map: deckTexture(), metalness: 0.75, roughness: 0.42 })

  // ---- shared shapes
  const baseGeo = new RoundedBoxGeometry(32, 1.1, 22, 4, 0.5)
  const lidGeo = new RoundedBoxGeometry(32, 0.45, 21.6, 4, 0.22)
  const deckGeo = new THREE.PlaneGeometry(31.2, 21.2)
  const bezelGeo = new THREE.PlaneGeometry(31.3, 20.9)
  const screenGeo = new THREE.PlaneGeometry(30.2, 18.875)
  const phoneGeo = new RoundedBoxGeometry(7.4, 15.3, 0.82, 5, 0.4)
  const phoneGlassGeo = new THREE.PlaneGeometry(7.0, 14.9)
  const phoneScreenGeo = new THREE.PlaneGeometry(6.62, 14.33)
  const dockGeo = new RoundedBoxGeometry(8.6, 0.44, 5.4, 3, 0.2)
  const lensGeo = new THREE.CylinderGeometry(0.72, 0.72, 0.16, 28)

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
    if (view === 'p') { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.beginPath(); g.roundRect(0, 0, w, h, 34); g.clip() }
    g.fillStyle = '#101114'; g.fillRect(0, 0, w, h)
    const put = (i, y) => { const rec = image(s.paths[view][i]); if (rec.ready) g.drawImage(rec.im, 0, y, w, h) }
    if (t < 1) put(sc.from, -dir * k * h)
    put(sc.at, dir * (1 - k) * h)
    g.restore()
    sc.tex.needsUpdate = true
    if (sliding && t >= 1) sc.t0 = -1
    return sliding && t < 1
  }

  // ---- the platter and its stations
  const platter = new THREE.Group(); scene.add(platter)
  // No visible platter (Paul, Dec 17: no grey lip, "just spun like some alien thing"): the sites turn on nothing,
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

    const laptop = new THREE.Group(); laptop.position.set(-5.5, 0, -1); laptop.rotation.y = 0.06
    const base = new THREE.Mesh(baseGeo, alu); base.position.y = 0.55; base.castShadow = true
    const keys = new THREE.Mesh(deckGeo, deck); keys.rotation.x = -Math.PI / 2; keys.position.y = 1.13
    const lid = new THREE.Group(); lid.position.set(0, 1.12, -10.8)
    const shell = new THREE.Mesh(lidGeo, alu); shell.position.set(0, 0.225, 10.8); shell.castShadow = true
    const bezel = new THREE.Mesh(bezelGeo, glass); bezel.rotation.x = Math.PI / 2; bezel.position.set(0, -0.03, 10.8)
    const scr = new THREE.Mesh(screenGeo, s.screen.d.mat); scr.rotation.x = Math.PI / 2; scr.position.set(0, -0.055, 11.1)
    lid.add(shell, bezel, scr); laptop.add(base, keys, lid)

    const phone = new THREE.Group(); phone.position.set(17.4, 0, 5.5); phone.rotation.y = -0.2
    const dock = new THREE.Mesh(dockGeo, alu); dock.position.set(0, 0.22, -1.1); dock.castShadow = true
    const lean = new THREE.Group(); lean.position.set(0, 0.44, 0); phone.add(dock, lean)
    const body = new THREE.Mesh(phoneGeo, titan); body.position.y = 7.65; body.castShadow = true
    const pg = new THREE.Mesh(phoneGlassGeo, glass); pg.position.set(0, 7.65, 0.43)
    const ps = new THREE.Mesh(phoneScreenGeo, s.screen.p.mat); ps.position.set(0, 7.65, 0.455)
    const back = new THREE.Mesh(phoneGlassGeo, rubber); back.rotation.y = Math.PI; back.position.set(0, 7.65, -0.43)
    const lens = new THREE.Mesh(lensGeo, glass); lens.rotation.x = Math.PI / 2; lens.position.set(-1.9, 13.2, -0.5)
    const lens2 = lens.clone(); lens2.position.set(-1.9, 11.3, -0.5)
    lean.add(body, pg, ps, back, lens, lens2)

    g.add(laptop, phone); platter.add(g)
    Object.assign(s, { lid, phone, lean, scr, ps })
    return s
  })
  stations.forEach((s) => { draw(s, 'd'); draw(s, 'p') })

  // ---- motion: the platter's angle rides a spring (push off, slight overshoot, settle),
  // and every lid and phone rides a softer spring of its own, so they open a beat after arriving.
  const state = { angle: -step, target: 0, front: 0, turning: true, dragging: false, frames: 0, view: 'home', zoom: 0 }
  const K = 21, C = 6.3, LK = 34, LC = 7.6
  const parts = stations.map(() => ({ x: 0, v: 0 }))
  const home = { wide: 80, close: 60, rest: 0 }      // pulled back while it turns, pushed in once a site has landed
  const pa = new THREE.Vector3(), pb = new THREE.Vector3(), qa = new THREE.Quaternion(), qb = new THREE.Quaternion()
  const c0 = new THREE.Vector3(), nrm = new THREE.Vector3(), up = new THREE.Vector3(), right = new THREE.Vector3(), tmp = new THREE.Vector3()
  const HALF = Math.tan(THREE.MathUtils.degToRad(15))
  let vel = 0, raf = 0, visible = true, last = 0, zoomT0 = -1, zoomFrom = 0, zoomTo = 0, liveView = 'd', rectSent = false

  function pose() {
    platter.rotation.y = -state.angle
    stations.forEach((s, i) => {
      const w = Math.max(0, Math.min(1.15, parts[i].x))
      s.lid.rotation.x = -lidAngle(w)
      s.lean.rotation.x = -(0.2 + (1 - w) * 1.05)
    })
  }

  function aim() {
    // the resting view, with a little drift against the turn
    const drift = Math.max(-7, Math.min(7, -vel * 4.5))
    camera.up.set(0, 1, 0)
    const r = home.rest * home.rest * (3 - 2 * home.rest), dist = home.wide + (home.close - home.wide) * r
    camera.position.set(drift, 9 + dist * 0.22, R + dist + Math.abs(vel) * 2.2)
    camera.lookAt(drift * 0.35, 7.4 + 1.9 * r, R)
    scene.fog.near = dist + 6; scene.fog.far = dist + 112
    if (state.zoom <= 0) return null
    pa.copy(camera.position); qa.copy(camera.quaternion)
    // the live view: square on to the screen at the front, close enough for it to fill the picture
    platter.updateMatrixWorld(true)
    const s = stations[state.front], mesh = liveView === 'd' ? s.scr : s.ps
    const [sw, sh] = liveView === 'd' ? [30.2, 18.875] : [6.62, 14.33]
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
    if (!state.dragging) {
      for (let k = 0; k < 2; k++) { vel += ((state.target - state.angle) * K - vel * C) * (dt / 2); state.angle += vel * (dt / 2) }
      if (Math.abs(state.target - state.angle) < 0.0004 && Math.abs(vel) < 0.003) { state.angle = state.target; vel = 0; state.turning = false } else busy = true
    }
    stations.forEach((s, i) => {
      const p = parts[i], goal = Math.pow(wakeAt(state.angle, i, n), 2.6)
      p.v += ((goal - p.x) * LK - p.v * LC) * dt; p.x += p.v * dt
      if (Math.abs(goal - p.x) > 0.0006 || Math.abs(p.v) > 0.004) busy = true; else { p.x = goal; p.v = 0 }
    })
    const landed = !state.dragging && Math.abs(state.target - state.angle) < 0.03 && Math.abs(vel) < 0.08 ? 1 : 0
    home.rest += (landed - home.rest) * Math.min(1, dt * (landed ? 2.6 : 5))
    if (Math.abs(landed - home.rest) > 0.002) busy = true; else home.rest = landed
    if (zoomT0 >= 0) {
      const t = Math.min(1, (now - zoomT0) / 950)
      state.zoom = zoomFrom + (zoomTo - zoomFrom) * ease(t)
      if (t >= 1) zoomT0 = -1; else busy = true
    }
    for (const s of stations) for (const k of ['d', 'p']) if (s.screen[k].t0 >= 0 && draw(s, k, now)) busy = true
    pose()
    const live = aim()
    renderer.render(scene, camera)
    state.frames++
    if (live && state.zoom >= 0.999 && !busy) { onLive?.(screenRect(live), liveView); rectSent = true }
    else if (rectSent) { onLive?.(null, liveView); rectSent = false }
    if ((busy || state.dragging) && visible) wake(); else last = 0
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame) }

  function turnTo(index) {
    state.front = index; state.target = shortestTurn(state.angle, index, n); state.turning = true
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
    if (state.view !== 'home') return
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
    home.close = Math.max(across * 1.04, 13.6 / HALF)
    camera.updateProjectionMatrix()
    wake()
  }
  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake() }).observe(canvas)
  resize(); pose()
  turnTo(0)                                    // arrive with one turn of the platter

  return { state, turnTo, showFrame, setView, stations }
}

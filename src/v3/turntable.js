// The turntable: six laptop and phone pairs standing on one round platter, in real 3D.
// Choosing a site swings its station to the front; lids lift and phones turn to face you as they arrive.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { framePaths, stationAngle, stationStep, nearestStation, shortestTurn, wakeAt, lidAngle } from './sites.js'

const R = 62                                 // platter radius to the middle of a station
const SIZE = { d: [1280, 800], p: [390, 844] }
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export function createTurntable(canvas, { sites, counts, onSelect }) {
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
  Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 60, bottom: -60, near: 10, far: 220 })
  sun.shadow.radius = 7; sun.shadow.bias = -0.0004
  scene.add(sun, sun.target)

  // ---- materials
  const alu = new THREE.MeshStandardMaterial({ color: 0xc9ccd2, metalness: 1, roughness: 0.34 })
  const glass = new THREE.MeshStandardMaterial({ color: 0x050506, metalness: 0, roughness: 0.3, envMapIntensity: 0.1 })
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
  const DISC = R + 21
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(DISC, DISC, 1.6, 200, 1, true), alu)
  disc.position.y = -0.8
  const top = new THREE.Mesh(new THREE.CircleGeometry(DISC, 200), new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0, roughness: 0.55 }))
  top.rotation.x = -Math.PI / 2; top.receiveShadow = true
  const shade = new THREE.Mesh(new THREE.CircleGeometry(DISC, 120), new THREE.ShadowMaterial({ opacity: 0.16 }))
  shade.rotation.x = -Math.PI / 2; shade.position.y = 0.02; shade.receiveShadow = true
  const rim = new THREE.Mesh(new THREE.TorusGeometry(DISC, 0.2, 10, 240), alu)
  rim.rotation.x = Math.PI / 2
  const groove = new THREE.Mesh(new THREE.RingGeometry(R - 24.2, R - 24, 200), new THREE.MeshBasicMaterial({ color: 0xdfe1e5 }))
  groove.rotation.x = -Math.PI / 2; groove.position.y = 0.03
  platter.add(disc, top, shade, rim, groove)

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

    const phone = new THREE.Group(); phone.position.set(17.6, 0, 6.5)
    const lean = new THREE.Group(); lean.rotation.x = -0.1; phone.add(lean)
    const body = new THREE.Mesh(phoneGeo, titan); body.position.y = 7.65; body.castShadow = true
    const pg = new THREE.Mesh(phoneGlassGeo, glass); pg.position.set(0, 7.65, 0.43)
    const ps = new THREE.Mesh(phoneScreenGeo, s.screen.p.mat); ps.position.set(0, 7.65, 0.455)
    const back = new THREE.Mesh(phoneGlassGeo, rubber); back.rotation.y = Math.PI; back.position.set(0, 7.65, -0.43)
    const lens = new THREE.Mesh(lensGeo, glass); lens.rotation.x = Math.PI / 2; lens.position.set(-1.9, 13.2, -0.5)
    const lens2 = lens.clone(); lens2.position.set(-1.9, 11.3, -0.5)
    lean.add(body, pg, ps, back, lens, lens2)

    g.add(laptop, phone); platter.add(g)
    Object.assign(s, { lid, phone })
    return s
  })
  stations.forEach((s) => { draw(s, 'd'); draw(s, 'p') })

  // ---- motion
  const state = { angle: -step, target: 0, front: 0, turning: false, dragging: false, frames: 0 }
  let tween = null, raf = 0, visible = true
  function pose() {
    platter.rotation.y = -state.angle
    stations.forEach((s, i) => {
      const w = wakeAt(state.angle, i, n)
      s.lid.rotation.x = -lidAngle(w)
      s.phone.rotation.y = -0.2 + (1 - w) * Math.PI
    })
  }
  function frame(now) {
    raf = 0
    let busy = false
    if (tween) {
      const t = Math.min(1, (now - tween.t0) / tween.dur)
      state.angle = tween.from + (tween.to - tween.from) * ease(t)
      if (t >= 1) { tween = null; state.turning = false } else busy = true
    }
    for (const s of stations) for (const k of ['d', 'p']) if (s.screen[k].t0 >= 0 && draw(s, k, now)) busy = true
    pose()
    renderer.render(scene, camera)
    state.frames++
    if ((busy || state.dragging) && visible) wake()
  }
  function wake() { if (!raf) raf = requestAnimationFrame(frame) }

  function turnTo(index, quick = false) {
    const to = shortestTurn(state.angle, index, n)
    const steps = Math.abs(to - state.angle) / step
    state.front = index; state.target = to; state.turning = true
    tween = { from: state.angle, to, t0: performance.now(), dur: quick ? 1 : 900 + 520 * Math.min(steps, 3) }
    wake()
  }
  function showFrame(index, view, i, instant = false) {
    const sc = stations[index].screen[view]
    if (sc.at === i && !instant) return
    sc.from = sc.at; sc.at = i; sc.t0 = instant ? -1 : performance.now()
    image(stations[index].paths[view][i])
    draw(stations[index], view); wake()
  }

  // ---- grab the platter and spin it
  let drag = null
  canvas.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, a: state.angle, moved: 0, lastX: e.clientX, lastT: e.timeStamp, v: 0 }
    try { canvas.setPointerCapture(e.pointerId) } catch { /* a pointer that is already gone */ }
  })
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return
    const dx = e.clientX - drag.x
    drag.moved = Math.max(drag.moved, Math.abs(dx))
    if (drag.moved < 6) return
    tween = null; state.dragging = true; canvas.classList.add('grabbing')
    state.angle = drag.a - dx * (step / (canvas.clientWidth * 0.5))
    drag.v = (e.clientX - drag.lastX) / Math.max(1, e.timeStamp - drag.lastT); drag.lastX = e.clientX; drag.lastT = e.timeStamp
    wake()
  })
  const release = () => {
    if (!drag) return
    const was = drag; drag = null
    canvas.classList.remove('grabbing')
    if (!state.dragging) return
    state.dragging = false
    const flick = Math.max(-0.6, Math.min(0.6, -was.v * 0.35))          // a quick throw carries one station further
    const index = nearestStation(state.angle + flick * step, n)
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
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const dist = Math.max((camera.aspect < 1.4 ? 24.5 : 27) / (half * camera.aspect), 17.5 / half) * 1.16
    camera.position.set(0, 9 + dist * 0.22, R + dist)
    camera.lookAt(0, 7.4, R)
    camera.updateProjectionMatrix()
    scene.fog.near = dist + 6; scene.fog.far = dist + 118
    wake()
  }
  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake() }).observe(canvas)
  resize(); pose()
  turnTo(0)                                    // arrive with one turn of the platter

  return { state, turnTo, showFrame, stations }
}

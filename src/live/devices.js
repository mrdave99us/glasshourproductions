// The laptop and the phone, built to real proportions (centimetres) so they read as real objects:
// slabs with true rounded corners and a fine bevel, a lettered deck, a hinge, a camera island, buttons.
// The turntable asks for one of each per site and gets back the moving parts it needs.
import * as THREE from 'three'

export const LAPTOP_SCREEN = [30.2, 18.875]      // 16:10, the shape of the desktop captures
export const PHONE_SCREEN = [6.62, 14.33]        // the shape of the phone captures

function roundedRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0)
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2)
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI)
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5)
  return s
}
// a flat slab lying in the XY plane, `t` thick along z, with a small bevel all round; centred on the origin
function slab(w, h, t, r, bevel) {
  const g = new THREE.ExtrudeGeometry(roundedRect(w, h, r), { depth: t - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 4, curveSegments: 14 })
  g.center()
  return g
}
// a flat rounded panel whose picture runs edge to edge
function panel(w, h, r) {
  const g = new THREE.ShapeGeometry(roundedRect(w, h, r), 14), uv = g.attributes.uv, pos = g.attributes.position
  for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5)
  return g
}

function deckTexture(aniso) {
  const W = 2048, H = 1400, c = document.createElement('canvas'); c.width = W; c.height = H
  const g = c.getContext('2d')
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r) }
  g.fillStyle = '#c3c5ca'; g.fillRect(0, 0, W, H)
  // speaker grilles either side
  g.fillStyle = 'rgba(20,22,26,.42)'
  for (const x0 of [74, 1858]) for (let y = 150; y < 790; y += 13) for (let x = x0; x < x0 + 118; x += 13) { g.beginPath(); g.arc(x, y, 3.1, 0, 7); g.fill() }
  // the well
  const wx = 230, wy = 120, ww = 1588, gap = 12, u = (ww - 24 - 13.5 * gap) / 14.5
  g.fillStyle = '#121316'; rr(wx, wy, ww, 690, 20); g.fill()
  const cap = (x, y, w, h, label, small) => {
    const grad = g.createLinearGradient(0, y, 0, y + h); grad.addColorStop(0, '#2b2d31'); grad.addColorStop(1, '#1f2023')
    g.fillStyle = grad; rr(x, y, w, h, 11); g.fill()
    g.strokeStyle = 'rgba(255,255,255,.05)'; g.lineWidth = 1.5; rr(x + 1, y + 1, w - 2, h - 2, 10); g.stroke()
    if (!label) return
    g.fillStyle = '#d4d6da'; g.textAlign = 'center'; g.textBaseline = 'middle'
    g.font = `${small ? 500 : 600} ${small ? 17 : 27}px "Geist Variable", system-ui, sans-serif`
    g.fillText(label, x + w / 2, y + h / 2 + 1)
  }
  const row = (y, h, caps) => { let x = wx + 12; for (const [label, units = 1] of caps) { const w = units * u + (units - 1) * gap; cap(x, y, w, h, label, label.length > 1 || h < 80); x += w + gap } }
  const one = (s) => [...s].map((ch) => [ch])
  let y = wy + 12
  row(y, 60, [['esc'], ...Array.from({ length: 12 }, (_, i) => ['F' + (i + 1)]), ['']].map(([l]) => [l, 14.5 / 14])); y += 60 + gap
  row(y, 104, [...one('`1234567890-='), ['delete', 1.5]]); y += 104 + gap
  row(y, 104, [['tab', 1.5], ...one('QWERTYUIOP[]\\')]); y += 104 + gap
  row(y, 104, [['caps', 1.75], ...one("ASDFGHJKL;'"), ['return', 1.75]]); y += 104 + gap
  row(y, 104, [['shift', 2.25], ...one('ZXCVBNM,./'), ['shift', 2.25]]); y += 104 + gap
  row(y, 104, [['fn'], ['ctrl'], ['opt'], ['cmd', 1.25], ['', 5], ['cmd', 1.25], ['opt']])
  const ax = wx + 12 + 11.5 * u + 11.5 * gap                          // the arrows, the up and down halved
  cap(ax, y + 54, u, 50, ''); cap(ax + u + gap, y, u, 46, ''); cap(ax + u + gap, y + 54, u, 50, ''); cap(ax + 2 * (u + gap), y + 54, u, 50, '')
  // trackpad and the thumb notch
  g.fillStyle = '#bcbec3'; rr(734, 866, 580, 500, 24); g.fill()
  g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 2.5; rr(734, 866, 580, 500, 24); g.stroke()
  const n = g.createLinearGradient(0, H - 34, 0, H); n.addColorStop(0, 'rgba(0,0,0,0)'); n.addColorStop(1, 'rgba(0,0,0,.28)')
  g.fillStyle = n; rr(874, H - 34, 300, 60, 26); g.fill()
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso
  return t
}

// a faint diagonal sheen, so the black glass reads as glass and not as paint
function sheenTexture() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256
  const g = c.getContext('2d'), grad = g.createLinearGradient(0, 0, 256, 256)
  grad.addColorStop(0, 'rgba(255,255,255,.11)'); grad.addColorStop(0.34, 'rgba(255,255,255,.035)'); grad.addColorStop(0.36, 'rgba(255,255,255,0)'); grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad; g.fillRect(0, 0, 256, 256)
  return new THREE.CanvasTexture(c)
}

export function makeDevices(aniso) {
  const alu = new THREE.MeshStandardMaterial({ color: 0xc0c2c7, metalness: 1, roughness: 0.4 })
  const deck = new THREE.MeshStandardMaterial({ map: deckTexture(aniso), metalness: 0.7, roughness: 0.46 })
  const black = new THREE.MeshBasicMaterial({ color: 0x08080a })                 // screen surrounds stay black in any light
  const dark = new THREE.MeshStandardMaterial({ color: 0x17181b, metalness: 0.2, roughness: 0.6 })
  const mirror = new THREE.MeshStandardMaterial({ color: 0x3a3c41, metalness: 1, roughness: 0.12 })        // the lid mark: dark chrome, so it shows on the silver
  const titanium = new THREE.MeshStandardMaterial({ color: 0x9a9b9e, metalness: 1, roughness: 0.36 })
  const frost = new THREE.MeshStandardMaterial({ color: 0xc3c4c7, metalness: 0.15, roughness: 0.58 })
  const lensGlass = new THREE.MeshStandardMaterial({ color: 0x06070a, metalness: 0.6, roughness: 0.05 })
  const sheen = new THREE.MeshBasicMaterial({ map: sheenTexture(), transparent: true, depthWrite: false, toneMapped: false })

  const BW = 31.3, BD = 21.2, BH = 0.7, FOOT = 0.08, LT = 0.36
  const geo = {
    base: slab(BW, BD, BH, 1.25, 0.1).rotateX(-Math.PI / 2),
    lid: slab(BW, BD, LT, 1.25, 0.09).rotateX(-Math.PI / 2),
    deck: panel(BW - 0.34, BD - 0.34, 1.1).rotateX(-Math.PI / 2),
    bezel: panel(BW - 0.3, BD - 0.3, 1.1),
    screen: new THREE.PlaneGeometry(...LAPTOP_SCREEN),
    hinge: new THREE.CylinderGeometry(0.28, 0.28, 25, 20).rotateZ(Math.PI / 2),
    foot: new THREE.CylinderGeometry(0.55, 0.55, FOOT, 18),
    port: new THREE.BoxGeometry(0.06, 0.2, 0.9),
    dot: new THREE.CircleGeometry(0.13, 16),
    logo: new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); s.moveTo(-2.3, 3.4); s.lineTo(2.3, 3.4); s.lineTo(0, 0.16); s.closePath(); const b = new THREE.Shape(); b.moveTo(0, -0.16); b.lineTo(2.3, -3.4); b.lineTo(-2.3, -3.4); b.closePath(); return [s, b] })()),
    phone: slab(7.15, 14.7, 0.8, 1.18, 0.11),
    phoneGlass: panel(6.93, 14.48, 1.08),
    phoneScreen: panel(...PHONE_SCREEN, 0.85),               // rounded, so no corner pokes past the body
    island: panel(1.9, 0.56, 0.28),
    bump: slab(3.3, 3.3, 0.16, 0.85, 0.05),
    ring: new THREE.CylinderGeometry(0.66, 0.66, 0.14, 28).rotateX(Math.PI / 2),
    lens: new THREE.CircleGeometry(0.5, 28),
    button: new THREE.BoxGeometry(0.07, 1.25, 0.26),
    dock: slab(8.4, 5.2, 0.42, 0.9, 0.08).rotateX(-Math.PI / 2),
  }
  const mesh = (g, m, x = 0, y = 0, z = 0, shadow = false) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = shadow; return o }

  function laptop(screenMat) {
    const group = new THREE.Group()
    const top = FOOT + BH
    group.add(mesh(geo.base, alu, 0, FOOT + BH / 2, 0, true), mesh(geo.deck, deck, 0, top + 0.012, 0), mesh(geo.hinge, dark, 0, top - 0.06, -BD / 2 + 0.22))
    for (const [x, z] of [[-13, -8.2], [13, -8.2], [-13, 8.2], [13, 8.2]]) group.add(mesh(geo.foot, dark, x, FOOT / 2, z))
    for (const [x, z] of [[-BW / 2, -6.4], [-BW / 2, -4.6], [BW / 2, -6.4]]) group.add(mesh(geo.port, dark, x, FOOT + BH / 2, z))
    // the lid turns about the back edge; shut, it lies on the base with the screen facing down
    const lid = new THREE.Group(); lid.position.set(0, top + 0.03, -BD / 2)
    const shell = mesh(geo.lid, alu, 0, LT / 2, BD / 2, true)
    const logo = mesh(geo.logo, mirror, 0, LT + 0.006, BD / 2); logo.rotation.x = -Math.PI / 2
    const face = (g, m, y, z) => { const o = mesh(g, m, 0, y, z); o.rotation.x = Math.PI / 2; return o }
    const chin = 1.55, scrZ = chin + LAPTOP_SCREEN[1] / 2
    const scr = face(geo.screen, screenMat, -0.05, scrZ)
    lid.add(shell, logo, face(geo.bezel, black, -0.02, BD / 2), scr, face(geo.dot, dark, -0.035, chin + LAPTOP_SCREEN[1] + 0.48), face(geo.bezel, sheen, -0.075, BD / 2))
    group.add(lid)
    return { group, lid, scr }
  }

  function phone(screenMat) {
    const group = new THREE.Group()
    const lean = new THREE.Group(); lean.position.set(0, 0.42, 0)
    group.add(mesh(geo.dock, alu, 0, 0.21, -1.0, true), lean)
    const H = 7.35
    const ps = mesh(geo.phoneScreen, screenMat, 0, H, 0.425)
    const back = mesh(geo.phoneGlass, frost, 0, H, -0.405); back.rotation.y = Math.PI
    const bump = mesh(geo.bump, frost, 1.55, H + 5.3, -0.47)
    lean.add(mesh(geo.phone, titanium, 0, H, 0, true), mesh(geo.phoneGlass, black, 0, H, 0.405), ps, mesh(geo.island, black, 0, H + 6.35, 0.435),
      mesh(geo.phoneGlass, sheen, 0, H, 0.445), back, bump,
      mesh(geo.button, titanium, 3.59, H + 2.6, 0), mesh(geo.button, titanium, -3.59, H + 3.6, 0), mesh(geo.button, titanium, -3.59, H + 2.0, 0))
    for (const [x, y] of [[2.25, 6.05], [0.85, 6.05], [1.55, 4.6]]) {
      const lens = mesh(geo.lens, lensGlass, x, H + y, -0.635); lens.rotation.y = Math.PI
      lean.add(mesh(geo.ring, titanium, x, H + y, -0.56), lens)
    }
    return { group, lean, ps }
  }

  return { laptop, phone }
}

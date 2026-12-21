// V3 checks. Imports the same module the page runs (src/v3/sites.js) and the same frame counts.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { SITES, PINBALL, VIEW, LID, framePaths, mapIndex, indexFromScroll, clampIndex, fitScale, stationAngle, stationStep, nearestStation, shortestTurn, wakeAt, lidAngle } from '../src/v3/sites.js'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const counts = JSON.parse(fs.readFileSync(path.join(root, 'src/v3/frames.json'), 'utf8'))
let fails = 0
const ok = (cond, msg) => { if (!cond) { fails++; console.log('FAIL', msg) } }

ok(SITES.length === 6, 'six featured sites')
ok(new Set(SITES.map((s) => s.slug)).size === SITES.length, 'slugs are unique')
for (const s of [...SITES, PINBALL]) {
  ok(/^https:\/\//.test(s.url), `${s.slug}: https address`)
  const c = counts[s.slug]
  ok(c && c.d >= 1 && c.p >= 1, `${s.slug}: has desktop and phone captures`)
  for (const key of ['d', 'p']) {
    const files = framePaths(s.slug, key, c?.[key] ?? 0)
    ok(files.length === (c?.[key] ?? 0), `${s.slug} ${key}: path count`)
    for (const f of files) {
      const full = path.join(root, 'public', f)
      ok(fs.existsSync(full) && fs.statSync(full).size > 2000, `${f} exists and is a real picture`)
    }
    // nothing on disk that the page would never show
    const onDisk = fs.readdirSync(path.join(root, 'public/v3/sites', s.slug)).filter((n) => n.startsWith(key + '-')).length
    ok(onDisk === (c?.[key] ?? 0), `${s.slug} ${key}: ${onDisk} on disk, ${c?.[key]} counted`)
  }
}
for (const s of SITES) {
  ok(s.name && s.kind && s.line && s.host, `${s.slug}: words present`)
  ok(!/[\u2013\u2014]/.test(s.name + s.kind + s.line), `${s.slug}: no long dashes`)
  ok(s.url.includes(s.host), `${s.slug}: host matches address`)
}

// the two screens stay together: ends map to ends, never backwards, never out of range
for (const [a, b] of [[17, 16], [11, 9], [10, 11], [1, 1], [10, 1], [1, 10], [15, 14], [2, 30]]) {
  ok(mapIndex(0, a, b) === 0, `map first ${a}->${b}`)
  ok(mapIndex(a - 1, a, b) === (a > 1 ? b - 1 : 0), `map last ${a}->${b}`)
  let prev = -1
  for (let i = 0; i < a; i++) {
    const j = mapIndex(i, a, b)
    ok(j >= prev && j >= 0 && j < b, `map ${i} of ${a}->${b} gave ${j}`)
    prev = j
  }
}
ok(clampIndex(-3, 5) === 0 && clampIndex(99, 5) === 4 && clampIndex(2.6, 5) === 3, 'clampIndex')
ok(indexFromScroll(0, 500, 4) === 0 && indexFromScroll(740, 500, 4) === 1 && indexFromScroll(760, 500, 4) === 2, 'indexFromScroll rounds to the nearest screen')
ok(indexFromScroll(9999, 500, 4) === 3 && indexFromScroll(100, 0, 4) === 0, 'indexFromScroll edges')
ok(Math.abs(fitScale(720, 'd') - 0.5) < 1e-9 && Math.abs(fitScale(195, 'p') - 0.5) < 1e-9, 'fitScale')
ok(VIEW.d.w === 1440 && VIEW.p.w === 390, 'capture sizes')

// the turntable: every station can reach the front, by the shorter way, from anywhere
const N = SITES.length, STEP = stationStep(N), near = (a, b) => Math.abs(a - b) < 1e-9
for (let from = -9; from <= 9; from++) for (let to = 0; to < N; to++) {
  const a0 = from * STEP * 0.5 + 0.13, a1 = shortestTurn(a0, to, N)
  ok(Math.abs(a1 - a0) <= Math.PI + 1e-9, `turn ${from}->${to} goes the short way`)
  ok(nearestStation(a1, N) === to, `turn ${from}->${to} lands on ${to}`)
  ok(near(wakeAt(a1, to, N), 1), `station ${to} is fully awake at the front`)
  for (let i = 0; i < N; i++) if (i !== to) ok(near(wakeAt(a1, i, N), 0), `station ${i} rests while ${to} is in front`)
}
ok(near(shortestTurn(stationAngle(5, N), 0, N), stationAngle(6, N)), 'from the last station to the first is one step on, not five back')
ok(near(lidAngle(0), LID.rest) && near(lidAngle(1), LID.open) && LID.open > Math.PI / 2 && LID.rest > 0, 'lid rests nearly shut and opens past upright')
let lastWake = 1
for (let k = 0; k <= 20; k++) { const w = wakeAt((k / 20) * STEP, 0, N); ok(w <= lastWake + 1e-9 && w >= 0 && w <= 1, 'wake falls smoothly as a station leaves'); lastWake = w }
ok(nearestStation(-STEP, N) === N - 1 && nearestStation(STEP * 6.4, N) === 0, 'nearestStation wraps both ways')

console.log(fails ? `${fails} FAILED` : 'V3 checks passed')
process.exit(fails ? 1 : 0)

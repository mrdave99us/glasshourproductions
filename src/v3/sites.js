// V3 data and the small pure rules the page and its test both use.
// `live` is true where the site lets this page show it in a frame. All six do since Dec 20 2026 (Hollywood Nights,
// Go Go Gadjet and Magical Mystery Doors send frame-ancestors for glasshourproductions.com).

// Order on the platter: Lost In Paris and Go Go Gadjet open on similar concert pictures, so they are kept
// apart. The three concert openings alternate with the three that look like nothing else (doors, television, concert hall).
export const SITES = [
  { slug: 'hollywoodnights', name: 'Hollywood Nights', kind: 'Bob Seger tribute',
    line: 'A show day told by the clock, from the bus arrival, load-in, and line check, to the encore and load out.',
    url: 'https://www.hollywoodnightsband.com/', host: 'hollywoodnightsband.com', live: true },
  { slug: 'mmd', name: 'Magical Mystery Doors', kind: 'Beatles, Zeppelin, Doors tribute',
    line: 'Three doors on the first screen. Two open onto the two shows, and the third tells why these bands.',
    url: 'https://magicalmysterydoors.com/', host: 'magicalmysterydoors.com', live: true },
  { slug: 'lip', name: 'Lost In Paris', kind: 'Party/Event band',
    line: 'Two versatile sides to one band. Drag the slash between the club and the event.',
    url: 'https://lipband.com/', host: 'lipband.com', live: true },
  { slug: 'wideawake', name: 'Wide Awake', kind: 'Talent agency',
    line: 'The way in is a television. Turn the dial to change the channel, then step through to the agency.',
    url: 'https://wideawakeartists.net/', host: 'wideawakeartists.net', live: true },
  { slug: 'gogogadjet', name: 'Go Go Gadjet', kind: 'Party/Event band',
    line: 'Shows, video, and private events for a band with a full production.',
    url: 'https://gogogadjet.com/', host: 'gogogadjet.com', live: true },
  { slug: 'blueraven', name: 'Blue Raven', kind: 'Tribute agency',
    line: 'A full roster of tribute acts, every tour date in one calendar, and a booking desk.',
    url: 'https://blueravenartists.com/', host: 'blueravenartists.com', live: true },
]

export const PINBALL = {
  slug: 'pinball',
  url: 'https://preview.glasshourproductions.com/lip-midnight-proofs-6b20ee5f7f/',
}

// The real size each capture was taken at. The frames in the page keep these shapes.
export const VIEW = { d: { w: 1440, h: 900 }, p: { w: 390, h: 844 } }

export function framePaths(slug, key, count) {
  return Array.from({ length: count }, (_, i) => `/v3/sites/${slug}/${key}-${String(i).padStart(2, '0')}.webp`)
}

export function clampIndex(i, count) {
  return Math.max(0, Math.min(count - 1, Math.round(i)))
}

// Desktop and phone captures of one site are different lengths. This keeps the two screens at the
// same place in the page: first stays with first, last with last, the rest in proportion.
export function mapIndex(i, from, to) {
  if (to <= 1 || from <= 1) return 0
  return clampIndex((i * (to - 1)) / (from - 1), to)
}

// Which screen a reel is showing, from how far it has been scrolled.
export function indexFromScroll(scrollTop, frameHeight, count) {
  if (!(frameHeight > 0)) return 0
  return clampIndex(scrollTop / frameHeight, count)
}

// ---- the turntable: every site stands at a station on one round platter.
// The platter's angle A is "which station angle is at the front". All of these are pure so the
// page and the test agree on where things are.
export const LID = { rest: 0.62, open: 1.85 }         // radians: ajar while waiting so the screen glows, open at the front
const TAU = Math.PI * 2
export const stationStep = (n) => TAU / n
export const stationAngle = (i, n) => i * stationStep(n)
const mod = (a, m) => ((a % m) + m) % m

export function nearestStation(angle, n) {
  return mod(Math.round(angle / stationStep(n)), n)
}

// The angle to turn to so station `to` comes to the front by the shorter way round from `from`.
export function shortestTurn(from, to, n) {
  const want = stationAngle(to, n)
  let d = mod(want - from, TAU)
  if (d > Math.PI) d -= TAU
  return from + d
}

// How awake a station is (0 waiting, 1 at the front), from how far round the platter it sits.
export function wakeAt(angle, i, n) {
  const d = Math.abs(mod(stationAngle(i, n) - angle + Math.PI, TAU) - Math.PI) / stationStep(n)
  const t = Math.min(1, Math.max(0, (d - 0.08) / (0.8 - 0.08)))
  return 1 - t * t * (3 - 2 * t)
}

export const lidAngle = (wake) => LID.rest + (LID.open - LID.rest) * wake

// How much to shrink a full-size live site so it fits the drawn screen.
export function fitScale(screenWidth, key) {
  return screenWidth / VIEW[key].w
}

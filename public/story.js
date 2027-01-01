// The whole story as numbers. The page and the test both read this file.
// s: 0 ideas and formulas in space, 1 both halves as pencil drawings, 2 painted doors | WA mark, 3 first door open | stacked,
// 4 second door | one line, 5 third door | all three logos, 6 through the middle door,
// 7 the name.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
export const ease = t => t * t * (3 - 2 * t)
export const span = (x, a, b) => ease(clamp((x - a) / (b - a)))
// [screens scrolled, s]. Flat parts are holds: time to look.
export const KEYS = [[0, 1], [.2, 1], [.55, 2], [.75, 2], [1.2, 3], [1.4, 3], [1.85, 4], [2.05, 4], [2.5, 5], [2.85, 5], [3.55, 6], [3.9, 6], [4.5, 7], [4.95, 7]]
export const SCREENS = KEYS.at(-1)[0]
export function storyAt(v) {
  if (v <= 0) return KEYS[0][1]
  for (let i = 1; i < KEYS.length; i++) if (v <= KEYS[i][0]) { const [a, p] = KEYS[i - 1], [b, q] = KEYS[i]; return p + (q - p) * (v - a) / (b - a) }
  return KEYS.at(-1)[1]
}
// On a touch screen one swipe is one step, however far it glides. STOPS: where the page stands at each step, in screens.
export const PACE = 1.9, HURRY = 3.4, STOPS = [0, .65, 1.3, 1.95, 2.67, 3.72, 4.75], LAST = STOPS.length, SWIPE = .42, NUDGE = 18
export const follow = (at, to, dt, pace = 1e9) => { const d = (to - at) * (1 - Math.exp(-dt * 10)), m = pace * Math.max(0, dt); return at + clamp(d, -m, m) }
// while the finger and the glide move the page: by how much of a screen it has moved since the finger came down
export const swipeAt = (from, by) => clamp(from + clamp(by / SWIPE, -1, 1), 1, LAST)
export const stepTo = (from, px) => Math.abs(px) < NUDGE ? from : clamp(from + Math.sign(px), 1, LAST)
// The opening plays by itself: a flight through the ideas, then they turn and become the two drawings.
export const DRIFT = 4.2, TURN = 4.4
export const openingAt = sec => clamp((sec - DRIFT) / TURN)
// words on screen: [in from, in to, out from, out to]
export const WORDS = { hero: [-2, -1, 1.1, 1.4], halves: [1.42, 1.7, 5.04, 5.25], world: [5.72, 5.95, 6.08, 6.32], name: [6.32, 6.36, 99, 100] }
// the name comes up letter by letter: i of n, 0 not there, 1 in place
export const letterAt = (s, i, n) => span(s, 6.36 + .4 * i / n, 6.58 + .4 * i / n)
export const wordAt = (k, s) => { const [a, b, c, d] = WORDS[k]; return span(s, a, b) * (1 - span(s, c, d)) }
// which line of description is showing in both halves: 0, 1, 2, 3
export const LINES = [2.5, 3.5, 4.5]
export const lineAt = s => LINES.filter(x => s > x).length
// the doors open one at a time, each with one logo: amber, green, then the middle one
export const OPEN = [[2.15, 2.9], [4.15, 4.9], [3.15, 3.9]]
export const LAG = .45
export const strokeT = (t, lag) => ease(clamp((t - lag * LAG) / (1 - LAG)))
// door leaves on the real painting, in its own pixels (1672 x 941): x0 y0 x1 y1 hinge(0 left, 1 right)
export const ART = [1672, 941]
export const LEAF = [[400, 302, 540, 742, 0], [744, 294, 936, 760, 0], [1150, 300, 1296, 742, 1]]

// one above the other, for upright windows: every piece gets its own band, measured from the words really on the page.
// top: under the menu bar. head: height of the headline once it has risen. a, b: heights of the two descriptions.
// Numbers such as .47 are where the ink ends inside a picture, as a share of its width.
export const STACK = '(max-aspect-ratio:11/10)'
export function stacked(W, H, top, head, a, b) {
  const g = clamp(H * .018, 8, 26), room = H - top - g; let w = Math.min(W * 1.42, H * .8), u = Math.min(W * .96, H * .46)
  const fit = Math.min(1, (room - a - b - g * 3.2) / (.5 * w + .38 * u)); w *= fit; u *= fit
  const free = Math.max(0, room - a - b - g * 3.2 - .5 * w - .38 * u)
  const doors = top + g * .5 + free * .2, left = doors + .5 * w + g * .5, logos = left + a + g * 1.2 + free * .45, right = logos + .38 * u + g
  // at rest, before the descriptions: headline, doors, one mark, with the free space shared out
  const h0 = top + head + g, rest = Math.max(0, H - h0 - g - .44 * w - .23 * u), d0 = h0 + rest * .22, m0 = d0 + .44 * w + rest * .4
  return { w, u, doors, left, logos, right, d0, m0, dropL: d0 - doors, dropR: m0 + .115 * u - (logos + .19 * u) }
}
// the headline is gone before the doors move up into its place
export const heroOut = s => 1 - span(s, 1.02, 1.2), settle = s => 1 - span(s, 1.16, 1.5)

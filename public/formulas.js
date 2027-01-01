// Formulas and working drawings, in pencil. ^ raises, _ lowers, ( ) after ^ or _ groups, {a|b} is a fraction, √[..] a root.
export const FORMULAS = ['E = mc^2', 'a^2 + b^2 = c^2', 'φ = {1 + √[5]|2}', '∫ story dt', 'story + vision = ?', 'x = {-b ± √[b^2 - 4ac]|2a}', 'cos(-x) = cos(x)', 'π = 3.14159',
  'Σ ideas = brand', '(a + b)^2 = a^2 + 2ab + b^2', 'e^(iπ) + 1 = 0', '∫_0^∞ e^(-x) dx = 1', 'f(x) = {1|1 + x^2}', 'idea × time', 'c = √[a^2 + b^2]', 'what if?', 'λ = {h|p}', 'sin^2 θ + cos^2 θ = 1',
  'S_n = {n|2}(a_1 + a_n)', 'Δx Δp ≥ {h|4π}', '{dream|sleep} > 1', '3 doors = 3 worlds', 'V = {4|3}πr^3', 'F = ma', 'y = mx + b', 'lim x → ∞', 'awake = 1', 'A = πr^2', '{dy|dx} = 2x', 'C_8 H_10 N_4 O_2', 'why not?', 'v = {Δx|Δt}']
export const COLUMNS = ['4902718', '1618033', '3141592', '0110100', '7294051', '2718281']
const c = (x, y, r) => `M${x + r} ${y}A${r} ${r} 0 1 1 ${x - r} ${y}A${r} ${r} 0 1 1 ${x + r} ${y}`, el = (x, y, a, b, t = 0) => { let d = ''; for (let i = 0; i <= 32; i++) { const q = i / 32 * Math.PI * 2, u = a * Math.cos(q), v = b * Math.sin(q); d += `${i ? 'L' : 'M'}${(x + u * Math.cos(t) - v * Math.sin(t)).toFixed(1)} ${(y + u * Math.sin(t) + v * Math.cos(t)).toFixed(1)}` } return d }
const wave = (n, a, w, f = x => 1) => Array.from({ length: 49 }, (_, i) => `${i ? 'L' : 'M'}${(i / 48 * w).toFixed(1)} ${(60 - Math.sin(i / 48 * n * 6.283) * a * f(i / 48)).toFixed(1)}`).join('')
const spiral = () => { let d = ''; for (let i = 0; i <= 90; i++) { const t = i / 90 * 4.4 * Math.PI, r = 2.2 * Math.exp(.268 * t); d += `${i ? 'L' : 'M'}${(100 + r * Math.cos(t)).toFixed(1)} ${(78 + r * Math.sin(t)).toFixed(1)}` } return d }
const S = (w, h, p, t = []) => ({ w, h, p, t })
export const DIAGRAMS = {
  triangle: S(170, 130, ['M20 10V110H160Z', 'M20 94H36V110'], [['a', 4, 66, 18], ['b', 82, 130, 18], ['c', 96, 52, 18]]),
  axes: S(180, 160, ['M10 90H172L162 84M172 90L162 96', 'M84 152V6L78 16M84 6L90 16', c(84, 90, 46), 'M84 90L117 57V90', 'M100 90A16 16 0 0 0 95 79'], [['x', 166, 114, 16], ['y', 96, 18, 16]]),
  cone: S(130, 170, ['M12 140L64 8L116 140', el(64, 140, 52, 15), 'M64 8V22M64 32V46M64 56V70M64 80V94M64 104V118M64 128V140H116'], [['h', 70, 92, 16], ['r', 84, 134, 14]]),
  cube: S(150, 150, ['M10 46H100V140H10Z', 'M46 10H138V104', 'M46 10L10 46M138 10L100 46M138 104L100 140', 'M46 10V24M46 34V48M46 58V72M46 82V104H60M72 104H86M98 104H112M124 104H138M46 104L36 114M28 122L10 140']),
  atom: S(180, 170, [el(90, 85, 80, 28), el(90, 85, 80, 28, 1.05), el(90, 85, 80, 28, 2.1), c(90, 85, 8), c(168, 80, 4), c(52, 18, 4)]),
  molecule: S(190, 170, [c(92, 80, 13), c(40, 26, 13), c(160, 34, 13), c(26, 118, 13), c(126, 146, 13), 'M83 70L49 36M103 73L149 41M81 88L37 111M98 92L120 134']),
  hexes: S(200, 120, ['M56 8L104 34V88L56 114L8 88V34Z', 'M104 34L150 8L196 34V88L150 114L104 88', 'M56 20L94 40M94 82L56 102M18 40V82', 'M150 20L186 40M186 82L150 102']),
  golden: S(210, 150, [spiral(), 'M4 6H206V136H4Z', 'M126 6V136M126 86H206M156 86V136']),
  flask: S(120, 170, ['M44 8H78M48 8V62L10 142Q8 160 26 160H96Q114 160 110 142L74 62V8', 'M26 112Q48 102 62 112T98 112', c(48, 134, 6), c(72, 142, 4), c(66, 126, 3)]),
  wave: S(230, 120, [wave(3, 44, 230), wave(6, 26, 230, x => 1 - x), 'M0 60H230', 'M0 8V112']),
  bell: S(230, 130, [Array.from({ length: 41 }, (_, i) => { const x = i / 40; return `${i ? 'L' : 'M'}${(x * 230).toFixed(1)} ${(112 - 100 * Math.exp(-(((x - .5) * 5) ** 2) / 2)).toFixed(1)}` }).join(''), 'M0 114H230', 'M115 12V114', 'M69 58V114M161 58V114']),
  vanish: S(240, 150, ['M120 60L0 150M120 60L48 150M120 60L96 150M120 60L144 150M120 60L192 150M120 60L240 150', 'M0 60H240', 'M84 88H156M62 104H178M34 124H206', 'M96 60V20H144V60']),
  logoGrid: S(230, 170, [c(76, 84, 62), c(154, 84, 62), c(115, 84, 30), 'M0 84H230M115 0V170M14 22L216 146M216 22L14 146', 'M34 40L62 128L92 58L120 128L150 40']),
  doorPlan: S(180, 200, ['M40 188V62A44 44 0 0 1 128 62V188Z', 'M52 188V64A32 32 0 0 1 116 64V188', c(106, 124, 4), 'M20 18V188M14 18H26M14 188H26', 'M40 198H128M40 193V203M128 193V203', 'M128 188A88 88 0 0 0 168 120'], [['2x', 0, 112, 15], ['x', 80, 200, 13]]),
  scribble: S(130, 110, [Array.from({ length: 60 }, (_, i) => { const q = i * .62; return `${i ? 'L' : 'M'}${(65 + (30 + 26 * Math.sin(q * .31)) * Math.cos(q)).toFixed(1)} ${(55 + (24 + 20 * Math.cos(q * .23)) * Math.sin(q)).toFixed(1)}` }).join('')]),
}
// letters the pencil font does not have, on its own grid: 21 tall, base line at 21
const o = (x, y, a, b, n = 14, p = 0, q = 1) => Array.from({ length: n + 1 }, (_, i) => { const t = (p + (q - p) * i / n) * 6.283; return [x + a * Math.cos(t), y + b * Math.sin(t)] })
export const GREEK = {
  'π': [18, [[[1, 9], [4, 7], [17, 7]], [[6, 7], [5, 15], [3, 21]], [[12, 7], [12, 17], [14, 21], [16, 20]]]],
  'Σ': [20, [[[17, 3], [16, 0], [2, 0], [10, 10], [2, 21], [17, 21], [18, 17]]]],
  '∫': [14, [[[13, 1], [11, -3], [8, -2], [7, 3], [6, 17], [5, 23], [2, 24], [0, 21]]]],
  '∞': [24, [o(7, 13, 5, 4, 14, .05, .95).concat(o(17, 13, 5, 4, 14, .55, 1.45))]],
  'θ': [15, [o(7, 11, 5, 10), [[2, 11], [12, 11]]]], 'φ': [18, [o(9, 14, 7, 6), [[11, 3], [7, 27]]]],
  'λ': [16, [[[2, 1], [5, 1], [14, 21]], [[8, 9], [2, 21]]]], 'Δ': [19, [[[9, 1], [1, 21], [17, 21], [9, 1]]]],
  '×': [16, [[[3, 8], [13, 18]], [[13, 8], [3, 18]]]], '±': [20, [[[3, 9], [17, 9]], [[10, 2], [10, 16]], [[3, 20], [17, 20]]]],
  '≥': [20, [[[3, 3], [17, 9], [3, 15]], [[3, 20], [17, 20]]]], '→': [26, [[[2, 12], [23, 12]], [[17, 7], [23, 12], [17, 17]]]],
}
// lays one formula out: returns { w, up, dn, st } with st = lists of points
export function formula(str, font) {
  const glyph = ch => GREEK[ch] || font[ch] || [16, []]
  const move = (b, x, y, z) => b.st.map(s => s.map(([a, c]) => [x + a * z, y + (c - 21) * z + 21]))
  const group = (s, i) => { if (s[i] !== '(') return [s[i], i + 1]; let n = 0, j = i; do { if (s[j] === '(') n++; if (s[j] === ')') n--; j++ } while (n); return [s.slice(i + 1, j - 1), j] }
  const until = (s, i, a, b) => { let n = 1, j = i; while (n) { if (s[j] === a) n++; if (s[j] === b) n--; j++ } return j }
  const run = s => {
    let x = 0, i = 0, up = 0, dn = 21, low = 0; const st = []
    while (i < s.length) {
      const ch = s[i]
      if (ch === '^' || ch === '_') { const [t, j] = group(s, i + 1), b = run(t), y = ch === '^' ? -10 : 7; st.push(...move(b, x + 1, y, .58)); up = Math.min(up, y + 9); dn = Math.max(dn, 21 + y); const w = b.w * .58 + 2; if ((s[j] === '^' || s[j] === '_') && ch === '_') low = w; else { x += Math.max(w, low); low = 0 } i = j }
      else if (ch === '√') { const j = until(s, i + 2, '[', ']'), b = run(s.slice(i + 2, j - 1)); st.push([[x, 13], [x + 4, 11], [x + 8, 24], [x + 14, b.up - 5], [x + 17 + b.w, b.up - 5]], ...move(b, x + 15, 0, 1)); x += b.w + 20; up = Math.min(up, b.up - 5); i = j }
      else if (ch === '{') { const j = until(s, i + 1, '{', '}'), [a, d] = s.slice(i + 1, j - 1).split('|').map(run), w = Math.max(a.w, d.w) * .82 + 6; st.push(...move(a, x + (w - a.w * .82) / 2, -14, .82), ...move(d, x + (w - d.w * .82) / 2, 15, .82), [[x, 12], [x + w, 12]]); x += w + 5; up = Math.min(up, -15); dn = Math.max(dn, 37); i = j }
      else { const [w, ss] = glyph(ch); const l = Math.sin(x * 3.1 + s.length) * .9; st.push(...ss.map(q => q.map(([a, c]) => [x + a + (21 - c) * .14, c + l]))); x += w; i++ }
    }
    return { w: x, up, dn, st }
  }
  return run(str)
}

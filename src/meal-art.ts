import { c, e, l, p, r } from './draw'
import { dishBase, flecks, pile } from './recipe-art'

/** Dodatni koščki, kupčki in posode za zasebne recepte. */
const SH = 'rgba(70,40,15,.2)', GREEN = '#4f8f3a'
export const MEAL_BITS: Record<string, string> = {
  rak: p('M-4.5 2C-5-4 2-6 4.5-2C5.5 1 3 3.5 1 3C2.5 1 1.5-1 0-1C-2-1-2 2-4.5 2Z', '#f6a183', 'stroke="#cf6a48" stroke-width=".7"') + l('M-2.5-2l1 2M.3-3.6l.2 2.3M3-2.6l-1.3 1.6', '#fde0d3', .9) + p('M-4.5 2l-2 1.8 2.8.4Z', '#e8704e'),
  ravi: r(-4.6, -4.2, 9.2, 8.4, 1.4, '#eed39a', 8, 'stroke="#b98d45" stroke-width=".8" stroke-dasharray="1.3 .7"') + e(0, 0, 2.9, 2.6, '#f9e7bf', 0, 'stroke="#d5b06a" stroke-width=".6"') + e(-.6, -.8, 1.2, .7, '#fff8e4'),
  kivi: c(0, 0, 4.8, '#7fb03c', 'stroke="#7a5a2c" stroke-width=".9"') + c(0, 0, 1.6, '#f1f3cf') + [0, 45, 90, 135, 180, 225, 270, 315].map(t => `<g transform="rotate(${t})">${e(0, -2.7, .4, .8, '#27301a')}</g>`).join(''),
  pist: e(-1.5, 0, 2.6, 1.6, '#9fb950', 25, 'stroke="#6d842c" stroke-width=".5"') + e(2, 1, 2.2, 1.4, '#b9cb6c', -35, 'stroke="#6d842c" stroke-width=".5"'),
  zel: l('M-4-1q3-3 7 0M-3 1.5q3-2 6 1', '#8d2c6b', 1.6) + l('M-3.5-.2q3-2 5 0', '#d79cc2', .7), zelb: l('M-4-1q3-3 7 0M-3 1.5q3-2 6 1', '#e9dfa4', 1.6) + l('M-3-.3q3-2 5 0', '#fffbe0', .8),
  avoc: p('M-4 2Q-3-4 3-3.5Q5 1 0 3.5Q-3 4-4 2Z', '#c9dd86', 'stroke="#6f8f35" stroke-width=".8"') + p('M-2.5 1.5Q-2-2 1.8-2', 'none', 'stroke="#eef5c4" stroke-width="1"'),
  tof: r(-3.4, -3.2, 6.8, 6.4, 1.1, '#e0b878', 0, 'stroke="#95662c" stroke-width=".8"') + r(-2.2, -2.2, 4.4, 2, .7, '#f5dfb2'),
  mus: p('M-5 0Q-3-5 3-3.5Q6 0 3 3Q-3 5-5 0Z', '#3a3b4c', 'stroke="#20212d" stroke-width=".6"') + e(.4, 0, 3, 1.9, '#f2a65a', 0, 'stroke="#c9752c" stroke-width=".6"'),
  wbean: e(0, 0, 4, 2.7, '#f6ecd2', 25, 'stroke="#c9b07c" stroke-width=".7"') + l('M-2-.6q2-1.6 4 .2', '#fffdf4', .9),
  jam: e(0, 0, 5.4, 4.4, '#4b1d42') + e(-1.4, -1.3, 1.8, .9, '#8a4a7c', -20),
  burn: e(0, 0, 2.6, 1.8, 'rgba(150,85,25,.55)'),
}
const mash = (f: string, s: string, d: string, h: string) => e(0, 1, 12.5, 15, SH) + e(0, 0, 12.5, 14.5, f, 0, `stroke="${s}" stroke-width=".8"`) + l('M-8-7q5-4 9-1t7-2M-10-1q6-4 10-1t9-2M-9 5q6-4 10-1t8-2M-6 10q5-3 7-1t5-1', d, 1.5) + l('M-7-8q5-4 8-2M-9-2q5-3 8-1M-8 4q5-3 8-1', h, .9)
const sauce = (f: string, s: string, bits: string[]) => e(0, 1, 11.5, 13, SH) + e(0, 0, 11.5, 12.5, f, 0, `stroke="${s}" stroke-width=".8"`) + pile(0, 0, 8.5, 9.5, bits, 11, .95, 4) + l('M-7-7q3-3 6-3', 'rgba(255,255,255,.55)', 1.3)
export const MEAL_HEAPS: Record<string, () => string> = {
  patf: () => [[-3, -6], [3, 6]].map(([x, y]) => c(x + .5, y + 1.4, 9, SH) + c(x, y, 9, '#c98544', 'stroke="#84501f" stroke-width=".9"') + c(x, y, 6.8, '#d99a58') + flecks(x, y, 6.5, 6.5, 16, '#8a4f1c', x + 9) + flecks(x, y, 6.5, 6.5, 9, GREEN, x + 12)).join(''),
  pancf: () => [[0, 9], [1, 5], [-1, 1], [0, -3]].map(([x, y]) => e(x, y + 2.4, 12, 7.6, '#a8672a') + e(x, y, 12, 7.6, '#e3a452', 0, 'stroke="#a8672a" stroke-width=".8"')).join('') + e(0, -3, 9, 5.3, '#edb96c') + flecks(0, -3, 8, 4.5, 12, '#c07f35') + l('M-7-5q3-3 7-3', '#fbe0ad', 1.2),
  flatf: () => [[-3, -6], [3, 5]].map(([x, y]) => c(x + .5, y + 1.2, 9.6, SH) + c(x, y, 9.5, '#f1ddb0', 'stroke="#b98d45" stroke-width=".8"') + pile(x, y, 6.5, 6.5, ['burn'], 7, .8, 3 + x)).join(''),
  sparf: () => [[-8, -2, -4], [-4.5, 1, 2], [-1, -1.5, -2], [2.5, 1, 4], [6, -1, 1], [9, 1.5, 7]].map(([x, y, t]) => `<g transform="translate(${x} ${y + 1.5}) rotate(${t}) scale(.88)">${r(-1.3, -9, 3.6, 23, 1.6, SH) + r(-1.7, -10, 3.4, 23, 1.6, '#7aaa42', 0, 'stroke="#4c7422" stroke-width=".6"') + l('M-.7-4V11', '#b4d383', .8) + p('M-2.1-8Q-2.6-13.5 0-16Q2.6-13.5 2.1-8Z', '#56803a', 'stroke="#3b5c24" stroke-width=".6"') + l('M-1.2-10l1.2-1.6 1.2 1.6M-1-12.6l1-1.2 1 1.2M-1.5-2l1.6 1.4M1.4 3l-1.6 1.4', '#a890b8', .7)}</g>`).join('') + flecks(0, 2, 8, 9, 12, '#fff2c4'),
  jamh: () => sauce('#b91f45', '#861330', ['rasp']), marh: () => sauce('#f0962e', '#bb6a14', ['man']), berryh: () => sauce('#6b1f45', '#47122d', ['rasp', 'blue', 'cherry', 'blue']),
  ricey: () => e(0, 1, 12, 13, SH) + e(0, 0, 12, 12.5, '#f7d253', 0, 'stroke="#cf9f22" stroke-width=".7"') + pile(0, 0, 10.5, 11, ['grain'], 46, .8, 5).replace(/#cdbb8c/g, '#fbe79a') + flecks(0, -1, 7, 7, 9, GREEN),
  sweetmash: () => mash('#ee9440', '#bf6a1c', '#d2761f', '#ffc990') + flecks(0, 0, 9, 11, 9, GREEN),
  papf: () => e(0, 3, 12, 13, SH) + p('M-11-2Q-14 9-7 14Q0 17 7 14Q14 9 11-2Q0-8-11-2Z', '#cf3324', 'stroke="#8f1c12" stroke-width=".9"') + l('M-4 0Q-6 8-3 14M4 0Q6 8 3 14', '#9f2418', 1) + l('M-9 1Q-10 7-7 11', '#f4897a', 1.6) + e(0, -3, 10.6, 5, '#8f1c12') + pile(0, -4, 8.5, 3.6, ['beef', 'grain', 'beef', 'tomato'], 18, .7, 3) + `<g transform="translate(7 -12) rotate(18)">${p('M-7 2Q-7-4 0-5Q7-4 7 2Q0 5-7 2Z', '#cf3324', 'stroke="#8f1c12" stroke-width=".8"') + l('M0-4Q0-8 2-9', '#5d8f35', 2)}</g>`,
  cheesef: () => p('M-10-5C-9-15 4-16 10-8s2 18-5 20S-13 6-10-5Z', SH) + p('M-11-6C-10-16 3-17 9-9s2 18-5 20S-14 5-11-6Z', '#dca058', 'stroke="#9a5f24" stroke-width=".9"') + p('M-8-6C-7-13 2-14 6-8q1 4 1 8-1 7-4 9-2-2-4 0-6-3-7-15Z', '#f8df8e', 'stroke="#d6ab42" stroke-width=".7"') + pile(-1, -2, 5.5, 8, ['mush', 'tomato', 'mush'], 9, .7, 5) + flecks(0, -1, 7, 10, 16, GREEN),
  nugf: () => [[-5, -9, -20], [5, -6, 25], [-4, 1, 10], [5, 5, -15], [-3, 11, 18]].map(([x, y, t]) => e(x + .5, y + 1.2, 6, 4.3, SH, t) + e(x, y, 6, 4.3, '#a9a044', t, 'stroke="#6f6a22" stroke-width=".8"') + e(x - 1, y - 1.2, 3, 1.3, '#cfc672', t) + flecks(x, y, 4.5, 3, 7, '#5f7f2c', x + 20)).join(''),
  sopska: () => e(0, 1.5, 12, 13, 'rgba(70,40,15,.1)') + pile(0, 0, 10.5, 12, ['cucumber', 'tomato', 'pepy', 'tomato', 'cucumber', 'onion'], 24, .95, 8) + pile(0, -1, 7.5, 8.5, ['feta'], 9, .8, 5) + flecks(0, 0, 9, 11, 9, GREEN),
}
/** Kozarec od strani: plasti od dna proti vrhu. */
const glass = (cols: string[], bit: string) => {
  const n = cols.length, X = (y: number) => 3 * (y - 12) / 40, lay = cols.map((f, i) => { const b = 52 - i * 36 / n, t = 52 - (i + 1) * 36 / n; return p(`M${16 + X(t)} ${t}Q32 ${t + 4} ${48 - X(t)} ${t}L${48 - X(b)} ${b}Q32 ${b + 4.5} ${16 + X(b)} ${b}Z`, f) + flecks(32, (b + t) / 2 + 2, 12, 2, 16, 'rgba(90,50,15,.28)', i + 2) }).join('')
  return dishBase + e(32, 55, 15, 3.6, SH) + p('M16 12H48L45 52Q32 57 19 52Z', '#f4efe4', 'stroke="#cfc6b3"') + lay + e(32, 16, 15.6, 3.4, cols[n - 1]) + pile(32, 14, 10, 2.6, [bit], 7, 1, 3) + l('M16 12L19 52Q32 57 45 52L48 12', '#b9b09c', .9) + l('M20.5 20L22.8 48', 'rgba(255,255,255,.7)', 1.8)
}
export const MEAL_KINDS: Record<string, (a: string[]) => string> = {
  plasti: a => glass(a.slice(0, -1), a[a.length - 1]),
  drink: a => e(32, 34, 31, 29.5, 'rgba(60,45,25,.1)') + e(33, 57.5, 15, 3.6, SH) + l('M37 30L43 2.5', '#cf4a3a', 2.6) + l('M37.8 26L42.6 4.5', '#f4a59a', .8) + p('M18 12H46L42.5 55Q32 59 21.5 55Z', '#f6f2e8', 'stroke="#b9b09c" stroke-width=".9"') + p('M18.9 18Q32 22 45.1 18L42.3 54Q32 58 21.7 54Z', a[0]) + e(32, 18.3, 13, 3.2, a[0], 0, 'stroke="rgba(60,30,10,.25)" stroke-width=".7"') + e(32, 18, 10.5, 2.1, 'rgba(255,255,255,.45)') + flecks(32, 38, 10, 14, 30, 'rgba(70,30,10,.3)', 6) + pile(28, 17, 7, 1.6, a.slice(1), 5, .95, 4) + l('M22.5 22L25 50', 'rgba(255,255,255,.65)', 2) + pile(12, 52, 6, 3, a.slice(1), 4, .95, 3) + pile(52, 52, 5, 3, a.slice(1), 3, .95, 8),
  ciab: a => dishBase + `<g transform="rotate(-14 32 32)">${[[20, 0], [44, 1]].map(([y, i]) => r(5, y - 9, 54, 21, 8, SH) + r(5, y - 11, 54, 21, 8, '#c98a3e', 0, 'stroke="#8a5518" stroke-width=".9"') + r(7.5, y - 9, 49, 16.5, 6, '#f7e6bd') + flecks(32, y - 1, 21, 6, 16, '#dcbf85', 5 + i) + pile(32, y - 1, 20, 5.2, a, 20, .88, 4 + i)).join('') + flecks(32, 32, 20, 18, 18, GREEN)}</g>`,
  rog: a => dishBase + e(32, 47, 23, 6, SH) + p('M9 47Q5 41 11 37Q32 31 53 37Q59 41 55 47Q32 54 9 47Z', '#c98a3e', 'stroke="#8a5518" stroke-width=".9"') + pile(32, 38, 21, 4.5, a, 30, .95, 5) + p('M7 40Q7 22 21 15Q32 10 43 15Q57 22 57 40Q53 42 50 37Q32 28 14 37Q11 42 7 40Z', '#dca04c', 'stroke="#8a5518" stroke-width="1"') + l('M15 36Q14 24 20 17M24 32.5Q22 20 26 13.5M40 32.5Q42 20 38 13.5M49 36Q50 24 44 17', '#9c6420', 1.3) + l('M10 34Q11 24 18 19M28 17Q32 15.5 36 17M46 20Q51 24 52.5 30', '#f7d593', 1.5),
  sladkik: a => dishBase + pile(32, 34, 24, 20, ['lamb'], 20, 1, 6) + `<g transform="rotate(-16 32 32)">${e(32, 35, 25, 15, SH) + p('M6 33Q10 17 32 17T58 31Q55 48 32 48T6 33Z', '#a9522c', 'stroke="#6f3016" stroke-width=".9"') + p('M11 33Q15 22 32 22T53 32Q50 43 32 43T11 33Z', '#f29a45', 'stroke="#c96f1e" stroke-width=".8"') + l('M15 30q5-5 9-5M40 25q6 1 9 5', '#ffcd95', 1.2)}</g>` + pile(32, 31, 15, 7.5, a, 26, .9, 5) + e(33, 29, 5, 3, '#fffdf8', -12, 'stroke="#ddd3bd" stroke-width=".6"') + flecks(32, 31, 14, 7, 22, GREEN),
}

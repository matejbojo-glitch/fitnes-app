import { at, c, e, l, p, r } from './draw'
import { B, dishBase, flecks, pile, SWEETISH } from './recipe-art'

/** Oblike tortilj, sendvičev in skled, da se podobne jedi ločijo že na prvi pogled. */
const SH = 'rgba(70,40,15,.2)', GREEN = '#4f8f3a', TORT = '#ecc98c', EDGE = '#b0803e', CRUST = '#a8692f', CR = '#7d4a1c', CRUMB = '#e6b878'
const spots = (x: number, y: number, a: number, b: number, n: number, s = 6) => flecks(x, y, a, b, n, '#b9793a', s)
const turn = (x: number, y: number, t: number, s: string, k = 1) => `<g transform="translate(${x} ${y}) rotate(${t}) scale(${k})">${s}</g>`
const zig = (x: number, y: number, w: number, col: string) => l(`M${x} ${y}` + Array.from({ length: 7 }, (_, i) => `l${w / 7} ${i % 2 ? -6 : 6}`).join(''), col, 1.8)
const herbs = (a: string[], x: number, y: number, w: number, h: number, n: number) => SWEETISH.test(a.join()) ? '' : flecks(x, y, w, h, n, GREEN)

/* ---------- tortilje ---------- */
const tortillas: Record<string, (a: string[]) => string> = {
  // Papirnat stožec, nadev gleda iz vrha.
  konus: a => dishBase + turn(32, 33, 18, e(2, 4, 15, 25, SH) + p('M-17-9Q0-25 17-9L2 27Q0 29-2 27Z', TORT, `stroke="${EDGE}" stroke-width=".9"`) + spots(0, -8, 13, 7, 16) + pile(0, -12, 14, 8, a, 34, .95, 4) + p('M-17-8Q-6-1 3-5T17-8L2 27Q0 29-2 27Z', TORT, `stroke="${EDGE}" stroke-width=".9"`) + spots(0, 3, 9, 7, 12, 3) + p('M-13 1L12 3L2 27Q0 29-2 27Z', '#fffdf8', 'stroke="#cfc6b3" stroke-width=".8"') + l('M-9 6L9 8M-7 11L7 13M-5 16L5 18M-3 21L3 23', '#c9574a', 1.3)),
  // Zvitek, prerezan na pol; prerez pokaže nadev.
  wrap: a => dishBase + [[21, 35, -14], [43, 30, 12]].map(([x, y, t], i) => turn(x, y, t, r(-9, -18, 20, 41, 8, SH) + p('M-10-11V16Q-10 23 0 23T10 16V-11Z', TORT, `stroke="${EDGE}" stroke-width=".9"`) + spots(0, 7, 8, 12, 18, 4 + i) + l('M-7-3V15', '#fbe7bd', 1.3) + l('M4-4Q7 6 3 21', '#cda35f', 1) + e(0, -11, 10, 8.5, '#f6dfae', 0, `stroke="${EDGE}" stroke-width=".9"`) + e(0, -11, 7.8, 6.5, '#8a5a30') + pile(0, -11, 6, 4.8, a, 15, .68, 4 + i))).join(''),
  // Dve pokončni prepognjeni tortilji, naloženi do roba.
  taco: a => dishBase + [[32, 21, 2], [32, 43, 5]].map(([x, y, s]) => e(x, y + 9, 24, 4, SH) + p(`M${x - 23} ${y + 6}Q${x - 20} ${y - 15} ${x + 2} ${y - 15}T${x + 23} ${y + 4}Z`, '#d9ab62', `stroke="${EDGE}" stroke-width=".8"`) + pile(x, y - 2, 19, 7.5, a, 34, .9, s) + p(`M${x - 24} ${y + 8}Q${x - 21} ${y - 4} ${x - 9} ${y - 3}T${x + 9} ${y - 2}T${x + 24} ${y + 8}Q${x} ${y + 12} ${x - 24} ${y + 8}Z`, TORT, `stroke="${EDGE}" stroke-width=".9"`) + spots(x, y + 4, 19, 4, 18, s)).join(''),
  // Odprta tortilja, nadev po sredini.
  ploska: a => dishBase + e(33, 34, 28, 27, SH) + p('M32 5Q52 4 58 22Q62 42 47 54Q32 62 16 54Q2 43 6 24Q12 6 32 5Z', TORT, `stroke="${EDGE}" stroke-width="1"`) + spots(32, 32, 25, 25, 46) + l('M11 24Q16 11 30 9', '#fbe7bd', 1.5) + turn(32, 32, -28, a.map((b, i) => pile(0, -11 + i * 22 / (a.length - 1), 20, 3.2, [b], 10, .95, 3 + i)).join('') + (SWEETISH.test(a.join()) ? '' : zig(-19, -3, 38, '#fffdf8'))) + herbs(a, 32, 32, 18, 14, 12),
  // Cel zvitek v papirju, zraven solata.
  burito: a => dishBase + pile(19, 46, 14, 9, ['lamb'], 18, 1, 4) + turn(34, 29, -32, r(-24, -8, 50, 21, 10, SH) + r(-25, -10, 50, 20, 10, TORT, 0, `stroke="${EDGE}" stroke-width=".9"`) + spots(-4, 0, 18, 7, 26) + l('M-18-6H8', '#fbe7bd', 1.5) + l('M-16 7Q-2-2 12-9M-4 9Q6 2 16-6', '#cda35f', 1) + e(20.5, 0, 6.5, 9.6, '#f6dfae', 0, `stroke="${EDGE}" stroke-width=".9"`) + e(20.8, 0, 4.8, 7.6, '#8a4a2a') + pile(20.8, 0, 3.6, 6, a, 12, .62, 3) + p('M-26-11H-4L-8 11H-26Q-29 0-26-11Z', '#e9e4da', 'stroke="#b8b0a0" stroke-width=".8"') + l('M-22-8L-20 8M-15-9L-16 9M-9-8L-11 8', '#c9c2b4', 1)),
  // Zložena po četrtinah v trikotnik: štirje sloji.
  cetrt: a => dishBase + turn(32, 33, -6, p('M-25 17Q-3-31 2-23T27 16Q0 29-25 17Z', SH) + a.map((b, i) => { const y = 12 - i * 3.4; return p(`M-25 ${y + 3}Q0 ${y + 16} 26 ${y + 2}L25 ${y - 1}Q0 ${y + 11}-25 ${y}Z`, TORT, `stroke="${EDGE}" stroke-width=".7"`) + Array.from({ length: 9 }, (_, j) => at(-21 + j * 5.2, +(y + 5.5 - Math.abs(j - 4) ** 2 * .36).toFixed(1), B[b], .72)).join('') }).join('') + p('M-25 2Q-4-32 1-28T26 1Q0 14-25 2Z', TORT, `stroke="${EDGE}" stroke-width="1"`) + l('M-12-8L8 5M-7-15L15 0M-17-1L0 7', '#a8692f', 1.9) + spots(0, -6, 14, 10, 20) + l('M-18-4Q-6-22-1-24', '#fbe7bd', 1.3)),
  // Zvitek, narezan na polžke.
  polzki: a => dishBase + [[32, 15], [16, 27], [48, 27], [22, 46], [43, 46]].map(([x, y], i) => turn(x, y, i * 50, c(.8, 1.6, 10.6, SH) + c(0, 0, 10.4, TORT, `stroke="${EDGE}" stroke-width=".9"`) + c(0, 0, 8.6, '#fbe9c4') + pile(0, 0, 7, 7, a, 17, .6, 3 + i) + l('M0 0q3-3 4 1t-5 4-6-5 7-7 8 6', TORT, 1.7))).join('') + pile(32, 31, 5, 4, ['lamb'], 5, .9, 4),
  // V ponvi popečena in narezana na trikotnike.
  trik: a => dishBase + pile(32, 53, 15, 4, ['lettuce'], 12, .9, 4) + [[17, 31, -24], [47, 31, 24], [32, 27, 0]].map(([x, y, t], i) => turn(x, y, t, p('M1-20L-12 15Q1 21 15 15Z', SH) + p('M0-19L-13 14Q0 21 13 14Z', '#d9ab62', `stroke="${EDGE}" stroke-width=".8"`) + pile(0, 14, 10.5, 2.6, a, 14, .8, 4 + i) + p('M0-22L-12.5 9.5Q0 16 12.5 9.5Z', TORT, `stroke="${EDGE}" stroke-width=".9"`) + l('M-3-8L5-3M-6-1L7 6M-9 6L1 11', '#8a4f1c', 1.7) + spots(0, 2, 6, 8, 12, i + 2))).join(''),
  // Kalcone: zlat polmesec s stisnjenim robom.
  kalcone: a => dishBase + turn(32, 31, -14, p('M-26 13Q-24-21 2-21T28 13Q0 21-26 13Z', SH) + p('M-27 11Q-25-22 0-22T27 11Q0 18-27 11Z', '#dda04a', 'stroke="#8f5a1e" stroke-width="1"') + Array.from({ length: 11 }, (_, i) => { const t = Math.PI * (1 + (i + .5) / 11); return c(+(Math.cos(t) * 25.5).toFixed(1), +(9 + Math.sin(t) * 29.5).toFixed(1), 3.1, '#e9b868', 'stroke="#8f5a1e" stroke-width=".7"') }).join('') + l('M-14-4Q-9-14 2-15', '#fbe0a4', 2.4) + l('M-8 3l4-6M1 4l3-7M10 3l3-6', '#8f5a1e', 1.5) + flecks(0, -3, 17, 9, 24, GREEN)) + pile(32, 50, 17, 4, a, 16, .8, 4),
  // Žepek iz listnatega testa z vtisnjenim robom.
  zepek: a => dishBase + [[21, 23, -10], [43, 41, 8]].map(([x, y, t], i) => turn(x, y, t, r(-13, -11, 28, 25, 3, SH) + r(-14, -12.5, 28, 25, 3, '#e0a650', 0, 'stroke="#8f5a1e" stroke-width=".9"') + l('M-11.5-10.5v3M-8-10.5v3M-4.5-10.5v3M-1-10.5v3M2.5-10.5v3M6-10.5v3M9.5-10.5v3M-11.5 7.5v3M-8 7.5v3M-4.5 7.5v3M-1 7.5v3M2.5 7.5v3M6 7.5v3M9.5 7.5v3', '#9c6420', 1) + r(-10.5, -6.5, 21, 13, 4, '#efbf6c', 0, 'stroke="#c08a38" stroke-width=".7"') + l('M-7-4H3', '#fde7b4', 2) + p('M-5 2L0-2L5 2L0 5Z', '#c8402a', 'stroke="#8f5a1e" stroke-width=".8"') + flecks(0, 0, 11, 9, 9, GREEN, 3 + i))).join('') + pile(45, 17, 8, 5, a, 8, .9, 5),
}

/* ---------- sendviči in kruh ---------- */
const slice = (w: number, h: number) => p(`M${-w} ${-h * .3}Q${-w * 1.05} ${-h} ${-w * .45} ${-h}H${w * .45}Q${w * 1.05} ${-h} ${w} ${-h * .3}Q${w * .86} 0 ${w * .9} ${h * .75}Q${w * .9} ${h} ${w * .6} ${h}H${-w * .6}Q${-w * .9} ${h} ${-w * .9} ${h * .75}Q${-w * .86} 0 ${-w} ${-h * .3}Z`, CRUST, `stroke="${CR}" stroke-width=".9"`)
const toastTri = (fill: string, a: string[], s: number) => p('M-11 9L0-10L12 9Z', SH) + p('M-12 7.5L0-12L12 7.5Z', CRUST, `stroke="${CR}" stroke-width=".8"`) + p('M-9 5.8L0-9L9 5.8Z', fill) + pile(0, 1, 5.5, 3.6, a, 9, .62, s)
const breads: Record<string, (a: string[]) => string> = {
  // Dve veliki rezini domačega kruha.
  rezini: a => dishBase + [[20, 31, -10], [45, 33, 8]].map(([x, y, t], i) => turn(x, y, t, e(1, 2, 13.5, 21, SH) + slice(13, 20) + turn(0, 0, 0, slice(10.6, 17.4).replace(CRUST, CRUMB).replace(CR, '#d09a50')) + pile(0, 0, 8.5, 14, a, 34, .88, 4 + i) + flecks(0, 0, 8, 13, 10, GREEN, 2 + i))).join(''),
  // Ena velika rezina s celo burato.
  burata: a => dishBase + turn(32, 32, -8, e(1, 3, 25, 22, SH) + slice(24, 21).replace(CRUST, '#d9a03a') + slice(20.6, 18).replace(CRUST, '#f4d47c').replace(CR, '#d9ab48')) + pile(32, 33, 18, 14, a, 36, 1, 5) + c(33, 33, 9, SH) + c(32, 31.5, 9, '#fffdf8', 'stroke="#d8cfbd" stroke-width=".9"') + p('M26 31Q32 27 38 31Q36 37 32 36T26 31Z', '#fff7e2', 'stroke="#e6dcc4" stroke-width=".7"') + e(29, 27, 3, 1.5, '#fff', -25) + at(37, 26, B.herb, 1.3) + flecks(32, 32, 19, 15, 14, GREEN),
  // Namaz v skledici, okoli popečeni trikotniki.
  namaz: a => dishBase + [[47, 17, 24], [51, 35, 38], [39, 50, 56]].map(([x, y, t]) => turn(x, y, t, toastTri(CRUMB, ['burn'], 3), 1.05)).join('') + c(24, 30.5, 16.5, SH) + c(23, 28.5, 16.5, '#5f7f9a', 'stroke="#3f5a70" stroke-width=".9"') + c(23, 28.5, 14, '#fbf0c8') + pile(23, 28.5, 11.5, 11.5, a, 34, .8, 5) + flecks(23, 28, 11, 11, 14, GREEN),
  // Štirje namazani trikotniki.
  trikotniki: a => dishBase + [[19, 21, 0], [32, 19, 180], [45, 21, 0], [25, 44, 0], [39, 43, 180]].map(([x, y, t], i) => turn(x, y, t, toastTri('#f3dcb4', a, 3 + i), 1.02)).join('') + flecks(32, 32, 20, 18, 16, GREEN),
  // Majhni krekerji v dveh vrstah.
  krekerji: a => dishBase + [[18, 18, -5], [33, 15, 3], [48, 19, 6], [16, 37, 4], [32, 34, -4], [48, 38, 3], [25, 52, 5], [41, 53, -5]].map(([x, y, t], i) => turn(x, y, t, r(-6, -7, 14, 16, 2, SH) + r(-7, -8, 14, 16, 2, '#cf9a4c', 0, 'stroke="#8a5518" stroke-width=".8"') + [[-5, -6], [5, -6], [-5, 6], [5, 6]].map(([u, v]) => c(u, v, .6, '#7d4a1c')).join('') + e(0, 0, 5.4, 6, '#fffdf8', 0, 'stroke="#ddd3bd" stroke-width=".6"') + pile(0, 0, 3.2, 3.6, a, 5, .72, 2 + i) + flecks(0, 0, 4, 4, 4, GREEN, i + 2))).join(''),
  // Dva velika zapečena toasta s stopljenim sirom.
  zapecena: a => dishBase + [[22, 23, -9], [42, 42, 7]].map(([x, y, t], i) => turn(x, y, t, r(-13, -12, 29, 28, 4, SH) + r(-14.5, -14, 29, 28, 4, CRUST, 0, `stroke="${CR}" stroke-width=".9"`) + p('M-11.5-10Q-4-13 3-11T12-9Q14 0 11.5 10Q8 15 5 11T-3 12-9 11Q-14 2-11.5-10Z', '#f8cf5c', 'stroke="#d9a02c" stroke-width=".8"') + pile(0, 0, 9, 8.5, a, 17, .9, 4 + i) + e(-4, 3, 4, 2.4, '#fbe7a0', 20, 'opacity=".9"') + e(5, -4, 3.6, 2.2, '#fbe7a0', -15, 'opacity=".9"') + flecks(0, 0, 10, 10, 8, GREEN, i + 2))).join(''),
  // Odprta žemlja: dve okrogli polovici.
  zemlja: a => dishBase + [[21, 25, 0], [43, 40, 1]].map(([x, y, i]) => c(x + 1, y + 2, 15, SH) + c(x, y, 14.8, '#c98a3e', 'stroke="#8a5518" stroke-width="1"') + c(x, y, 12.3, '#f7e0b0') + pile(x, y, 9.5, 9.5, a, 24, .85, 3 + i) + p(`M${x - 7} ${y - 6}L${x + 3} ${y - 8}L${x + 7} ${y + 2}L${x - 3} ${y + 5}Z`, '#f9cf4a', 'stroke="#d8a520" stroke-width=".7" opacity=".93"') + pile(x, y, 6, 6, a, 8, .8, 7 + i) + l(`M${x - 9} ${y + 2}q4-5 8 0t9-1`, '#f2a08c', 1.8)).join(''),
  // Na žaru stisnjen sendvič, prerezan na dve polovici: prvi barvi sta nadeva, tretja namaz.
  panini: a => dishBase + [[32, 21, -5], [32, 44, 4]].map(([x, y, t], i) => turn(x, y, t, e(0, 11, 24, 4, SH) + r(-23, 3, 46, 7, 3, '#b5763a', 0, `stroke="${CR}" stroke-width=".9"`) + r(-22, .5, 44, 3.6, 1.7, a[2]) + r(-22, -2.5, 44, 4, 1.8, a[1], 0, 'stroke="rgba(60,30,10,.25)" stroke-width=".5"') + p('M-22-5H22Q23 0 18-1T12 2 6-1 1 4-5 0-11 2-16-1-22-1Z', a[0], 'stroke="rgba(90,60,20,.3)" stroke-width=".6"') + r(-23, -13, 46, 9, 4, '#c98a46', 0, `stroke="${CR}" stroke-width=".9"`) + l('M-18-11l3 6M-11-11l3 6M-4-11l3 6M3-11l3 6M10-11l3 6M17-11l3 6', '#6b3d15', 1.7) + spots(0, 6.5, 20, 2, 12, 3 + i))).join(''),
  // Trikotni polovici v slojih z nabodalom: barve od spodaj navzgor.
  klub: a => dishBase + [[20, 36, -10], [44, 33, 9]].map(([x, y, t], i) => turn(x, y, t, e(0, 17, 14, 3.5, SH) + r(-12.5, 11, 25, 6, 2, CRUMB, 0, `stroke="${CR}" stroke-width=".9"`) + a.map((f, j) => l(`M-12 ${9.5 - j * 4}q3 2.6 6 0t6 0 6 0 6 0`, f, 4.4)).join('') + (y => r(-12.5, y - 6.5, 25, 6, 2, CRUMB, 0, `stroke="${CR}" stroke-width=".9"`) + p(`M-12.5 ${y - 6}L-3 ${y - 13}H16L12.5 ${y - 6}Z`, CRUST, `stroke="${CR}" stroke-width=".9"`) + spots(2, y - 9.5, 8, 2, 8, 4 + i) + l(`M1 ${y - 9}V${y - 19}`, '#c9a36a', 1.5) + c(1, y - 19, 2.6, i ? '#3d3a2a' : '#d8402c'))(10 - a.length * 4))).join(''),
  // Zaprta ciabatta: nadev gleda ob strani.
  ciabz: a => dishBase + turn(32, 32, -20, e(1, 12, 28, 7, SH) + r(-28, 2, 56, 13, 6.5, '#c98a3e', 0, 'stroke="#8a5518" stroke-width="1"') + r(-26.5, 1.5, 53, 5, 2.5, '#f7e6bd') + pile(0, 0, 25, 4.2, a, 40, 1, 5) + p('M-28-1Q-30-17-16-17H16Q30-17 28-1Q14 2 0 0T-28-1Z', '#d79a4a', 'stroke="#8a5518" stroke-width="1"') + l('M-21-11Q-8-15 12-14', '#f8dca0', 2.2) + l('M-14-7q5-3 9 0M2-7q5-3 9 0M14-5q4-2 7 1', '#b0742c', 1.2) + flecks(0, -9, 23, 5, 34, '#fff6e0', 7)),
  // Ena izdolbena in zapečena ciabatta, polna nadeva.
  ladja: a => dishBase + turn(32, 32, -24, r(-28, -11, 59, 27, 13, SH) + r(-29.5, -13.5, 59, 27, 13, '#c98a3e', 0, 'stroke="#8a5518" stroke-width="1"') + r(-26, -10, 52, 20, 10, '#8f3a1e') + pile(0, 0, 22.5, 7.5, a, 46, .95, 5) + Array.from({ length: 9 }, (_, i) => e(-20 + i * 5, i % 3 * 4 - 4, 4.6, 2.5, i % 2 ? '#f9d873' : '#fbe9ad', i * 40, 'opacity=".88"')).join('') + pile(0, 0, 20, 6, a, 12, .8, 9) + l('M-22-11.8H14', '#f3cf8c', 1.6) + flecks(0, 0, 21, 7, 16, GREEN)),
  // Zapečena ciabatta, prerezana počez; polovici stojita s prerezom proti nam.
  ciabk: a => dishBase + [[20, 32, -8], [45, 33, 7]].map(([x, y, t], i) => turn(x, y, t, e(0, 15, 13, 4, SH) + r(-12, 5, 24, 10, 4, '#f2d9a2', 0, 'stroke="#8a5518" stroke-width="1.6"') + flecks(0, 10, 9, 3, 9, '#cfa765', 3 + i) + pile(0, 1, 10.5, 5, a, 24, .92, 4 + i) + p('M-12-3Q-13-17 0-17T12-3Q5-1 0-3T-12-3Z', '#f2d9a2', 'stroke="#8a5518" stroke-width="1.6"') + p('M-12-8Q-11-19 1-19T12-8Q6-14 0-14T-12-8Z', '#d79a4a', 'stroke="#8a5518" stroke-width=".8"') + flecks(0, -8, 8, 3, 9, '#cfa765', 5 + i))).join(''),
  // Obložena spodnja polovica, pokrov ob strani.
  ciabo: a => dishBase + turn(32, 20, -16, r(-25, -7, 53, 20, 9, SH) + r(-27, -9.5, 53, 19, 9, '#d79a4a', 0, 'stroke="#8a5518" stroke-width="1"') + l('M-19-5Q-5-8 14-6', '#f8dca0', 2.2) + l('M-15 1q5-3 9 0M0 1q5-3 9 0M13 2q4-2 7 1', '#b0742c', 1.2) + flecks(0, 0, 22, 6, 30, '#fff6e0', 7)) + turn(32, 41, -16, r(-26, -8, 55, 23, 10, SH) + r(-28, -11, 55, 22, 10, '#c98a3e', 0, 'stroke="#8a5518" stroke-width="1"') + r(-25.5, -8.5, 50, 17, 7.5, '#fdf5e0') + a.map((b, i) => pile(-18 + i * 36 / (a.length - 1), 0, 6, 6.5, [b], 8, .95, 3 + i)).join('')),
}

/* ---------- sklede, krožniki in ponve ---------- */
const round = (rim: string, edge: string, inner: string, col: string, shine = 'rgba(255,255,255,.65)') => e(32, 34, 31, 29.5, 'rgba(60,45,25,.16)') + c(32, 32, 30.5, rim, `stroke="${edge}" stroke-width=".9"`) + c(32, 32, 27, inner) + c(32, 32.6, 25.8, col) + c(32, 32, 25.6, 'none', 'stroke="rgba(50,25,5,.22)" stroke-width="2"') + l('M6.5 22A28 28 0 0 1 21 7', shine, 1.6)
const POTS: Record<string, [(col: string) => string, number]> = {
  bela: [col => round('#efe7d8', '#cdbfa4', '#d9ccb4', col), 23.5], modra: [col => round('#5b7fa3', '#3c5a78', '#c9d7e3', col), 23.5], zelena: [col => round('#7f9a78', '#566f50', '#d5dfcc', col), 23.5], roza: [col => round('#d99a93', '#aa6a63', '#f4ddd8', col), 23.5], temna: [col => round('#4b4a4d', '#2b2a2c', '#6b696d', col, 'rgba(255,255,255,.35)'), 23.5],
  les: [col => round('#b57a42', '#7a4b20', '#8f5a2a', col, '#e0b07a') + l('M4 36q3 12 11 17M60 30q0 12-8 22M12 11q8-7 18-8', '#8f5a2a', 1), 23.5],
  globok: [col => e(32, 34, 31, 29.5, 'rgba(60,45,25,.16)') + c(32, 32, 30.5, '#ffffff', 'stroke="#d5cab5" stroke-width=".9"') + c(32, 32, 29, 'none', 'stroke="#5f7f9a" stroke-width="1"') + c(32, 32, 25, '#e9e1d0') + c(32, 32.5, 24, col) + c(32, 32, 24.2, 'none', 'stroke="rgba(50,25,5,.18)" stroke-width="1.6"') + l('M8 22A26 26 0 0 1 21 8.5', '#eef2f5', 1.5), 20.5],
  ploski: [() => dishBase, 20],
  ponev: [col => r(46, 46, 20, 8, 3.5, '#2b2927', 45) + c(30.5, 31.8, 28, SH) + c(30.5, 30.5, 28, '#3a3835') + c(30.5, 30.5, 25, '#5a5650') + c(30.5, 31, 23.5, col), 22],
  paela: [col => r(0, 24, 9, 16, 5, '#7c8287') + r(55, 24, 9, 16, 5, '#7c8287') + c(32, 34, 27.5, SH) + c(32, 32, 27.5, '#9aa0a5', 'stroke="#6b7176" stroke-width=".9"') + c(32, 32, 25.2, '#c9cdd0') + c(32, 32.4, 24, col) + l('M8 22A26 26 0 0 1 21 8.5', '#eef1f3', 1.3), 21.5],
  lonec: [col => r(-1, 25, 10, 15, 5, '#a5332a', 0, 'stroke="#701d16" stroke-width=".9"') + r(55, 25, 10, 15, 5, '#a5332a', 0, 'stroke="#701d16" stroke-width=".9"') + c(32, 34, 27.5, SH) + c(32, 32, 27.5, '#c2443a', 'stroke="#701d16" stroke-width=".9"') + c(32, 32, 24.5, '#f5eee2') + c(32, 32.6, 23.3, col) + c(32, 32, 23.2, 'none', 'stroke="rgba(50,25,5,.2)" stroke-width="1.8"') + l('M9 23A25 25 0 0 1 21 10', '#eaa39c', 1.5), 21],
  pekac: [col => e(32, 34, 31, 23, SH) + e(32, 32, 31, 23, '#d98a4a', 0, 'stroke="#9a5526" stroke-width="1"') + e(32, 32, 27.5, 19.5, '#f5e6cc') + e(32, 32.5, 26.5, 18.6, col) + l('M6 24Q12 14 25 11', '#f5c69a', 1.6), 17],
  oval: [col => e(32, 34, 31, 24, SH) + e(32, 32, 31, 24, '#ffffff', 0, 'stroke="#d5cab5" stroke-width=".9"') + e(32, 32, 26.5, 19.5, '#f0eadd') + e(32, 32.4, 25.8, 18.8, col) + l('M7 23Q13 14 25 10.5', '#fff', 1.6), 18],
}
const wide = (v: string) => /pekac|oval/.test(v) ? 1.45 : 1
type Lay = (x: number, y: number, R: number, w: number, a: string[], col: string) => string
const LAYS: Record<string, Lay> = {
  mes: (x, y, R, w, a) => pile(x, y, R * w, R, a, Math.round(R * R * w / 9.5), .9, a.length + Math.round(R)),
  // Malo velikih kosov, da se oblika testenin vidi.
  velik: (x, y, R, w, a) => pile(x, y, R * w * .97, R * .97, a, Math.round(R * R * w / 19), 1.3, a.length + 3),
  // Prvi koščki so podlaga, ostali kupček na sredini.
  kup: (x, y, R, w, a) => pile(x, y, R * w, R, [a[0]], Math.round(R * R * w / 7), .9, 4) + e(x, y + 1.5, R * w * .62, R * .58, SH) + pile(x, y, R * w * .58, R * .54, a.slice(1), Math.round(R * R * w / 20), 1.05, 6),
  // Vsaka sestavina v svojem pasu.
  pasovi: (x, y, R, w, a) => a.map((b, i) => { const X = -R * w + (i + .5) * 2 * R * w / a.length, h = R * Math.sqrt(1 - (X / (R * w)) ** 2); return turn(x, y, wide('') && w > 1 ? 0 : -18, pile(X, 0, R * w / a.length * .9, h, [b], Math.round(h * R * w / a.length / 4.4) + 3, .92, 3 + i)) }).join(''),
  // Vsaka sestavina v svojem delu kroga.
  deli: (x, y, R, w, a) => a.map((b, i) => { const t = -1.9 + i * 6.283 / a.length, k = a.length > 4 ? .36 : .42; return pile(x + Math.cos(t) * R * w * .58, y + Math.sin(t) * R * .58, R * w * k, R * k, [b], 13, .95, 3 + i) }).join(''),
  // Gladka podlaga z vrtincem, obloga v polmesecu ob robu.
  polmesec: (x, y, R, w, a, col) => e(x + R * .15, y + R * .1, R * w * .95, R * .95, col) + l(`M${x - 1} ${y + 2}q6-6 11 0t-5 12-16-3`, 'rgba(255,255,255,.55)', 2.2) + l(`M${x} ${y + 4}q5-5 9 0t-5 9-12-3`, 'rgba(90,50,15,.16)', 1.3) + Array.from({ length: 9 }, (_, i) => { const t = 2.3 + i * .43; return pile(x + Math.cos(t) * R * w * .74, y + Math.sin(t) * R * .74, 4.2, 4.2, a, 4, .95, 3 + i) }).join(''),
  // Zviti rezanci s prelivom in oblogo na sredini; prva beseda za barvo je barva testenin.
  rezanci: (x, y, R, _w, a) => { const [f, s, d] = a, pasta = (q: number, n: number, k: number) => Array.from({ length: n }, (_, i) => { const t = i * 6.283 / n + k, u = Math.cos(t) * q, v = Math.sin(t) * q; return `<g transform="translate(${(x + u).toFixed(1)} ${(y + v).toFixed(1)}) rotate(${Math.round(t * 57 + 40)})">${l('M-9 2Q0-8 9 2M-9 4.6Q0-5.4 9 4.6M-9 7.2Q0-2.8 9 7.2', d, 2.6) + l('M-9 2Q0-8 9 2M-9 4.6Q0-5.4 9 4.6M-9 7.2Q0-2.8 9 7.2', f, 1.7)}</g>` }).join(''); return pasta(R * .78, 12, 0) + pasta(R * .42, 7, .4) + (s === '-' ? '' : e(x, y, R * .8, R * .72, s, -10, 'stroke="rgba(60,15,0,.3)" stroke-width=".7"')) + pile(x, y, R * .56, R * .48, a.slice(3), s === '-' ? 20 : 11, 1, 5) },
}
const vessel = (a: string[]) => {
  const [v, how, col, ...bits] = a, [base, R] = POTS[v], x = v === 'ponev' ? 30.5 : 32, y = v === 'ponev' ? 31 : 32.5
  return base(col) + LAYS[how](x, y, R, wide(v), bits, col) + herbs(bits, x, y, R * .9 * wide(v), R * .9, 14)
}
const bowls: Record<string, (a: string[]) => string> = {
  // posoda razporeditev #podlaga koščki …
  v: vessel,
  // Ponev z nabodali čez rob.
  nabodala: a => vessel(a) + [[27, 23, -24], [33, 38, -24]].map(([x, y, t]) => turn(x, y, t, r(-26, .5, 54, 2, 1, SH) + r(-27, -1, 54, 1.9, .9, '#d9b57a', 0, 'stroke="#9a7434" stroke-width=".5"') + [-15, -6, 3, 12].map(u => at(u, 0, B.grill, 1.25)).join(''))).join(''),
  // Banana, prerezana po dolgem, z jogurtom in sadjem.
  ladjica: a => POTS.oval[0]('#f7f2e6') + [[32, 24, 0], [32, 41, 180]].map(([x, y, t]) => turn(x, y, t, p('M-24 3Q-16-8 0-8T24 3Q17 5 0 2T-24 3Z', '#f8e29a', 'stroke="#c99f34" stroke-width="1"') + l('M-18-.5Q-8-5 0-5T18-.5', '#e3bf58', 1))).join('') + e(32, 32.5, 18, 7.5, '#fffdf8', 0, 'stroke="#e0d6c0" stroke-width=".8"') + pile(32, 32, 16, 6, a, 24, .95, 5),
}

/* ---------- pice: prva beseda je barva omake ---------- */
const melt = (x: number, y: number, a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => { const q = Math.sqrt((i + .5) / n), t = i * 2.4; return e(+(x + Math.cos(t) * a * q).toFixed(1), +(y + Math.sin(t) * b * q).toFixed(1), 5, 3.7, i % 3 ? '#f7dd90' : '#fbeab6', i * 37, 'opacity=".92"') }).join('')
const DOUGH = '#dca35a', BAKE = '#a8712d'
/** En kos pice z vrhom navzdol, široka skorja zgoraj. */
const wedge = (a: string[], s: number) => p('M-15-15Q1-24 17-15L1 24Z', SH) + p('M-16-17Q0-26 16-17L0 22Z', DOUGH, `stroke="${BAKE}" stroke-width=".9"`) + p('M-13.2-13.5Q0-20 13.2-13.5L0 19Z', a[0]) + e(-5, -11, 5, 3, '#f7dd90') + e(5, -9, 5, 3.4, '#fbeab6') + e(0, -1, 4.4, 3.6, '#f7dd90') + e(0, 9, 2.2, 3.4, '#fbeab6') + [[-7, -11], [1, -13], [7.5, -11], [-3.5, -4], [4, -3.5], [0, 4], [0, 11]].map(([x, y], i) => at(x, y, B[a[1 + (i + s) % (a.length - 1)]], i > 5 ? .7 : 1.02)).join('') + flecks(0, -5, 8, 9, 12, GREEN, s) + l('M-13-19Q0-24 12-19.5', '#f3cf94', 1.3)
const pies: Record<string, (a: string[]) => string> = {
  // Okrogla na leseni deski, en kos je že odmaknjen.
  picadeska: a => r(1, 3, 62, 60, 9, SH) + r(1, 1, 62, 60, 9, '#c08a52', 0, 'stroke="#7a4b20" stroke-width=".9"') + l('M5 12H59M5 27H24M42 41H59M5 50H59', '#a87440', .9) + c(29, 36, 26, SH) + c(28, 34, 26, DOUGH, `stroke="${BAKE}" stroke-width="1"`) + spots(28, 34, 25, 25, 34) + c(28, 34, 21.5, a[0]) + melt(28, 34, 18, 18, 15) + pile(28, 34, 18.5, 18.5, a.slice(1), 24, 1.1, 5) + flecks(28, 34, 19, 19, 20, GREEN) + l('M28 34V8.5M28 34L5.5 47M28 34L50.5 47M28 34L5.5 21M28 34V59.5', 'rgba(110,60,20,.55)', 1) + p('M28 34L36.5 4L44 2L60 18L58.5 27Z', '#c08a52') + l('M43 12H59M47 24H59', '#a87440', .9) + turn(43.5, 18.5, 46, wedge(a, 1), .68),
  // Trije kosi na krožniku.
  picakosi: a => dishBase + [[17, 25, -12], [47, 25, 12], [32, 41, 180]].map(([x, y, t], i) => turn(x, y, t, wedge(a, i), .8)).join(''),
  // Pravokotna s pekača, na papirju in razrezana na kvadrate.
  picaplosca: a => r(1, 5, 62, 56, 2, SH) + r(1, 3, 62, 56, 2, '#f6efdf', 0, 'stroke="#d8cbb0" stroke-width=".8"') + r(4.5, 7, 55, 48, 7, DOUGH, 0, `stroke="${BAKE}" stroke-width="1"`) + spots(32, 31, 26, 22, 40) + r(8.5, 11, 47, 40, 4, a[0]) + melt(32, 31, 21, 17, 20) + pile(32, 31, 21, 17, a.slice(1), 30, 1.05, 5) + flecks(32, 31, 21, 17, 20, GREEN) + l('M23.5 7.5V54.5M41 7.5V54.5M5 31H59', '#f6efdf', 1.5),
  // Tortilja z zapognjenima robovoma, nadev na sredini.
  picazavih: a => dishBase + turn(32, 32, -28, e(1, 2, 27, 21, SH) + e(0, 0, 27, 21, '#ecc98c', 0, 'stroke="#b0803e" stroke-width="1"') + e(0, 0, 24, 13.5, a[0]) + melt(0, 0, 20, 9, 13) + pile(0, 0, 21, 9.5, a.slice(1), 26, 1.08, 4) + flecks(0, 0, 20, 9, 14, GREEN) + p('M-25-7Q-14-22 0-22T25-7Q12-12 0-12T-25-7Z', '#e2b670', 'stroke="#b0803e" stroke-width="1"') + p('M-25 7Q-14 22 0 22T25 7Q12 12 0 12T-25 7Z', '#e2b670', 'stroke="#b0803e" stroke-width="1"') + l('M-12-19l3 5M-3-20l3 5M6-20l3 5M-10 14l3 5M-1 14l3 6M8 13l3 5', '#9a5f24', 1.6)),
  // Tanka in hrustljava na črnem skrilju.
  picaskrilj: a => r(1, 4, 62, 58, 4, SH) + r(1, 2, 62, 58, 4, '#48474a', 0, 'stroke="#2a292b" stroke-width=".9"') + flecks(32, 31, 29, 27, 40, '#6a696d') + p('M31 4Q50 3 57 17Q63 33 54 46Q44 59 28 58Q11 57 6 42Q2 25 11 14Q18 5 31 4Z', '#ecc98c', 'stroke="#a8712d" stroke-width="1"') + spots(32, 31, 26, 26, 40) + e(31.5, 31, 23, 22.5, a[0]) + melt(31.5, 31, 20, 20, 13) + pile(31.5, 31, 20, 20, a.slice(1), 24, 1.2, 6) + [[22, 21, 20], [42, 27, -40], [28, 43, 70]].map(([x, y, t]) => turn(x, y, t, B.lamb, 1.1)).join(''),
  // V črni ponvi, debelejša skorja.
  picaponev: a => r(46, 46, 20, 8, 3.5, '#2b2927', 45) + c(30.5, 31.8, 29, SH) + c(30.5, 30.5, 29, '#3a3835') + c(30.5, 30.5, 26, '#5a5650') + c(30.5, 30.5, 25, DOUGH, `stroke="${BAKE}" stroke-width="1"`) + spots(30.5, 30.5, 24, 24, 40) + c(30.5, 30.5, 20.5, a[0]) + melt(30.5, 30.5, 18, 18, 14) + pile(30.5, 30.5, 18, 18, a.slice(1), 26, 1.12, 5) + flecks(30.5, 30.5, 18, 18, 18, GREEN),
}

/* ---------- burgerji ---------- */
const BUN = '#dd9a48', BUNE = '#8f5a1e'
const board = () => r(1, 4, 62, 58, 9, SH) + r(1, 2, 62, 58, 9, '#c08a52', 0, 'stroke="#7a4b20" stroke-width=".9"') + l('M5 13H59M5 27H59M5 42H59M5 53H59', '#a87440', .9)
const slate = () => r(1, 4, 62, 58, 4, SH) + r(1, 2, 62, 58, 4, '#48474a', 0, 'stroke="#2a292b" stroke-width=".9"') + flecks(32, 31, 29, 27, 40, '#6a696d')
const seeds = (x: number, y: number, a: number, b: number, n: number) => Array.from({ length: n }, (_, i) => { const q = Math.sqrt((i + .5) / n), t = i * 2.4; return e(+(x + Math.cos(t) * a * q).toFixed(1), +(y + Math.sin(t) * b * q).toFixed(1), 1.5, .9, '#fff1cf', i * 50, 'stroke="#c99545" stroke-width=".3"') }).join('')
const burgers: Record<string, (a: string[]) => string> = {
  // Odprt burger od zgoraj: polpet s stopljenim sirom, pokrov ob strani.
  burgodprt: () => board() + c(46, 20, 16, SH) + c(45, 18.5, 16, BUN, `stroke="${BUNE}" stroke-width="1"`) + l('M33 14Q37 6 46 5.5', '#f6cf92', 2.2) + seeds(45, 18.5, 12, 12, 17) + c(26, 39, 20, SH) + c(25, 37.5, 20, '#c98a3e', `stroke="${BUNE}" stroke-width="1"`) + Array.from({ length: 12 }, (_, i) => turn(25 + Math.cos(i * .524) * 17, 37.5 + Math.sin(i * .524) * 17, i * 30, B.lettuce, 1.35)).join('') + c(24, 37.5, 16.3, '#5d2c19', 'stroke="#36170b" stroke-width=".9"') + flecks(24, 37.5, 15, 15, 40, '#8c5238') + p('M11 30L29 22L38 42L32 46Q31 53 28 48L20 51Q17 55 16 50Z', '#f9cf4a', 'stroke="#d8a520" stroke-width=".8"') + l('M14 31L28 25', '#fdeba0', 1.3) + pile(25, 37, 8, 7, ['cucumber'], 5, .95, 4) + l('M14 41q5-5 9 0t9-1 5-4', '#f3a77c', 2.4),
  // Visok burger z zelenjavo in belo omako.
  burgvisok: a => dishBase + turn(32, 32, 0, e(0, 26, 22, 4, SH) + p('M-19 18H19Q19 26 12 26H-12Q-19 26-19 18Z', '#b9763a', `stroke="${BUNE}" stroke-width=".9"`) + l('M-19 17q3 4 6.3 0t6.3 1 6.3-1 6.3 1 6.3-1 6 1', '#7fb043', 4) + r(-20, 7, 40, 8.5, 4, a[0], 0, 'stroke="rgba(50,40,5,.55)" stroke-width=".9"') + flecks(0, 11, 18, 3, 30, '#6f8f35') + p('M-19 5H19Q18 11 14 8T7 13 2 8-5 11-10 8-15 12-19 5Z', '#fffdf6', 'stroke="#d8cfbd" stroke-width=".7"') + [-14, -5, 4, 13].map((x, i) => e(x, 3.5, 6.4, 2.6, i % 2 ? '#fbe3ea' : '#d9ecb0', 0, `stroke="${i % 2 ? '#c92c4e' : '#4f8f3a'}" stroke-width="1.3"`)).join('') + l('M-19-.5q3 4 6.3 0t6.3 1 6.3-1 6.3 1 6.3-1 6 1', '#9ccc5a', 3.6) + p('M-20-3Q-19-25 0-25T20-3Q0 1-20-3Z', '#b9763a', `stroke="${BUNE}" stroke-width=".9"`) + l('M-14-11Q-10-21-1-21.5', '#e6b47a', 2.2) + seeds(1, -13, 14, 7, 16)),
  // Žemlja, prerezana na pol: v prerezu se vidi nadev s stopljenim sirom.
  burgpol: a => dishBase + [[18, 31, -8], [46, 33, 8]].map(([x, y, t], i) => turn(x, y, t, e(0, 18, 14, 4, SH) + p('M-14 7H14V12Q14 18 7 18H-7Q-14 18-14 12Z', '#f4dcaa', `stroke="${BUNE}" stroke-width="1.5"`) + p('M-14 1Q0-3 14 1V8Q0 12-14 8Z', '#c8553a') + pile(0, 4, 11, 4.5, a, 19, 1, 3 + i) + p('M-14 0H14Q14 5 11 4T6 9 1 4-5 7-9 4-14 6Z', '#f8cf5c', 'stroke="#d9a02c" stroke-width=".7"') + p('M-14 0Q-15-19 0-19T14 0Z', '#f4dcaa', `stroke="${BUNE}" stroke-width="1.5"`) + p('M-14-6Q-13-20 0-20T14-6Q8-14 0-14T-14-6Z', BUN, `stroke="${BUNE}" stroke-width=".9"`) + flecks(0, -5, 10, 4, 14, '#d9b06a', 3 + i) + seeds(0, -17, 7, 1.6, 6))).join(''),
  // Zapečena žemljica na skrilju, sir se cedi čez rob.
  burgpica: a => slate() + turn(32, 33, -4, e(0, 19, 25, 4, SH) + p('M-24 8H24Q24 18 15 18H-15Q-24 18-24 8Z', '#c98a3e', `stroke="${BUNE}" stroke-width="1"`) + r(-24, 4, 48, 5.5, 2.5, '#c8402a') + p('M-25 2Q-18-3-11 1T2 0 14 1 25 1Q24 8 18 5T6 7-6 5-17 7-25 2Z', a[0], 'stroke="#cf7875" stroke-width=".7"') + p('M-24-4H24Q25 3 20 0T14 13 9 1 1 3-4 17-9 2-15 3-19 9-24-4Z', '#f9d566', 'stroke="#d9a02c" stroke-width=".8"') + p('M-25-3Q-25-18-9-18H9Q25-18 25-3Q0 0-25-3Z', BUN, `stroke="${BUNE}" stroke-width="1"`) + l('M-16-16l-3 11M-7-17l-2 13M3-17l-1 13M12-17l1 13M19-14l2 9', '#7d4a1c', 1.7) + flecks(0, -10, 20, 5, 18, GREEN)),
  // Lepinja v papirju, nadev gleda navzgor, dve omaki.
  lepinja: a => board() + turn(32, 33, 10, p('M-25-3Q0-22 26-3Q22 27 0 28T-25-3Z', SH) + p('M-26-4Q-20-25 0-25T26-4Z', '#dfa658', `stroke="${BUNE}" stroke-width=".9"`) + spots(0, -19, 15, 4, 16) + pile(0, -7, 22, 9, a, 44, 1.05, 5) + l('M-19-8q5 6 10 0t10 1 9-1 8 1', '#fffdf8', 2.8) + l('M-14-3q5 5 9 0t9 1 8-1', '#ef8f6b', 2.4) + p('M-26-3Q0 7 26-3Q24 26 0 27T-26-3Z', '#e7b268', `stroke="${BUNE}" stroke-width="1"`) + spots(0, 8, 18, 6, 26) + p('M-25 7Q0 16 25 7Q21 27 0 28T-25 7Z', '#fffdf8', 'stroke="#cfc6b3" stroke-width=".9"') + l('M-20 14Q0 21 20 14M-15 20Q0 25 15 20', '#c9574a', 1.4)),
}

/* ---------- palačinke, zvitki in šmorn ---------- */
const PAN = '#e3a452', PANE = '#a8672a'
const cake = (x: number, y: number, q: number, s: number) => c(x + .6, y + 1.6, q, SH) + c(x, y, q, PAN, `stroke="${PANE}" stroke-width=".9"`) + c(x, y, q * .84, '#edb96c') + flecks(x, y, q * .75, q * .75, Math.round(q * 1.6), '#c07f35', s)
const roll = (x: number, y: number, t: number, w: number, f: string, edge: string, end: string) => turn(x, y, t, r(-w / 2 + 1, -6, w, 15, 6, SH) + r(-w / 2, -8, w, 15, 6, f, 0, `stroke="${edge}" stroke-width=".9"`) + flecks(0, 0, w / 2 - 5, 5, 18, edge, w) + l(`M${-w / 2 + 6}-4.5H${w / 2 - 12}`, 'rgba(255,255,255,.45)', 1.5) + e(w / 2 - 2, -.5, 4.2, 7, '#f7e3b6', 0, `stroke="${edge}" stroke-width=".8"`) + end.replace('@', `translate(${w / 2 - 2} -.5)`))
const pancakes: Record<string, (a: string[]) => string> = {
  // Ena velika palačinka, na njej jogurt in pahljača sadja.
  palvelika: a => dishBase + cake(32, 32, 26.5, 5) + p('M14 20Q21 9 34 10T52 21Q57 32 49 45T30 54Q14 52 11 38T14 20Z', 'rgba(181,101,29,.5)') + l('M17 19Q24 12 34 12.5', 'rgba(255,240,205,.8)', 1.3) + Array.from({ length: 11 }, (_, i) => { const t = .2 + i * .36; return turn(32 + Math.cos(t) * 15.5, 32 + Math.sin(t) * 15.5, t * 57 + 90, B[a[0]], 1.6) }).join('') + c(32, 32.8, 9, SH) + c(32, 31.8, 9, '#fffdf8', 'stroke="#ddd3bd" stroke-width=".8"') + l('M27.5 31q3-5 8-2t-2 6-6-1', '#e9dfca', 1.5),
  // Majhne palačinke z vtisnjenim sadjem.
  palmale: a => dishBase + [[20, 18], [43, 17], [48, 38], [16, 40], [32, 49], [32, 31]].map(([x, y], i) => cake(x, y, 11.6, i + 2) + [[-3.5, -3], [4, -1], [-.5, 4.5]].map(([u, v], j) => turn(x + u, y + v, j * 60 + i * 35, B[a[0]], 1.02)).join('')).join(''),
  // Kupček od strani, preliv teče čez rob.
  palkup: a => dishBase + turn(32, 33, 0, e(0, 20, 25, 5, SH) + [14, 7, 0, -7].map((y, i) => r(-22 + i % 2, y - 3, 44, 8.4, 4.2, PAN, 0, `stroke="${PANE}" stroke-width=".9"`) + l(`M${-17 + i % 2} ${y + 3}H${16 + i % 2}`, '#f7d79c', 1.7)).join('') + p('M-21-9Q-16-16 0-16T21-9Q22-3 18-4T15 9 11-3 5-2 1 15-4-2-9 4-13-3-18 6-21-9Z', '#8c1f45', 'stroke="#5a0f2a" stroke-width=".8"') + l('M-14-11Q-8-14 2-14', '#d77a9a', 1.5) + pile(0, -15, 14, 6.5, a, 17, 1.05, 5)) + pile(32, 56, 20, 2.5, a, 7, .8, 3),
  // Trije zviti zvitki z roza nadevom in prelivom čez.
  palzvite: a => dishBase + [[31, 18, -14], [32, 32, -14], [33, 46, -14]].map(([x, y, t]) => roll(x, y, t, 46, a[0], '#6b3d22', `<g transform="@">${e(0, 0, 3, 5.4, a[1]) + l('M0 3.4q-2-3.4 0-6.4t1 3.6', a[0], 1.1)}</g>`)).join('') + turn(32, 32, -14, l('M-15-20L-8-9-12 1-4 10-8 21M-4-20L3-9-1 1 7 10 3 21', a[1], 2.3)) + pile(47, 14, 7, 5, a.slice(2), 5, 1.05, 4),
  // Zvitek z banano, narezan na kolobarje.
  kolobarji: () => dishBase + [[15, 20], [31, 14], [48, 20], [12, 36], [30, 32], [48, 37], [22, 49], [39, 51]].map(([x, y], i) => c(x + .7, y + 1.7, 8.8, SH) + c(x, y, 8.7, TORT, `stroke="${EDGE}" stroke-width=".9"`) + c(x, y, 7, '#5a3423') + c(x, y, 5.5, '#f9e7a6', 'stroke="#dfbc4c" stroke-width=".8"') + [0, 120, 240].map(t => turn(x, y, t + i * 25, e(0, -1.7, .6, 1.3, '#c9a64a'))).join('') + l(`M${x - 6} ${y - 5}q2-2.5 5-3`, '#fbe7bd', 1)).join(''),
  // Dve debeli palačinki z mesnim nadevom in jogurtovo omako.
  palslane: a => dishBase + [[31, 21, -10], [33, 43, -10]].map(([x, y, t], i) => turn(x, y, t, r(-24, -7.5, 50, 19, 9, SH) + r(-25, -9.5, 50, 19, 9, '#f0cf8e', 0, 'stroke="#a8702a" stroke-width=".9"') + flecks(-2, 0, 19, 7, 34, '#b9793a', 4 + i) + e(22, 0, 6.3, 9, '#fbe9c4', 0, 'stroke="#a8702a" stroke-width=".9"') + pile(22, 0, 4.6, 7, a, 14, .78, 3 + i) + l('M-20-4l7 9 6-10 7 10 6-10 6 9', '#fffdf8', 3) + flecks(-3, 0, 17, 6, 16, GREEN, 5 + i))).join(''),
  // Prosojni zavitki iz riževega papirja s skledico za namakanje.
  rizevi: a => board() + [[21, 15, 8], [23, 32, 2], [21, 49, -6]].map(([x, y, t], i) => turn(x, y, t, r(-16, -5, 34, 14, 6, SH) + r(-17, -7, 34, 14, 6, '#f6e2b0', 0, 'stroke="#c49a4e" stroke-width=".9"') + pile(0, 0, 13, 3.6, a, 15, .92, 3 + i) + r(-17, -7, 34, 14, 6, 'rgba(250,236,200,.38)') + l('M-12-4H6', '#fffaf0', 1.5) + flecks(0, 0, 14, 5, 9, '#c98a3e', 5 + i))).join('') + c(49.5, 34, 12.5, SH) + c(49, 32, 12.5, '#5b7fa3', 'stroke="#3c5a78" stroke-width=".9"') + c(49, 32, 10, '#fffdf8') + l('M44 31q3-5 8-2t-2 6-6-1', '#e9dfca', 1.5),
  // Zvitki, naloženi navzkriž, z omako v skledici.
  kopica: a => slate() + [[24, 41, 0], [24, 50.5, 0], [14, 32, 90], [26, 31, 90], [25, 24, -8], [27, 14.5, -8]].map(([x, y, t], i) => turn(x, y, t, r(-18 + (t === 90 ? 3 : 0), -3, t === 90 ? 30 : 38, 9, 4, SH) + r(-19 + (t === 90 ? 3 : 0), -4.5, t === 90 ? 30 : 38, 8.6, 4, '#dca55c', 0, `stroke="${PANE}" stroke-width=".9"`) + l('M-12-2l4 4M-5-2l4 4M2-2l4 4M9-2l4 4', '#9a5f24', 1.2) + (t === 90 ? '' : e(17.5, -.2, 2.4, 3.9, '#f7e3b6', 0, `stroke="${PANE}" stroke-width=".7"`) + e(17.5, -.2, 1.3, 2.5, '#d9a58c')) + flecks(0, 0, 12, 3, 5, '#fbe7bd', i + 2))).join('') + c(50, 45, 12, 'rgba(0,0,0,.35)') + c(50, 43.5, 12, '#fff', 'stroke="#d5cab5" stroke-width=".8"') + c(50, 43.5, 9.6, a[0]) + l('M45 41.5q3-4 8-2.5', 'rgba(255,255,255,.65)', 1.5) + flecks(50, 44, 6, 6, 8, GREEN),
  // Šmorn v ponvi s skledico preliva.
  smornponev: a => r(46, 46, 20, 8, 3.5, '#2b2927', 45) + c(30.5, 31.8, 28.5, SH) + c(30.5, 30.5, 28.5, '#3a3835') + c(30.5, 30.5, 25.5, '#5a5650') + pile(29, 31, 22.5, 22, ['smo'], 46, 1.15, 4) + flecks(29, 31, 22, 21, 60, '#ffffff') + c(44, 20, 12.5, SH) + c(43.5, 18.5, 12.5, '#fffdf8', 'stroke="#d5cab5" stroke-width=".9"') + c(43.5, 18.5, 10, a[0]) + pile(43.5, 18.5, 7, 7, a.slice(1), 9, .95, 4) + l('M37.5 15q3-5 8-4.5', 'rgba(255,255,255,.6)', 1.5),
}
export const FORMS: Record<string, (a: string[]) => string> = { ...tortillas, ...breads, ...bowls, ...pies, ...burgers, ...pancakes }

/* ---------- meso ali riba s prilogo ---------- */
const plateOf = (rim: string, edge: string, inner: string, ring: string) => e(32, 34, 31, 29.5, 'rgba(60,45,25,.16)') + c(32, 32, 30.5, rim, `stroke="${edge}" stroke-width=".9"`) + c(32, 32, 27, inner, `stroke="${ring}" stroke-width=".9"`) + l('M6.5 22A28 28 0 0 1 21 7', 'rgba(255,255,255,.6)', 1.5)
/** Prvih pet je za vse jedi, zadnje tri (ravne) samo za jedi brez omake. */
const SERVE: (() => string)[] = [
  () => plateOf('#ffffff', '#d5cab5', '#faf7f0', '#e5ddcc'), () => plateOf('#5b7fa3', '#3c5a78', '#f3f6f8', '#c3d1de'), () => plateOf('#55545a', '#323136', '#6d6b72', '#45444a'),
  () => plateOf('#9db193', '#6c8460', '#f4f7f0', '#cbd8c2'), () => plateOf('#e3c9a0', '#b08f5c', '#fbf3e2', '#dcc398') + flecks(32, 32, 29, 29, 46, '#b08f5c'),
  () => r(1, 3, 62, 60, 9, SH) + r(1, 1, 62, 60, 9, '#c08a52', 0, 'stroke="#7a4b20" stroke-width=".9"') + l('M5 11Q30 8 59 12M5 24Q28 21 59 25M5 39Q34 36 59 40M5 52Q30 49 59 53', '#a87440', .9) + c(57, 7, 2.2, '#7a4b20'),
  () => r(1, 4, 62, 58, 4, SH) + r(1, 2, 62, 58, 4, '#48474a', 0, 'stroke="#2a292b" stroke-width=".9"') + flecks(32, 31, 29, 27, 46, '#6a696d'),
  () => r(1, 5, 62, 56, 10, SH) + r(1, 3, 62, 56, 10, '#ffffff', 0, 'stroke="#d5cab5" stroke-width=".9"') + r(4.5, 6.5, 55, 49, 7, '#f7f2e8', 0, 'stroke="#e5ddcc" stroke-width=".8"'),
]
/** Postavitve: x, y, zasuk in velikost vsakega kupčka; prvi je glavna jed. */
const SET: Record<number, number[][][]> = {
  1: [[[32, 32, 0, 1.8]]],
  2: [[[20, 32, 0, 1.3], [45, 32, 0, 1.25]], [[27, 41, 62, 1.25], [40, 19, 62, 1.15]], [[44, 32, 0, 1.3], [19, 32, 0, 1.25]]],
  3: [[[19.5, 32, 0, 1.3], [45, 19, 0, 1.06], [45, 46, 0, 1.03]], [[32, 45, 90, 1.2], [19, 20, 0, 1.06], [45, 20, 0, 1.06]], [[44.5, 32, 0, 1.3], [19, 19, 0, 1.06], [19, 46, 0, 1.03]]],
  4: [[[20, 20, 0, 1.1], [44, 20, 0, 1.06], [20, 45, 0, 1.06], [44, 45, 0, 1.06]]],
}
/** Kupčke postreže na krožnik, desko ali skrilj; izbira je stalna, ker izhaja iz opisa jedi. */
export function served(heaps: string[], pic: string) {
  let h = 7; for (const ch of pic) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  const wet = /stew|mash|pol|satarh|squidh|mustard|cottagef|spinf|tomatoes|pancf|smorn|jam|salade/.test(pic), sets = SET[heaps.length], lay = /omel|hams|sandw|troutf|smoked|papf|cevapi/.test(pic.split(' ')[1]) ? h % 2 * 2 % sets.length : (h >>> 3) % sets.length
  return SERVE[h % (wet ? 5 : 8)]() + heaps.map((s, i) => [s, sets[lay][i]] as const).reverse().map(([s, [x, y, t, k]]) => turn(x, y, t, s, k)).join('')
}

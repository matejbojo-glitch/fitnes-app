/** Narisane jedi za jedilnik, pogled od zgoraj. Vse je v kodi, zato deluje brez signala. */
const c = (x: number, y: number, r: number, f: string, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${more}/>`
const e = (x: number, y: number, a: number, b: number, f: string, t = 0, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" transform="rotate(${t} ${x} ${y})" ${more}/>`
const r = (x: number, y: number, w: number, h: number, q: number, f: string, t = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" transform="rotate(${t} ${x + w / 2} ${y + h / 2})" ${more}/>`
const l = (d: string, s: string, w = 1.5) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
const p = (d: string, f: string, more = '') => `<path d="${d}" fill="${f}" ${more}/>`
const fillet = (f: string, s: string) => [-7, 0, 7].map(x => r(x - 3, -9, 6.4, 18, 3, f, 18, `stroke="${s}" stroke-width="1"`)).join('') + l('M-8-3l4 1M-1-1l4 1M6 1l4 1', s)
const cluster = (f: string, s: string, stem: string) => r(-2.5, 2, 5, 9, 2, stem) + c(-5, 0, 5.5, f) + c(5, 0, 5.5, f) + c(0, -5, 6, f) + c(0, 1, 5, f) + [[-5, -1], [4, -2], [0, -6], [1, 1]].map(([x, y]) => c(x, y, 1.2, s)).join('')
const leaf = (f: string, v: string) => [[-5, 2, -35], [5, 1, 35], [0, -4, 0]].map(([x, y, t]) => `<g transform="translate(${x} ${y}) rotate(${t})">${p('M0-9C6-5 6 4 0 8C-6 4-6-5 0-9Z', f)}${l('M0-6V7M0 0l3-3M0 3l-3-3', v, 1)}</g>`).join('')

/** Večji deli na krožniku, narisani okoli točke 0,0 s polmerom približno 11. */
const BIG: Record<string, string> = {
  chicken: fillet('#dfa95f', '#a8692a'), turkey: fillet('#ecc893', '#b98a4c'),
  steak: p('M-10-3C-9-10 3-11 9-6s2 13-5 14S-12 5-10-3Z', '#86472f', 'stroke="#5e2e1d"') + l('M-6-5l9 10M-1-7l8 9M-8 0l5 6', '#5e2e1d'),
  strips: [[-6, -4, 30], [2, -6, -20], [6, 1, 50], [-3, 3, -40], [3, 7, 10], [-8, 4, 80]].map(([x, y, t]) => r(x - 5, y - 2, 10, 4, 2, '#8c4c33', t, 'stroke="#5e2e1d" stroke-width=".7"')).join(''),
  salmon: r(-10, -7, 20, 14, 5, '#ee8a66', -12, 'stroke="#cf6a48"') + l('M-6-4q3 4 0 9M0-6q3 5 0 10M6-7q3 5 0 10', '#fbd0bd'),
  white: p('M-11 1C-8-9 5-10 11-4C9 6-4 10-11 1Z', '#f7ecd6', 'stroke="#d3bd92"') + l('M-5-3q3 3 1 7M1-5q3 4 1 8M6-5q2 3 1 6', '#dcc9a3'),
  trout: p('M-12 0C-7-8 3-8 8-1L13-6V7L8 1C3 8-7 8-12 0Z', '#a9b4b3', 'stroke="#75827f"') + c(-7, -1, 1.2, '#333') + [[-2, -2], [2, 1], [-1, 3], [5, -1]].map(([x, y]) => c(x, y, .9, '#6a7673')).join(''),
  rice: e(0, 0, 11, 9, '#fffdf6', 0, 'stroke="#d8cfb8"') + [[-5, -3, 20], [1, -5, 70], [5, -1, -30], [-2, 1, 0], [-6, 3, 60], [3, 4, 20], [7, 3, 80]].map(([x, y, t]) => e(x, y, 2, .8, '#d8cdb0', t)).join(''),
  potato: [[-5, -3, 20], [5, -2, -30], [0, 5, 5]].map(([x, y, t]) => e(x, y, 6, 4.5, '#f0c860', t, 'stroke="#c6942f"')).join('') + c(-4, -4, .9, '#7a8a3c') + c(4, -1, .9, '#7a8a3c') + c(1, 5, .9, '#7a8a3c'),
  pasta: ['M-10-2q5-9 11-4t8 7', 'M-9 4q4-9 10-5t8 5', 'M-6 8q4-7 8-4t6 1', 'M-7-6q7-5 12 1'].map(d => l(d, '#d9a53f', 4) + l(d, '#f3d183', 2.4)).join(''),
  polenta: e(0, 0, 11, 9, '#f5c94a', 0, 'stroke="#d3a02b"') + l('M-5-2q3-3 7-1M-2 4q4 1 6-2', '#dfae35'),
  goulash: e(0, 0, 12, 9, '#9c3f22') + [[-5, -2], [2, -4], [6, 2], [-1, 3]].map(([x, y]) => r(x - 2.5, y - 2, 5, 4.5, 1.5, '#6b3120', 15)).join(''),
  curry: e(0, 0, 12, 10, '#e9ad35') + [[-5, -2], [3, -4], [5, 3], [-2, 4]].map(([x, y]) => r(x - 2.5, y - 2, 5, 4.5, 1.5, '#fbe3a6', 20)).join(''),
  broccoli: cluster('#4f8f3a', '#2f6a25', '#9cc274'), cauli: cluster('#f8f1de', '#d9cba6', '#c9d9a0'),
  spinach: leaf('#3f7f3a', '#a9cf96'), chard: leaf('#4f8c43', '#e9e2c9'), radic: leaf('#8a2f55', '#f6e6ec'), salad: leaf('#93c155', '#d9edb4'),
  beet: [[-5, -3], [5, -2], [0, 5]].map(([x, y]) => c(x, y, 5.5, '#9c2450', 'stroke="#701436"') + c(x, y, 2.5, 'none', 'stroke="#c65a80"')).join(''),
  carrot: [[-6, -3], [3, -5], [6, 3], [-2, 4]].map(([x, y]) => c(x, y, 4.3, '#f08a2c', 'stroke="#c9661a" stroke-width=".8"') + c(x, y, 1.5, '#f9b268')).join(''),
  pepper: [[-5, 0, 20], [1, -2, -15], [6, 2, 30]].map(([x, y, t]) => `<g transform="translate(${x} ${y}) rotate(${t})">${l('M0-7q4 7 0 14', '#cf3a28', 3.5)}</g>`).join(''),
  tomato: [[-5, -3], [5, -2], [0, 5]].map(([x, y]) => c(x, y, 5, '#d8402c') + e(x - 1.5, y - 1.5, 1.5, 1, '#f5a394', -30)).join(''),
  cucumber: [[-5, -3], [4, -4], [1, 5]].map(([x, y]) => c(x, y, 5, '#d9ecb0', 'stroke="#4f8f3a" stroke-width="1.6"') + c(x, y, 1.3, '#b4d183')).join(''),
  leek: [[-5, -3], [5, -2], [0, 5]].map(([x, y]) => c(x, y, 4.8, '#e4f0c0', 'stroke="#8fb958"') + c(x, y, 2.4, 'none', 'stroke="#a7c96f"')).join(''),
  mushroom: [[-5, -2], [5, 2]].map(([x, y]) => r(x - 1.8, y, 3.6, 6, 1.5, '#f1e4cd', 0, 'stroke="#b79a73" stroke-width=".7"') + p(`M${x - 6} ${y + 1}a6 6 0 0 1 12 0Z`, '#b98b5e')).join(''),
  toast: r(-9, -9, 18, 18, 4, '#b9793a') + r(-7, -7, 14, 14, 3, '#e8bd7c') + [[-3, -2], [3, 1], [-1, 4], [2, -4]].map(([x, y]) => c(x, y, .9, '#b9793a')).join(''),
  ham: r(-10, -10, 20, 20, 4, '#b9793a') + r(-8, -8, 16, 16, 3, '#e8bd7c') + p('M-7-3Q-3-9 3-6T8 2Q5 8-1 6T-7-3Z', '#f2a3a0', 'stroke="#d67f7d"'),
  cottage: e(0, 0, 11, 9, '#fffdf7', 0, 'stroke="#d8cfbd"') + [[-5, -2], [0, -4], [5, -1], [-2, 2], [3, 4], [-6, 4]].map(([x, y]) => c(x, y, 2.4, '#fff', 'stroke="#e3dac6" stroke-width=".8"')).join(''),
  apple: p('M0-6C-4-10-11-7-10 1S-3 12 0 9C3 12 9 9 10 1S4-10 0-6Z', '#d2402f') + l('M0-6q0-4 3-5', '#6b4a2b') + p('M1-8q4-4 7-1q-4 3-7 1Z', '#6fa046') + e(-5, -1, 1.5, 3, '#f0998d', 20),
  orange: c(0, 0, 10, '#f0912c') + c(0, 0, 8, '#fbc070') + l('M0-7V7M-6-3.5L6 3.5M-6 3.5L6-3.5', '#f0912c'),
  pear: p('M0-11C4-11 4-5 6-1C10 4 7 11 0 11S-10 4-6-1C-4-5-4-11 0-11Z', '#c3cb55', 'stroke="#98a035"') + l('M0-11q0-3 2-4', '#6b4a2b'),
  cake: c(0, 0, 10, '#f3e9d2', 'stroke="#cdb98f"') + [[-4, -4], [3, -5], [5, 2], [-5, 3], [0, 0], [1, 6]].map(([x, y]) => c(x, y, 2, 'none', 'stroke="#d9c8a2"')).join(''),
  cup: c(0, 0, 11, '#c9b48a') + c(0, 0, 9, '#fffdf8') + l('M-4 0a4 4 0 1 1 4 4', '#e4dac5'),
  sandwich: p('M-12 7L11-10V9Q11 11 9 11H-10Q-13 10-12 7Z', '#b9793a') + p('M-8 6L8-6V6Z', '#f0cb8f') + l('M-12 8q3 4 6 0t6 0 6 0 5 0', '#7fb043', 2.5),
  omelette: p('M-13 3A13 11 0 0 1 13 3Q0 11-13 3Z', '#f6c945', 'stroke="#d59d23"') + l('M-7-1q3-3 6-2M2-3q3 0 5 2', '#dca72f') + c(-4, 3, 1.3, '#cf3a28') + c(4, 2, 1.3, '#4f8f3a'),
  mozz: [-12, 0, 12].map((x, i) => c(x - 3, i % 2 ? -3 : 2, 6.5, '#d8402c', 'stroke="#b32f1f"') + c(x + 3, i % 2 ? 2 : -2, 6.5, '#fffdf8', 'stroke="#d8cfbd"')).join('') + p('M-4-8q5-4 8 1q-5 3-8-1Z', '#4f8f3a') + p('M8 7q4-4 8 0q-4 4-8 0Z', '#4f8f3a'),
}
/** Majhni koščki v skledi ali ponvi. */
const BIT: Record<string, string> = {
  bean: e(0, 0, 4, 2.6, '#7b2d22', 25) + e(-1, -1, 1.2, .6, '#b5675a', 25), carrot: c(0, 0, 3.6, '#f08a2c') + c(0, 0, 1.3, '#f9b268'), potato: r(-3.3, -3, 6.6, 6, 1.8, '#f3d27a', 20),
  meat: r(-3.5, -3, 7, 6, 2, '#f0d2a2', -15, 'stroke="#c99a5c" stroke-width=".8"'), beef: e(0, 0, 3.4, 2.6, '#6b3120', 10), lentil: c(-2, 0, 1.8, '#5f3b1f') + c(2, -1, 1.8, '#6f4726') + c(1, 2.6, 1.8, '#5f3b1f'),
  herb: p('M-3 0q3-4 6 0q-3 4-6 0Z', '#4f8f3a'), mush: p('M-4 0a4 4 0 0 1 8 0Z', '#a87a50') + r(-1.2, 0, 2.4, 3.5, 1, '#f1e4cd'), grain: e(-2, -1, 2, .8, '#cdbb8c', 30) + e(2, 1, 2, .8, '#cdbb8c', -40),
  pepper: l('M-3-2q3 5 6 2', '#cf3a28', 3), corn: c(-1.5, 0, 2, '#f5c52e') + c(2, 1.5, 2, '#f5c52e'), cucumber: c(0, 0, 3.8, '#d9ecb0', 'stroke="#4f8f3a" stroke-width="1.3"'), tomato: c(0, 0, 3.8, '#d8402c') + e(-1, -1, 1.1, .7, '#f5a394', -30),
  chick: c(0, 0, 3, '#e7c27a', 'stroke="#c0954a" stroke-width=".8"'), feta: r(-3, -3, 6, 6, 1, '#fffdf8', 15, 'stroke="#d8cfbd" stroke-width=".8"'), olive: c(0, 0, 3, '#3d3a2a') + c(0, 0, 1.1, '#c0442f'), tuna: p('M-4 1q1-5 5-4t3 4q-4 4-8 0Z', '#d9a58c', 'stroke="#b27a60" stroke-width=".7"'),
  penne: r(-4.5, -1.8, 9, 3.6, 1.6, '#f6dc9a', -30, 'stroke="#d0a042" stroke-width=".8"'), onion: c(0, 0, 3.6, 'none', 'stroke="#a8558a" stroke-width="1.3"'), leaf: p('M-5 1q3-7 10-3q-2 7-10 3Z', '#6fa83f'), cauli: c(-2, 0, 2.6, '#f8f1de') + c(2, 0, 2.6, '#f8f1de') + c(0, -2, 2.6, '#fffaf0'),
  banana: c(0, 0, 4.2, '#f9e7a6', 'stroke="#dfbc4c"') + c(0, 0, 1, '#c9a64a'), raisin: e(0, 0, 2.2, 1.5, '#4c2b25', 20), apple: p('M-4-1q4-4 8 0q-4 6-8 0Z', '#fbf3d6', 'stroke="#d2402f" stroke-width="1.2"'), nut: p('M-3 0q0-3 3-3t3 3q0 3-3 3t-3-3Z', '#a8713c') + l('M0-2v4', '#7d4f25', .8),
  rasp: c(0, 0, 3.6, '#c92c4e') + c(-1, -1, .8, '#ee8ba0') + c(1.3, 1, .8, '#ee8ba0'), blue: c(0, 0, 3, '#3f4f8f') + c(0, 0, 1, '#7d8cc4'), pear: p('M-4 2q0-6 4-6t4 6q-4 3-8 0Z', '#e9eda4', 'stroke="#98a035"'), egg: e(0, 0, 5.5, 4.5, '#fffdf8', 0, 'stroke="#d8cfbd" stroke-width=".8"') + c(0, 0, 2.5, '#f3b02c'),
}
const at = (x: number, y: number, s: string, k = 1) => `<g transform="translate(${x} ${y})${k === 1 ? '' : ` scale(${k})`}">${s}</g>`
const PLATE = c(32, 32, 30.5, '#fff', 'stroke="#d8cfbd" stroke-width="1.5"') + c(32, 32, 24, 'none', 'stroke="#ece5d8"')
const SPOTS = [[32, 32], [22, 24], [42, 24], [21, 40], [43, 41], [32, 17], [32, 47], [15, 32], [49, 32]]
const bits = (names: string) => { const a = names.split(' '); return SPOTS.map(([x, y], i) => at(x, y, BIT[a[i % a.length]], 1.15)).join('') }
const plate = (a: string, b: string, d?: string) => PLATE + (d ? at(22, 24, BIG[a], .95) + at(43, 25, BIG[b], .95) + at(33, 44, BIG[d], .95) : at(21, 32, BIG[a], 1.05) + at(44, 32, BIG[b], 1.05))
const bowl = (f: string, names: string) => c(32, 32, 30.5, '#cdb58a') + c(32, 32, 26.5, f, 'stroke="#b39a6c"') + bits(names)
const soup = (f: string, extra: string) => c(32, 32, 30.5, '#cdb58a') + c(32, 32, 26.5, f, 'stroke="#b39a6c"') + l('M20 30q6-9 14-4t3 11-10 3', '#fff8e6', 2.5) + extra
const pan = (names: string) => r(45, 44, 20, 7, 3, '#3a3835', 45) + c(30, 30, 28, '#3a3835') + c(30, 30, 24, '#57534d') + `<g transform="translate(-2 -2)">${bits(names)}</g>`
const wrap = (fill: string) => PLATE + [0, 1].map(i => at(32, 23 + i * 18, r(-20, -7, 40, 14, 7, '#eccb92', -8, 'stroke="#b98a4c"') + l('M-12-2l3 2M-3 2l3-3M6-3l3 2', '#b98a4c') + at(16, -2, c(0, 0, 6, '#f6e0b5', 'stroke="#b98a4c"') + fill))).join('')
/** Prvo ujemanje z imenom jedi obvelja. */
const ART: [RegExp, string][] = [
  [/^testenine s puranom in parad/i, bowl('#cf5a3c', 'meat penne onion penne meat penne herb penne meat')], [/^testenine s piščancem in papr/i, bowl('#f1dca6', 'meat penne pepper pepper penne penne meat pepper penne')],
  [/^testenine s puranom in gob/i, bowl('#f1dca6', 'mush penne meat meat penne penne mush mush penne')], [/^testenine s piščancem in špin/i, bowl('#f1dca6', 'meat penne leaf leaf penne tomato penne penne tomato')],
  [/kuhana jajca/i, PLATE + at(20, 23, BIT.egg, 1.7) + at(34, 17, BIT.egg, 1.7) + at(46, 29, BIG.cottage, .9) + at(23, 43, BIG.toast, .95) + at(42, 46, BIG.tomato, .8)],
  [/kosmiči z borovnicami/i, bowl('#ead6ad', 'blue egg blue blue egg blue tomato blue tomato')], [/^tunina solata$/i, bowl('#a9c76b', 'tuna tomato leaf tuna tomato leaf tuna tomato leaf')],
  [/^skuta z zelenjavo$/i, plate('cottage', 'pepper', 'cucumber')], [/^zelenjavna omleta$/i, PLATE + at(32, 23, BIG.omelette, 1.3) + at(22, 44, BIG.mushroom, .85) + at(43, 44, BIG.pepper, .85)],
  [/^dimljen losos/i, plate('salmon', 'cottage', 'cucumber')], [/^brokolijeva juha z jogurtom$/i, soup('#93b65c', at(43, 42, BIT.herb, 1.5))], [/^korenčkova juha s šunko/i, soup('#ea9439', at(43, 43, BIT.herb, 1.5))],
  [/ovsen|kosmič/i, bowl('#ead6ad', 'banana raisin banana banana raisin raisin banana raisin raisin')],
  [/fižolova enolon/i, bowl('#b4492d', 'meat bean carrot potato bean carrot bean bean meat')], [/lečin/i, bowl('#98683b', 'meat lentil carrot potato lentil lentil carrot lentil meat')],
  [/čili/i, bowl('#a53c25', 'beef bean corn bean beef corn bean corn bean')], [/obara/i, bowl('#ecd493', 'meat carrot potato meat carrot herb potato herb carrot')],
  [/rižota/i, bowl('#f3e6c6', 'mush grain meat grain mush grain meat herb grain')], [/golaž/i, plate('goulash', 'polenta', 'salad')], [/curry/i, plate('curry', 'rice', 'spinach')],
  [/trakci/i, plate('strips', 'rice', 'pepper')], [/goveji zrezek/i, plate('steak', 'potato', 'beet')], [/oslič/i, plate('white', 'potato', 'chard')], [/postrv/i, plate('trout', 'potato', 'radic')],
  [/tortilj.*losos/i, wrap(l('M-3-1q3-3 6 1', '#ee8a66', 2.5) + c(0, 2.5, 1.5, '#7fb043'))], [/tortilj/i, wrap(c(-2, -1, 1.8, '#cf3a28') + c(2, -1, 1.8, '#dfa95f') + c(0, 2.5, 1.8, '#7fb043'))], [/losos/i, plate('salmon', 'potato', 'spinach')],
  [/pečen piščanec/i, plate('chicken', 'potato', 'cauli')], [/piščanec.*testenin/i, plate('chicken', 'pasta', 'tomato')], [/piščanec z riž/i, plate('chicken', 'rice', 'broccoli')],
  [/puran s por/i, plate('turkey', 'pasta', 'leek')], [/puranji file/i, plate('turkey', 'rice', 'carrot')], [/puranji zrezek/i, plate('turkey', 'potato', 'salad')], [/puran z zelenjavo/i, pan('meat pepper cauli potato meat cauli pepper meat potato')],
  [/riževa solata/i, bowl('#fbf6e8', 'meat pepper corn cucumber grain grain pepper cucumber corn')], [/čičerik/i, bowl('#a9c76b', 'chick feta tomato cucumber chick leaf chick feta tomato')],
  [/testeninska/i, bowl('#f1dca6', 'tuna penne tomato penne olive penne corn penne tuna')], [/testenin.*mes/i, PLATE + at(32, 32, BIG.pasta, 1.9) + e(32, 31, 12, 9, '#b23f26') + at(32, 31, BIT.beef) + at(26, 28, BIT.beef) + at(38, 33, BIT.beef) + at(32, 25, BIT.herb)],
  [/tunin/i, bowl('#a9c76b', 'tuna bean tomato onion tuna leaf bean onion tomato')], [/piščančja solata/i, bowl('#a9c76b', 'meat tomato cucumber leaf meat leaf tomato cucumber meat')],
  [/brokolijeva/i, soup('#93b65c', at(43, 42, BIT.egg, 1.5) + at(23, 45, BIT.egg, 1.5))], [/korenčkova/i, soup('#ea9439', at(48, 47, BIG.ham, .95))],
  [/mocarel/i, PLATE + at(32, 24, BIG.mozz) + at(32, 43, BIG.ham, .8)], [/skuta z zelenjavo/i, plate('cottage', 'toast', 'cucumber')], [/omlet/i, PLATE + at(31, 24, BIG.omelette, 1.3) + at(23, 44, BIG.mushroom, .85) + at(43, 44, BIG.toast, .8)],
  [/sendvič.*piščan/i, plate('sandwich', 'orange')], [/sendvič/i, plate('sandwich', 'apple')], [/jogurt.*vaflj/i, plate('cup', 'cake', 'pear')], [/šunka.*jabolk/i, plate('ham', 'apple')],
  [/jogurt.*jabolk/i, bowl('#fffdf8', 'apple nut apple apple nut apple nut apple apple')], [/jogurt.*jagod/i, bowl('#fffdf8', 'rasp blue rasp blue rasp nut blue blue nut')], [/skuta s hruš/i, bowl('#fffdf8', 'pear nut pear pear nut pear nut pear pear')],
]
export const dishArt = (dish?: string) => dish && ART.find(a => a[0].test(dish))?.[1]
export const DishPic = ({ art, s = 58 }: { art: string; s?: number }) => <svg className="dishpic" viewBox="0 0 64 64" width={s} height={s} aria-hidden dangerouslySetInnerHTML={{ __html: art }} />

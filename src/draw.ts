/** Narisane jedi za jedilnik, pogled od zgoraj. Vse je v kodi, zato deluje brez signala. */
export const c = (x: number, y: number, r: number, f: string, more = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${more}/>`
export const e = (x: number, y: number, a: number, b: number, f: string, t = 0, more = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" transform="rotate(${t} ${x} ${y})" ${more}/>`
export const r = (x: number, y: number, w: number, h: number, q: number, f: string, t = 0, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}" transform="rotate(${t} ${x + w / 2} ${y + h / 2})" ${more}/>`
export const l = (d: string, s: string, w = 1.5) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
export const p = (d: string, f: string, more = '') => `<path d="${d}" fill="${f}" ${more}/>`

/** Majhni koščki v skledi ali ponvi. */
export const BIT: Record<string, string> = {
  bean: e(0, 0, 4, 2.6, '#7b2d22', 25) + e(-1, -1, 1.2, .6, '#b5675a', 25), carrot: c(0, 0, 3.6, '#f08a2c') + c(0, 0, 1.3, '#f9b268'), potato: r(-3.3, -3, 6.6, 6, 1.8, '#f3d27a', 20),
  meat: r(-3.5, -3, 7, 6, 2, '#f0d2a2', -15, 'stroke="#c99a5c" stroke-width=".8"'), beef: e(0, 0, 3.4, 2.6, '#6b3120', 10), lentil: c(-2, 0, 1.8, '#5f3b1f') + c(2, -1, 1.8, '#6f4726') + c(1, 2.6, 1.8, '#5f3b1f'),
  herb: p('M-3 0q3-4 6 0q-3 4-6 0Z', '#4f8f3a'), mush: p('M-4 0a4 4 0 0 1 8 0Z', '#a87a50') + r(-1.2, 0, 2.4, 3.5, 1, '#f1e4cd'), grain: e(-2, -1, 2, .8, '#cdbb8c', 30) + e(2, 1, 2, .8, '#cdbb8c', -40),
  pepper: l('M-3-2q3 5 6 2', '#cf3a28', 3), corn: c(-1.5, 0, 2, '#f5c52e') + c(2, 1.5, 2, '#f5c52e'), cucumber: c(0, 0, 3.8, '#d9ecb0', 'stroke="#4f8f3a" stroke-width="1.3"'), tomato: c(0, 0, 3.8, '#d8402c') + e(-1, -1, 1.1, .7, '#f5a394', -30),
  chick: c(0, 0, 3, '#e7c27a', 'stroke="#c0954a" stroke-width=".8"'), feta: r(-3, -3, 6, 6, 1, '#fffdf8', 15, 'stroke="#d8cfbd" stroke-width=".8"'), olive: c(0, 0, 3, '#3d3a2a') + c(0, 0, 1.1, '#c0442f'), tuna: p('M-4 1q1-5 5-4t3 4q-4 4-8 0Z', '#d9a58c', 'stroke="#b27a60" stroke-width=".7"'),
  penne: r(-4.5, -1.8, 9, 3.6, 1.6, '#f6dc9a', -30, 'stroke="#d0a042" stroke-width=".8"'), onion: c(0, 0, 3.6, 'none', 'stroke="#a8558a" stroke-width="1.3"'), leaf: p('M-5 1q3-7 10-3q-2 7-10 3Z', '#6fa83f'), cauli: c(-2, 0, 2.6, '#f8f1de') + c(2, 0, 2.6, '#f8f1de') + c(0, -2, 2.6, '#fffaf0'),
  banana: c(0, 0, 4.2, '#f9e7a6', 'stroke="#dfbc4c"') + c(0, 0, 1, '#c9a64a'), raisin: e(0, 0, 2.2, 1.5, '#4c2b25', 20), apple: p('M-4-1q4-4 8 0q-4 6-8 0Z', '#fbf3d6', 'stroke="#d2402f" stroke-width="1.2"'), nut: p('M-3 0q0-3 3-3t3 3q0 3-3 3t-3-3Z', '#a8713c') + l('M0-2v4', '#7d4f25', .8),
  rasp: c(0, 0, 3.6, '#c92c4e') + c(-1, -1, .8, '#ee8ba0') + c(1.3, 1, .8, '#ee8ba0'), blue: c(0, 0, 3, '#3f4f8f') + c(0, 0, 1, '#7d8cc4'), pear: p('M-4 2q0-6 4-6t4 6q-4 3-8 0Z', '#e9eda4', 'stroke="#98a035"'), egg: e(0, 0, 5.5, 4.5, '#fffdf8', 0, 'stroke="#d8cfbd" stroke-width=".8"') + c(0, 0, 2.5, '#f3b02c'),
}
export const at = (x: number, y: number, s: string, k = 1) => `<g transform="translate(${x} ${y})${k === 1 ? '' : ` scale(${k})`}">${s}</g>`

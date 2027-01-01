// Nariše korake vaj, za katere ni prostih posnetkov. Zagon: node catalog/risbe.mjs
import { writeFileSync } from 'node:fs'
const C = { bg: '#f3efe6', floor: '#cfc6b2', skin: '#d6a07a', skin2: '#b98763', shirt: '#c9a45c', pants: '#2e3338', pants2: '#565d64', shoe: '#8a2f2f', iron: '#1d1d1d', prop: '#a58a5c' }
const r = n => Math.round(n * 10) / 10, L = (p, c, w) => `<polyline points="${p.map(q => q.map(r).join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`
/** Sredinski sklep med a in b; s določa stran upogiba. */
const ik = (a, b, l1, l2, s) => { const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy), l1 + l2 - .01) || 1, u = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - u * u)), x = dx / Math.hypot(dx, dy), y = dy / Math.hypot(dx, dy); return [a[0] + x * u - y * h * s, a[1] + y * u + x * h * s] }
const leg = (hip, [an, toe, s = -1], far) => { const k = ik(hip, an, 58, 58, s); return L([hip, k], far ? C.pants2 : C.pants, 21) + L([k, an], far ? C.pants2 : C.pants, 15) + L([an, toe ?? [an[0] + 20, an[1] + 4]], C.shoe, 11) }
const arm = (sh, [hand, s = 1], far) => { const e = ik(sh, hand, 40, 38, s), c = far ? C.skin2 : C.skin; return L([sh, e], far ? '#a98847' : C.shirt, 15) + L([e, hand], c, 11) + `<circle cx="${r(hand[0])}" cy="${r(hand[1])}" r="6.5" fill="${c}"/>` }
const head = (sh, hip, t = 0) => { const a = Math.atan2(sh[1] - hip[1], sh[0] - hip[0]) + t, p = [sh[0] + Math.cos(a) * 30, sh[1] + Math.sin(a) * 30]; return L([sh, p], C.skin, 11) + `<circle cx="${r(p[0])}" cy="${r(p[1])}" r="16" fill="${C.skin}"/><path d="M${r(p[0] - 16)} ${r(p[1] - 1)}a16 16 0 0 1 30 -6q-16 -3 -22 5z" fill="#3b2a1e"/>` }
const body = ({ sh, hip, near, far, hn, hf, t, back = '', mid = '', front = '' }) => back + (hf ? arm(sh, hf, 1) : '') + (far ? leg(hip, far, 1) : '') + head(sh, hip, t) + leg(hip, near) + L([sh, hip], C.shirt, 31) + mid + (hn ? arm(sh, hn) : '') + front
const svg = (b, floor = 268) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="${C.bg}"/><path d="M0 ${floor}H400V300H0z" fill="${C.floor}"/>${b}</svg>`
/** Pomanjša prizor, da gre vanj tudi oseba na zaboju ali stopnici. */
const fit = (b, k) => svg(`<g transform="translate(${r(200 - 215 * k)} ${r(268 - 268 * k)}) scale(${k})">${b}</g>`)
const arrow = (x, y, dx, dy, c = '#8a6a22') => { const a = Math.atan2(dy, dx), e = [x + dx, y + dy], q = s => [e[0] - 13 * Math.cos(a + s), e[1] - 13 * Math.sin(a + s)]; return L([[x, y], e], c, 5) + L([q(.55), e, q(-.55)], c, 5) }
const db = ([x, y], v) => v ? `<path d="M${x} ${y - 14}v28" stroke="${C.iron}" stroke-width="7"/><rect x="${x - 13}" y="${y - 27}" width="26" height="15" rx="4" fill="${C.iron}"/><rect x="${x - 13}" y="${y + 12}" width="26" height="15" rx="4" fill="${C.iron}"/>` : `<path d="M${x - 14} ${y}h28" stroke="${C.iron}" stroke-width="7"/><rect x="${x - 27}" y="${y - 12}" width="14" height="24" rx="4" fill="${C.iron}"/><rect x="${x + 13}" y="${y - 12}" width="14" height="24" rx="4" fill="${C.iron}"/>`
const F = 257, out = {}
// Kolebnica: vrv je zanka od dlani do vrha.
const rope = (h, p) => { const dx = p[0] - h[0], dy = p[1] - h[1], n = Math.hypot(dx, dy), q = s => [h[0] + dx * .75 - dy / n * s, h[1] + dy * .75 + dx / n * s], c = q(34), d = q(-34); return `<path d="M${h}C${c.map(r)} ${c.map(r)} ${p}C${d.map(r)} ${d.map(r)} ${h}" fill="none" stroke="#a33a2a" stroke-width="4"/>` + L([h, [h[0] + dx / n * 16, h[1] + dy / n * 16]], C.iron, 8) }
const jump = (p, y = 0, hip = [200, 143 + y]) => { const sh = [hip[0] + 3, hip[1] - 71], h = [hip[0] + 26, hip[1] - 12]; return svg(body({ sh, hip, near: [[200, F + y], [219, F + y + 6]], hn: [h, 1], back: rope(h, p) })) }
out.kolebnica = [jump([150, 262]) , jump([95, 110]), jump([214, 14]), jump([330, 130]), jump([212, 264], -14), jump([120, 215], 0, [194, 152])]
// Goblet počep
const gob = (hip, sh, a = '') => svg(body({ sh, hip, near: [[200, F], [222, F + 5]], hn: [[sh[0] + 29, sh[1] + 27], 1], mid: db([sh[0] + 36, sh[1] + 22], 1) }) + a)
out.goblet = [gob([200, 142], [202, 70]), gob([184, 158], [204, 89], arrow(120, 120, 0, 45)), gob([170, 188], [198, 122], arrow(110, 140, 0, 45)), gob([163, 220], [193, 155]), gob([171, 186], [199, 120], arrow(110, 185, 0, -45)), gob([200, 142], [202, 70])]
// Upogib komolca: kot podlakti od navpičnice
const curl = (g, a = '') => { const sh = [200, 70], t = g * Math.PI / 180, e = [203, 110], h = [e[0] + 38 * Math.sin(t), e[1] + 38 * Math.cos(t)], p = `<circle cx="${r(h[0])}" cy="${r(h[1])}" r="22" fill="${C.iron}"/><circle cx="${r(h[0])}" cy="${r(h[1])}" r="5" fill="#bbb"/>`; return svg(body({ sh, hip: [199, 142], near: [[200, F], [222, F + 5]], back: p }) + L([sh, e], C.shirt, 15) + L([e, h], C.skin, 11) + `<circle cx="${r(h[0])}" cy="${r(h[1])}" r="7" fill="${C.skin}"/>` + a) }
out.upogib = [curl(12), curl(50, arrow(285, 170, 0, -45)), curl(92, arrow(285, 145, 0, -45)), curl(142), curl(80, arrow(285, 95, 0, 45)), curl(12)]
// Plank
const E = [275, 258], pk = (hip, near, far, a = '', sh = [272, 216]) => svg((far ? leg(hip, far, 1) : '') + head(sh, hip, .12) + leg(hip, near) + L([sh, hip], C.shirt, 31) + L([sh, E], C.shirt, 15) + L([E, [312, 260]], C.skin, 11) + a)
const ok = `<circle cx="352" cy="44" r="22" fill="#2e7d4f"/>` + L([[342, 45], [350, 53], [364, 36]], '#fff', 6), no = `<circle cx="352" cy="44" r="22" fill="#b3372b"/>` + L([[343, 35], [361, 53]], '#fff', 6) + L([[361, 35], [343, 53]], '#fff', 6)
const line = [[200, 227], [[87, 247], [93, 262], 1]], knee = [[196, 200], [[126, 256], [108, 262], 1]]
out.plank = [pk(...knee), pk([199, 210], [[88, 246], [94, 262], 1], [[128, 256], [110, 262], 1]), pk([200, 224], [[87, 246], [93, 262], 1], null, arrow(160, 190, 0, -40)), pk(...line, null, L([[60, 212], [290, 172]], '#2e7d4f', 4) + ok), pk([206, 246], [[92, 249], [97, 262], 1], null, arrow(205, 165, 0, 42, '#b3372b') + no), pk(...knee)]
// Skok na zaboj
const box = `<rect x="250" y="198" width="110" height="70" rx="5" fill="${C.prop}"/><path d="M250 221h110M250 245h110" stroke="#8d7447" stroke-width="2"/>`, bx = (o, a = '') => fit(body({ ...o, back: box }) + a, .78), T = 187
out.skok = [bx({ sh: [172, 70], hip: [170, 142], near: [[170, F]], hn: [[178, 146], 1] }),
  bx({ sh: [188, 104], hip: [152, 166], near: [[170, F]], hn: [[128, 138], 1] }),
  bx({ sh: [196, 50], hip: [184, 121], near: [[172, 234], [184, 252]], hn: [[226, -20], -1] }, arrow(110, 190, 30, -60)),
  bx({ sh: [262, 50], hip: [236, 117], near: [[258, 166], [279, 170]], hn: [[318, 74], -1] }),
  bx({ sh: [304, 74], hip: [270, 137], near: [[300, T]], hn: [[352, 110], -1] }),
  bx({ sh: [302, 1], hip: [300, 73], near: [[300, T]], hn: [[308, 77], 1] }),
  bx({ sh: [256, 74], hip: [238, 143], near: [[200, F - 4], [220, F + 5]], far: [[276, T]], hn: [[262, 148], 1] }, arrow(140, 130, -20, 50))]
// Dvig na prste na eni nogi: peta se premika okoli prstov.
const step = `<rect x="205" y="238" width="195" height="30" fill="${C.prop}"/><path d="M322 238V60" stroke="#8d7447" stroke-width="9" stroke-linecap="round"/>`
const calf = (an, a = '', sw) => { const hip = [an[0] + 2, an[1] - 115], sh = [hip[0] + 2, hip[1] - 71], h = [hip[0] - 4, hip[1] + 5], free = [[an[0] - 46, an[1] - 42], [an[0] - 50, an[1] - 22]], st = [an, [221, 232]]; return fit(body({ sh, hip, near: sw ? free : st, far: sw ? st : free, hf: [[318, sh[1] + 42], -1], hn: [h, 1], back: step, front: db(h) }) + a, .84) }
out.prsti = [calf([200, 226]), calf([199, 243], arrow(110, 180, 0, 45)), calf([203, 218], arrow(110, 220, 0, -45)), calf([210, 207]), calf([202, 222], arrow(110, 180, 0, 45)), calf([200, 226], '', 1)]
// Stranski plank, pogled od spredaj
const sp = (hip, an, a = '', bent) => { const sh = [272, 214], k = bent ? [150, 258] : [(hip[0] + an[0]) / 2, (hip[1] + an[1]) / 2]; return L([sh, E], '#a98847', 15) + L([E, [292, 263]], C.skin2, 11) + head(sh, hip, 0) + L([hip, k], C.pants, 22) + L([k, an], C.pants, 16) + L([an, [an[0] - 7, an[1] - 17]], C.shoe, 11) + L([sh, hip], C.shirt, 31) + L([sh, [238, 192], [hip[0] + 8, hip[1] - 8]], C.skin, 11) + a }
out.stranski = [svg(sp([206, 245], [102, 260], '', 1)), svg(sp([206, 245], [92, 259])), svg(sp([204, 236], [91, 258], arrow(195, 175, 0, -42))), svg(sp([204, 229], [90, 257], L([[70, 222], [285, 170]], '#2e7d4f', 4) + ok)), svg(sp([206, 244], [91, 259], arrow(200, 165, 0, 42, '#b3372b') + no)), svg(`<g transform="matrix(-1 0 0 1 400 0)">${sp([204, 229], [90, 257])}</g>`)]
for (const [k, l] of Object.entries(out)) l.forEach((s, i) => writeFileSync(new URL(`../src/koraki/${k}-${i + 1}.svg`, import.meta.url), s + '\n'))
console.log(Object.values(out).flat().length, 'risb')

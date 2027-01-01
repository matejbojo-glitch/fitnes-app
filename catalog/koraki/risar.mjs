// Iz začetne in končne drže vaje nariše korake. Koti udov se med držama zvezno spreminjajo.
import { C, r, L, ik, svg, arrow, db, ok, no, mir } from '../risbe.mjs'
export { C, r, L, arrow, db, ok, no, mir, svg }
export const all = [], F = 257
export const slug = n => n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const isP = a => Array.isArray(a), mix = (a, b, t) => a + (b - a) * t, mp = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)]
/** Točka glede na starša: kot in dolžina se spreminjata ločeno, da ud potuje v loku. */
const pol = (pa, a, pb, b, p, t) => { const A = Math.atan2(a[1] - pa[1], a[0] - pa[0]), l = Math.hypot(a[0] - pa[0], a[1] - pa[1]); let d = Math.atan2(b[1] - pb[1], b[0] - pb[0]) - A; d = Math.atan2(Math.sin(d), Math.cos(d)); const m = mix(l, Math.hypot(b[0] - pb[0], b[1] - pb[1]), t); return [p[0] + Math.cos(A + d * t) * m, p[1] + Math.sin(A + d * t) * m] }
const same = (a, b) => a && b && Math.hypot(a[0] - b[0], a[1] - b[1]) < 1
/** Pogled od strani: near/far = [gleženj, prsti?, koleno ali stran upogiba], hn/hf = [dlan, komolec ali stran upogiba]. */
const solve = p => {
  const o = { ...p }
  for (const [s, k, a, t] of [['near', 'kn', 'an', 'tn'], ['far', 'kf', 'af', 'tf']]) if (p[s]) { const [A, T, K = -1] = p[s]; o[a] = A; o[t] = T ?? [A[0] + 20, A[1] + 5]; o[k] = isP(K) ? K : ik(p.hip, A, 58, 58, K) }
  for (const [s, e, h] of [['hn', 'en', 'n'], ['hf', 'ef', 'f']]) if (p[s]) { const [H, E = 1] = p[s]; o[h] = H; o[e] = isP(E) ? E : Math.hypot(H[0] - p.sh[0], H[1] - p.sh[1]) > 65 ? mp(p.sh, H, .51) : ik(p.sh, H, 40, 38, E) }
  return o
}
const between = (a, b, t) => {
  const o = { ...a, hip: mp(a.hip, b.hip, t) }
  o.sh = pol(a.hip, a.sh, b.hip, b.sh, o.hip, t)
  for (const [k, n, e] of [['kn', 'an', 'tn'], ['kf', 'af', 'tf']]) if (a[n] && b[n]) {
    if (same(a[n], b[n])) { o[n] = a[n]; const q = mp(a[k], b[k], t); const u = ik(o.hip, a[n], 58, 58, -1), v = ik(o.hip, a[n], 58, 58, 1); o[k] = Math.hypot(u[0] - q[0], u[1] - q[1]) < Math.hypot(v[0] - q[0], v[1] - q[1]) ? u : v }
    else { o[k] = pol(a.hip, a[k], b.hip, b[k], o.hip, t); o[n] = pol(a[k], a[n], b[k], b[n], o[k], t) }
    o[e] = mp([a[e][0] - a[n][0], a[e][1] - a[n][1]], [b[e][0] - b[n][0], b[e][1] - b[n][1]], t); o[e] = [o[n][0] + o[e][0], o[n][1] + o[e][1]]
  }
  for (const [e, h] of [['en', 'n'], ['ef', 'f']]) if (a[h] && b[h]) {
    if (same(a[h], b[h])) { o[h] = a[h]; o[e] = mp(a[e], b[e], t) }
    else { o[e] = pol(a.sh, a[e], b.sh, b[e], o.sh, t); o[h] = pol(a[e], a[h], b[e], b[h], o[e], t) }
  }
  for (const k of ['t', 'v', 'c']) if (a[k] !== undefined || b[k] !== undefined) o[k] = mix(a[k] ?? 0, b[k] ?? 0, t)
  return o
}
const dot = (p, q, c) => `<circle cx="${r(p[0])}" cy="${r(p[1])}" r="${q}" fill="${c}"/>`
const lg = (h, k, a, t, f) => { const c = f ? C.pants2 : C.pants; return L([h, k], c, 21) + L([k, a], c, 15) + L([a, t], C.shoe, 11) }
const am = (s, e, h, f) => { const c = f ? C.skin2 : C.skin; return L([s, e], f ? '#a98847' : C.shirt, 15) + L([e, h], c, 11) + dot(h, 6.5, c) }
const hd = (sh, hip, t = 0) => { const a = Math.atan2(sh[1] - hip[1], sh[0] - hip[0]) + t, p = [sh[0] + Math.cos(a) * 30, sh[1] + Math.sin(a) * 30], g = r((a + Math.PI / 2) * 180 / Math.PI), [x, y] = p.map(r)
  return L([sh, p], C.skin, 11) + dot(p, 16, C.skin) + `<path transform="rotate(${g} ${x} ${y})" d="M${x - 16} ${y + 2}a16 16 0 0 1 30 -9q-15 -2 -20 2q-3 4 -3 9z" fill="#3b2a1e"/>` }
const torso = j => { const c = j.c ?? 0, m = mp(j.sh, j.hip, .5), d = Math.hypot(j.sh[0] - j.hip[0], j.sh[1] - j.hip[1]), x = (j.sh[1] - j.hip[1]) / d, y = -(j.sh[0] - j.hip[0]) / d; return c ? `<path d="M${j.sh.map(r)}Q${r(m[0] + x * c)} ${r(m[1] + y * c)} ${j.hip.map(r)}" fill="none" stroke="${C.shirt}" stroke-width="31" stroke-linecap="round"/>` : L([j.sh, j.hip], C.shirt, 31) }
const side = (j, d) => (d.back?.(j) ?? '') + (j.f ? am(j.sh, j.ef, j.f, 1) : '') + (j.af ? lg(j.hip, j.kf, j.af, j.tf, 1) : '') + hd(j.sh, j.hip, j.t) + (j.an ? lg(j.hip, j.kn, j.an, j.tn) : '') + torso(j) + (d.mid?.(j) ?? '') + (j.n ? am(j.sh, j.en, j.n) : '') + (d.front?.(j) ?? '')
/** Pogled od spredaj: f = stopali, k = koleni, h = dlani, el = komolca, u = dvig ramen. */
const solveF = p => { const sh = p.sh ?? [p.hip[0], p.hip[1] - 72], o = { ...p, sh, S: [], H: [], k: [], el: [] }; for (const i of [0, 1]) { const s = i ? 1 : -1; o.S[i] = [sh[0] + s * 24, sh[1] + 2 - (p.u ?? 0)]; o.H[i] = [p.hip[0] + s * 11, p.hip[1] + s * (p.tilt ?? 0)]; o.k[i] = p.k?.[i] ?? mp(o.H[i], p.f[i], .5); o.el[i] = p.el?.[i] ?? [(o.S[i][0] + p.h[i][0]) / 2 + s * 4, (o.S[i][1] + p.h[i][1]) / 2] } return o }
const betweenF = (a, b, t) => { const o = { ...a, hip: mp(a.hip, b.hip, t), sh: mp(a.sh, b.sh, t), S: [], H: [], k: [], el: [], h: [], f: [] }; for (const i of [0, 1]) { o.S[i] = mp(a.S[i], b.S[i], t); o.H[i] = mp(a.H[i], b.H[i], t); o.f[i] = mp(a.f[i], b.f[i], t); o.k[i] = mp(a.k[i], b.k[i], t); o.el[i] = pol(a.S[i], a.el[i], b.S[i], b.el[i], o.S[i], t); o.h[i] = pol(a.el[i], a.h[i], b.el[i], b.h[i], o.el[i], t) } return o }
const front = (j, d) => (d.back?.(j) ?? '') + [0, 1].map(i => L([j.H[i], j.k[i]], C.pants, 21) + L([j.k[i], j.f[i]], C.pants, 15) + L([j.f[i], [j.f[i][0] + (i ? 8 : -8), j.f[i][1] + (d.top ? -3 : 5)]], C.shoe, 12)).join('')
  + L([j.sh, [j.sh[0], j.sh[1] - 32]], C.skin, 12) + L([[j.S[0][0] + 11, j.S[0][1] - 2], [j.S[1][0] - 11, j.S[1][1] - 2], [j.hip[0] + 7, j.hip[1]], [j.hip[0] - 7, j.hip[1]], [j.S[0][0] + 11, j.S[0][1] - 2]], C.shirt, 24) + L([j.sh, j.hip], C.shirt, 24)
  + dot([j.sh[0], j.sh[1] - 36], 16, C.skin) + `<path d="M${r(j.sh[0] - 16)} ${r(j.sh[1] - 37)}a16 16 0 0 1 32 0q-16 -9 -32 0z" fill="#3b2a1e"/>` + (d.mid?.(j) ?? '')
  + [0, 1].map(i => L([j.S[i], j.el[i]], C.shirt, 14) + L([j.el[i], j.h[i]], C.skin, 11) + dot(j.h[i], 6.5, C.skin)).join('') + (d.front?.(j) ?? '')
const get = (j, k) => k === 'L' ? j.h[0] : k === 'R' ? j.h[1] : k === 'FR' ? j.f[1] : k === 'FL' ? j.f[0] : k === 'KR' ? j.k[1] : k === 'KL' ? j.k[0] : j[k]
/** Puščica v smeri giba, postavljena na zunanjo stran uda. */
const way = (j, a, b, k) => { const p = get(j, k), A = get(a, k), B = get(b, k), dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy); if (l < 3) return ''; const x = dx / l, y = dy / l, m = k === 'sh' ? 64 : k === 'hip' ? 62 : 40, s = [1, -1].map(q => Math.min(...[j.sh, j.hip, mp(j.sh, j.hip, .5), ...(j.an ? [j.kn, j.an] : [])].map(c => Math.hypot(p[0] - y * m * q - c[0], p[1] + x * m * q - c[1])))), q = s[0] >= s[1] ? 1 : -1, n = [p[0] - y * m * q, p[1] + x * m * q]; return arrow(n[0] - x * 22, n[1] - y * 22, x * 44, y * 44) }
const wrap = (b, k, top) => { const g = k === 1 ? b : `<g transform="translate(${r(200 - 205 * k)} ${r(268 - 268 * k)}) scale(${k})">${b}</g>`; return top ? svg(g).replace(/<path d="M0 268H400V300H0z"[^>]*>/, '') : svg(g) }
/**
 * E(ime, { A, B, M?, seq?, ar, k, back, mid, front, top, ov }, opisi). Brez seq: začetek, med gibom, konec, vračanje, začetek.
 * seq: seznam [drža, puščica iz, puščica v] ali drža; ov: dodatek na posamezni sliki.
 */
export const E = (name, d, text) => {
  const F2 = !!(d.A.f && d.A.hip && !d.A.near), S = F2 ? solveF : solve, bt = F2 ? betweenF : between, key = d.ar ?? (F2 ? 'R' : 'n')
  const fr = d.seq ? d.seq.map(q => q.from ? { j: bt(S(q.from), S(q.to), q.t ?? .5), a: S(q.from), b: S(q.to), ar: q.ar } : { j: S(q) })
    : (() => { const a = S(d.A), b = S(d.B), m = d.M ? S(d.M) : null, x = m ?? bt(a, b, .5); return [{ j: a }, { j: x, a, b }, { j: b }, { j: x, a: b, b: a }, { j: a }] })()
  const steps = text.split('|').map(s => s.trim()); if (steps.length !== fr.length) throw Error(`${name}: ${steps.length} opisov, ${fr.length} slik`)
  const draw = F2 ? front : side
  const pics = fr.map(({ j, a, b, ar }, i) => wrap((d.flip?.includes(i) ? mir : x => x)(draw(j, d) + (a ? [key].flat().map(k => way(j, a, b, ar ?? k)).join('') : '')) + (d.ov?.[i] ?? ''), d.k ?? 1, d.top))
  all.push({ name, file: slug(name), steps, pics })
}
/** Korak med dvema držama za seq. */
export const go = (from, to, ar, t) => ({ from, to, ar, t })
// Oprema
const rect = (x, y, w, h, c, q = 4) => `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" rx="${q}" fill="${c}"/>`
const G = '#7b7f84', P = '#a33a2a'
export const X = {
  rect, G, P, dot,
  plate: (p, q = 23) => dot(p, q, C.iron) + dot(p, 5, '#bbb'),
  kb: ([x, y], up) => up ? `<circle cx="${r(x - 15)}" cy="${r(y + 6)}" r="16" fill="${C.iron}"/>` : `<path d="M${r(x - 9)} ${r(y + 12)}v-10h18v10" fill="none" stroke="${C.iron}" stroke-width="6"/><circle cx="${r(x)}" cy="${r(y + 24)}" r="16" fill="${C.iron}"/>`,
  bench: (a, b, y = 197) => rect(a, y, b - a, 11, C.prop) + L([[a + 18, y + 11], [a + 18, 266]], G, 7) + L([[b - 18, y + 11], [b - 18, 266]], G, 7),
  pad: (a, b, w = 13) => L([a, b], C.prop, w), post: (...p) => L(p, G, 7), box: (x, y, w, h = 268 - y) => rect(x, y, w, h, C.prop) + L([[x, y + h / 2], [x + w, y + h / 2]], '#8d7447', 2),
  cable: (a, b) => L([a, b], '#333', 2.5), tower: (x, y) => L([[x, 266], [x, -30]], G, 10) + dot([x, y], 9, C.iron), band: (...p) => L(p, P, 5), rails: x => L([[x, 266], [x, -60]], '#9aa0a5', 5),
}

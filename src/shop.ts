import { plural, show } from './logic'
import type { Menu } from './menu'

const UNIT: [RegExp, string, number][] = [[/^kg$/, 'g', 1000], [/^dag$/, 'g', 10], [/^g$/, 'g', 1], [/^l$/, 'ml', 1000], [/^dl$/, 'ml', 100], [/^ml$/, 'ml', 1], [/^kos/, 'kos', 1], [/^žličk/, 'žlička', 1], [/^žlic/, 'žlica', 1], [/^rezin/, 'rezina', 1], [/^skodelic/, 'skodelica', 1], [/^pest/, 'pest', 1]]
const WORD: Record<string, [string, string, string, string]> = { kos: ['kos', 'kosa', 'kosi', 'kosov'], žlička: ['žlička', 'žlički', 'žličke', 'žličk'], žlica: ['žlica', 'žlici', 'žlice', 'žlic'], rezina: ['rezina', 'rezini', 'rezine', 'rezin'], skodelica: ['skodelica', 'skodelici', 'skodelice', 'skodelic'], pest: ['pest', 'pesti', 'pesti', 'pesti'] }
/** Pri razponu velja zgornja meja, da hrane ne zmanjka. */
export function amount(q: string) {
  const m = q.toLowerCase().match(/^(?:pribl\.?|ca\.?|~)?\s*(\d+(?:[.,]\d+)?)(?:\s*(\/|[-–])\s*(\d+(?:[.,]\d+)?))?\s*([a-zčšž]+)\.?$/); if (!m) return
  const u = UNIT.find(([r]) => r.test(m[4])); if (!u) return
  const a = Number(m[1].replace(',', '.')), b = m[3] ? Number(m[3].replace(',', '.')) : 0
  return { n: (m[2] === '/' ? (b ? a / b : a) : Math.max(a, b)) * u[2], unit: u[1] }
}
const text = (n: number, u: string) => {
  n = Math.round(n * 100) / 100
  if (u === 'g' || u === 'ml') return n >= 1000 ? `${show(n / 1000)} ${u === 'g' ? 'kg' : 'l'}` : `${show(n)} ${u}`
  const w = WORD[u]; return Number.isInteger(n) ? plural(n, ...w) : `${show(n)} ${w[2]}`
}
export type Buy = { key: string; name: string; qty: string; note: string }
const key = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim()
/** Ista živila iz vseh obrokov sešteje za izbrano število dni. */
export function shopping(m: Menu, days: number): Buy[] {
  const all = new Map<string, { name: string; sum: Map<string, number>; other: Map<string, number>; notes: Set<string> }>()
  for (const f of m.meals.flatMap(x => x.foods)) {
    const k = key(f.name), x = all.get(k) ?? { name: f.name, sum: new Map(), other: new Map(), notes: new Set<string>() }, a = amount(f.qty); all.set(k, x)
    if (a) x.sum.set(a.unit, (x.sum.get(a.unit) ?? 0) + a.n * days); else if (f.qty) x.other.set(f.qty, (x.other.get(f.qty) ?? 0) + days)
    if (f.note) x.notes.add(f.note)
  }
  return [...all].map(([k, x]) => ({ key: k, name: x.name, qty: [...[...x.sum].map(([u, n]) => text(n, u)), ...[...x.other].map(([q, n]) => `${n} × ${q}`)].join(' + '), note: [...x.notes].join('; ') }))
}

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
  const w = WORD[u]; return Number.isInteger(n) ? plural(n, ...w) : `${show(n)} ${u === 'kos' ? w[1] : w[2]}`
}
/** Zaokroži na 5 g, pri kosih na polovico; pri nakupu vedno navzgor. */
const near = (n: number, u: string, up?: boolean) => { const s = u === 'g' || u === 'ml' ? n < 20 ? 1 : 5 : up ? 1 : .5; return Math.max(s, (up ? Math.ceil(n / s - 1e-6) : Math.round(n / s)) * s) }
/** Količina za obe porciji skupaj; share je velikost druge porcije glede na prvo. Česar ne zna sešteti, označi z 2 ×. */
export const both = (q: string, share = 1) => { const a = amount(q); return a ? text(share === 1 ? a.n * 2 : near(a.n * (1 + share), a.unit), a.unit) : q && `2 × ${q}` }
/** Oddelki v trgovini po vrsti; česar ne prepozna, gre med ostalo. */
export const DEPTS = ['Sadje in zelenjava', 'Meso in ribe', 'Mlečni izdelki in jajca', 'Ostalo'] as const
export function dept(name: string): typeof DEPTS[number] {
  const s = name.toLowerCase()
  if (/konzerv|lastnem soku|kokos(?!ov jogurt)|olje|olive|pelati|suh[aeio]?$|kumaric|mezg|omaka|balzam|vaflj|arašid|mandlj|moka|sok$|testenin|rezanci|ravioli|tortelini|njoki|napitek|namaz$|džem|kaša|tofu|medaljon/.test(s)) return 'Ostalo'
  if (/piščan|puran|goved|teletin|meso|mesa|zrezek|šunk|hrenovk|lign|losos|oslič|postrv|tuna|tune|(?:^| )rib[ae]|brancin|orada|skuša|sardin|file|^rakci|morski sadeži|svinj|pršut|slanin|salam|klobas|čevapčič|inčun/.test(s)) return 'Meso in ribe'
  if (/jajc|jogurt|skut|sir|mleko|mocarel|feta|parmezan|smetan|kefir|skyr|kvark|puding|maslo|rikot|burat/.test(s)) return 'Mlečni izdelki in jajca'
  if (/banan|hrušk|jabolk|pomaranč|mandarin|limon|kivi|grozdj|breskv|sliv|jagod|borovnic|malin|sadj|brokoli|korenj|čebul|česen|solat|paradižnik|paprik|kumar|krompir|špinač|cvetač|blitv|pesa|radič|zelen|^por( |$)|gob|šampinjon|bučk|zelj|ohrovt|avokado|mango|višnj|grah|rukol|motovil|špargl|koleraba|redkvic|buča|ananas|marelic|stročj|kalčk/.test(s)) return 'Sadje in zelenjava'
  return 'Ostalo'
}
export type Buy = { key: string; name: string; qty: string; note: string }
const key = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim()
/** S share doda še drugo porcijo. Ista živila iz vseh obrokov sešteje; seznam vsebuje en jedilnik za vsak dan nakupa. */
export function shopping(days: Menu[], share = 0): Buy[] {
  const all = new Map<string, { name: string; sum: Map<string, number>; other: Map<string, number>; notes: Set<string> }>()
  for (const f of days.flatMap(m => m.meals).flatMap(x => x.foods)) {
    const k = key(f.name), x = all.get(k) ?? { name: f.name, sum: new Map(), other: new Map(), notes: new Set<string>() }, a = amount(f.qty); all.set(k, x)
    if (a) x.sum.set(a.unit, (x.sum.get(a.unit) ?? 0) + a.n); else if (f.qty) x.other.set(f.qty, (x.other.get(f.qty) ?? 0) + 1)
    if (f.note) x.notes.add(f.note)
  }
  return [...all].map(([k, x]) => ({ key: k, name: x.name, qty: [...[...x.sum].map(([u, n]) => text(share ? near(n * (1 + share), u, true) : n, u)), ...[...x.other].map(([q, n]) => `${share ? n * 2 : n} × ${q}`)].join(' + '), note: [...x.notes].join('; ') }))
}

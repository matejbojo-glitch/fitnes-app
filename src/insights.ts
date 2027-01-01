import type { Exercise, Program, Rec, SetLog } from './types'
import { dayKey, parseDay, pick, sessions, show } from './logic'
import { find } from './Catalog'
import { pair } from './watch-data'

export const addDays = (d: string, n: number) => { const x = parseDay(d); x.setDate(x.getDate() + n); return dayKey(x) }
export const monday = (d = dayKey()) => addDays(d, -((parseDay(d).getDay() + 6) % 7))
export const mean = (l: number[]) => l.length ? l.reduce((a, x) => a + x, 0) / l.length : undefined

/* ---------- Predlog teže ---------- */
const range = (t: string) => { const m = t.match(/^(\d+)(?:\s*[-–]\s*(\d+)|\s*\/\s*\d+)?$/); return m ? { lo: +m[1], hi: +(m[2] ?? m[1]) } : null }
/** Najmanjši običajen korak za opremo. */
export const stepOf = (e: Exercise, kg: number) => e.load === 'DB' ? (kg < 10 ? 1 : 2) : e.load === 'KB' ? 4 : 2.5
export type Advice = { kg: number[]; dir: 'up' | 'same' | 'down'; why: string }

/**
 * Predlog za naslednji trening iz zadnjih izvedb iste vaje z istim ciljem.
 * Vse serije na cilju: več. Pod ciljem: isto, po dveh zaporednih neuspehih manj.
 */
export function advise(recs: Rec[], workoutId: string, e: Exercise, today = dayKey()): Advice | undefined {
  if (e.sec || /drop/i.test(e.note)) return
  const n = Math.max(1, e.sets), goals = Array.from({ length: n }, (_, i) => pick(e.reps, i)), aim = goals.map(range)
  if (aim.some(x => !x)) return
  const past: { date: string; sets: SetLog[] }[] = []
  for (const s of sessions(recs)) {
    const sets = s.data.sets.filter(x => x.ex === e.name && x.set <= n && x.kg != null && x.kg > 0 && x.reps != null && (x.goal != null ? x.goal === goals[x.set - 1] : s.data.workoutId === workoutId)).sort((a, b) => a.set - b.set)
    if (!sets.length) continue
    if (new Set(sets.map(x => x.set)).size < sets.length) return // vaja je v treningu dvakrat
    past.push({ date: s.date, sets }); if (past.length === 2) break
  }
  const last = past[0]; if (!last) return
  const failed = (p: typeof last) => p.sets.some(x => x.reps! < aim[x.set - 1]!.lo), reached = (extra: number) => last.sets.length === n && last.sets.every(x => x.reps! >= aim[x.set - 1]!.hi + extra)
  const kg = goals.map((_, i) => (last.sets.find(x => x.set === i + 1) ?? last.sets[last.sets.length - 1]).kg!)
  const top = Math.max(...kg), step = stepOf(e, top), same = (why: string): Advice => ({ kg, dir: 'same', why })
  if (failed(last)) return past[1] && failed(past[1]) && Math.max(...past[1].sets.map(x => x.kg!)) <= top
    ? { kg: kg.map(k => { const s = stepOf(e, k); return k <= s ? k : Math.max(s, Math.floor(k * .9 / s) * s) }), dir: 'down', why: 'Dvakrat zapored je zmanjkalo ponovitev.' } : same('Zadnjič je zmanjkalo ponovitev, poskusi še enkrat.')
  if (last.date < addDays(today, -28)) return same('Po daljšem premoru začni z isto težo.')
  if (last.sets.length < n) return same('Zadnjič niso bile vpisane vse serije.')
  if (!reached(0)) return same('Najprej dosezi zgornjo mejo ponovitev v vseh serijah.')
  // Pri lahkih utežeh je korak velik, zato najprej več ponovitev.
  if (step / top > .12 && !reached(2)) return same('Naredi ponovitev ali dve več, nato povečaj težo.')
  return { kg: kg.map(k => k + stepOf(e, k)), dir: 'up', why: 'Zadnjič so uspele vse serije.' }
}
export const adviceKg = (a: Advice) => { const lo = Math.min(...a.kg), hi = Math.max(...a.kg); return lo === hi ? `${show(lo)} kg` : `${show(lo)}–${show(hi)} kg` }

/* ---------- Tedenski pregled ---------- */
const SKIP = ['Kardio', 'Ogrevanje in gibljivost']
const muscle = (ex: string) => { const g = find(ex)?.group ?? 'Drugo'; return SKIP.includes(g) ? '' : g }
export type Week = { count: number; min: number; kg: number; sets: Map<string, number>; best: { ex: string; kg: number; was: number }[]; sleep?: number; steps?: number; weight?: number; ate: number; meals: number }
/** Po en zapis na dan; zapis z ure ima prednost pred ročnim. */
const perDay = (l: Rec[], f: (r: Rec) => number | undefined) => { const m = new Map<string, number>(); for (const r of [...l].sort((a, b) => Number(!!a.data.watch) - Number(!!b.data.watch) || (a.updated_at < b.updated_at ? -1 : 1))) { const v = f(r); if (v != null) m.set(r.date, v) } return m }

export function week(recs: Rec[], from: string): Week {
  const to = addDays(from, 6), inn = recs.filter(r => r.date >= from && r.date <= to), of = (k: string) => inn.filter(r => r.kind === k)
  const { used } = pair(inn), ses = sessions(inn), watch = of('watch').filter(r => !used.has(r.id)), cardio = of('cardio')
  const sets = new Map<string, number>(), now = new Map<string, number>(), was = new Map<string, number>()
  for (const s of ses) for (const x of s.data.sets) {
    const g = muscle(x.ex); if (g) sets.set(g, (sets.get(g) ?? 0) + 1)
    if (x.kg && x.reps) now.set(x.ex, Math.max(now.get(x.ex) ?? 0, x.kg))
  }
  for (const s of sessions(recs)) if (s.date < from) for (const x of s.data.sets) if (x.kg && x.reps) was.set(x.ex, Math.max(was.get(x.ex) ?? 0, x.kg))
  const avg = (k: string, f: (r: Rec) => number | undefined) => mean([...perDay(of(k), f).values()])
  return {
    count: ses.length + watch.length + cardio.length,
    min: Math.round(ses.reduce((a, s) => a + (s.data.end - s.data.start) / 60000, 0) + [...watch, ...cardio].reduce((a, r) => a + (r.data.min ?? 0), 0)),
    kg: ses.reduce((a, s) => a + s.data.sets.reduce((b, x) => b + (x.kg ?? 0) * (x.reps ?? 0), 0), 0), sets,
    best: [...now].filter(([ex, kg]) => was.has(ex) && kg > was.get(ex)!).map(([ex, kg]) => ({ ex, kg, was: was.get(ex)! })),
    sleep: avg('sleep', r => r.data.hours), steps: avg('day', r => r.data.steps), weight: avg('body', r => r.data.weight),
    ate: of('eaten').reduce((a, r) => a + r.data.done.length, 0), meals: of('eaten').reduce((a, r) => a + r.data.total, 0),
  }
}
/** Mišične skupine iz obeh tednov in iz programa, tudi tiste brez serij. */
export function muscles(a: Week, b: Week, p?: Program) {
  const plan = p?.workouts.filter(w => w.section === 'program').flatMap(w => w.exercises.map(e => muscle(e.name))) ?? []
  return [...new Set([...a.sets.keys(), ...b.sets.keys(), ...plan])].filter(Boolean).map(g => ({ g, now: a.sets.get(g) ?? 0, was: b.sets.get(g) ?? 0 })).sort((x, y) => y.now - x.now || y.was - x.was || x.g.localeCompare(y.g, 'sl'))
}

/* ---------- Pripravljenost ---------- */
export type Ready = { days: number; low: string[]; facts: string[] }
export const NEED = 7
/** Današnje vrednosti primerja z običajnimi v zadnjih 28 dneh. Brez podatkov vrne undefined. */
export function ready(recs: Rec[], today = dayKey()): Ready | undefined {
  const l = recs.filter(r => r.date >= addDays(today, -28) && r.date <= today), of = (k: string) => l.filter(r => r.kind === k)
  const src: [string, Map<string, number>, (v: number, b: number) => boolean, (v: number) => string][] = [
    ['kratek spanec', perDay(of('sleep'), r => r.data.hours), (v, b) => v <= b - 1, v => `spanec ${show(Math.round(v * 10) / 10)} h`],
    ['višji utrip v mirovanju', perDay(of('day'), r => r.data.rhr), (v, b) => v >= b + 5, v => `utrip v mirovanju ${Math.round(v)}`],
    ['nižji HRV', perDay(of('day'), r => r.data.hrv), (v, b) => v <= b * .8, v => `HRV ${Math.round(v)} ms`]]
  const out: Ready = { days: 0, low: [], facts: [] }
  if (!src.some(([, m]) => m.size)) return
  for (const [bad, m, worse, text] of src) {
    const old = [...m].filter(([d]) => d < today).map(([, v]) => v), v = m.get(today); out.days = Math.max(out.days, old.length)
    if (v == null || old.length < NEED) continue
    const b = mean(old)!; out.facts.push(`${text(v)} (običajno ${text(b).replace(/^\D+/, '')})`); if (worse(v, b)) out.low.push(bad)
  }
  return out
}

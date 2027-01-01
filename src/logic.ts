import type { Exercise, Program, Rec, Session, SetLog, Step, Workout } from './types'

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const parseDay = (s: string) => new Date(s + 'T12:00:00')
export const fmtDay = (s: string, o: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'long' }) =>
  parseDay(s).toLocaleDateString('sl-SI', o)
export const fmtSec = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
/** Slovenska množina: 1 vaja, 2 vaji, 3-4 vaje, 5 vaj. */
export const plural = (n: number, a: string, b: string, c: string, d: string) => {
  const m = n % 100
  return `${n} ${m === 1 ? a : m === 2 ? b : m === 3 || m === 4 ? c : d}`
}
export const nSets = (n: number) => plural(n, 'serija', 'seriji', 'serije', 'serij')
export const nEx = (n: number) => plural(n, 'vaja', 'vaji', 'vaje', 'vaj')
/** Sprejme decimalno vejico ali piko. */
export const num = (s: string) => {
  const t = s.trim().replace(',', '.')
  const n = Number(t)
  return t && Number.isFinite(n) && n >= 0 ? n : null
}
export const show = (n: number) => n.toLocaleString('sl-SI', { maximumFractionDigits: 2 })

export function groups(list: Exercise[]): Exercise[][] {
  const out: Exercise[][] = []
  for (const e of list) e.link && out.length ? out[out.length - 1].push(e) : out.push([e])
  return out
}
export const groupLabel = (g: Exercise[]) =>
  g[0].sec ? `Krožni trening · ${plural(g[0].sets, 'krog', 'kroga', 'krogi', 'krogov')}` : `Superset · ${nSets(g[0].sets)}`

export const pick = (reps: string, i: number) => {
  const p = reps.split(',').map(x => x.trim())
  return p[Math.min(i, p.length - 1)]
}
/** Trening razvije v zaporedje korakov; vaje v supersetu se izmenjujejo. */
export function steps(list: Exercise[]): Step[] {
  const out: Step[] = []
  for (const g of groups(list)) {
    const total = Math.max(1, g[0].sets)
    for (let r = 0; r < total; r++)
      for (const ex of g)
        out.push({ ex, set: r + 1, total, target: ex.sec ? `${ex.sec} s` : pick(ex.reps, r), rest: ex.rest, group: g.length > 1 ? groupLabel(g) : '', last: false })
    const end = out[out.length - 1]; end.last = true; end.rest = end.ex.next ?? end.rest
  }
  if (out.length) out[out.length - 1].rest = 0
  return out
}
/** Opis počitkov za skupino vaj; pri zadnji skupini ni počitka do naslednje vaje. */
export function restText(g: Exercise[], more: boolean) {
  const e = g[g.length - 1], between = g[0].sets > 1 && e.rest > 0, next = more ? e.next ?? e.rest : 0
  return [between && `Med serijami ${fmtSec(e.rest)}`, next > 0 && `${between ? 'do' : 'Do'} naslednje vaje ${fmtSec(next)}`].filter(Boolean).join(' · ')
}
export const target = (e: Exercise) =>
  [e.sec ? `${e.sets > 1 ? e.sets + ' × ' : ''}${e.sec} s` : e.reps ? `${e.sets} × ${e.reps}` : nSets(e.sets), e.load, e.note].filter(Boolean).join(' · ')

type SessionRec = Omit<Rec, 'data'> & { data: Session }
export const sessions = (recs: Rec[]) =>
  recs.filter(r => r.kind === 'session').sort((a, b) => b.data.start - a.data.start) as SessionRec[]

/** Zadnji rezultat za isto vajo, po možnosti za isto zaporedno serijo. */
export function lastSet(recs: Rec[], ex: string, set: number): SetLog | undefined {
  for (const s of sessions(recs)) {
    const m = s.data.sets.filter(x => x.ex === ex && (x.kg != null || x.reps != null))
    if (m.length) return m.find(x => x.set === set) ?? m[m.length - 1]
  }
}
export const volume = (s: Session) => s.sets.reduce((a, x) => a + (x.kg ?? 0) * (x.reps ?? 0), 0)

/** Naslednji trening programa po zadnjem opravljenem; preskoči tiste brez vaj. */
/** Današnji trening: najprej s koledarja, nato po dnevu na začetku opisa (»Ponedeljek. …«); če ga danes ni ali je opravljen, prvi v prihodnjih dneh, sicer naslednji v programu. */
export function dueWorkout(p: Program, recs: Rec[], d = dayKey()): { w: Workout; now: boolean; on?: string } | undefined {
  const done = new Set(sessions(recs).filter(s => s.date === d).map(s => s.data.workoutId)), open = p.workouts.filter(w => w.exercises.length && !done.has(w.id))
  const on = (k: number) => { const x = parseDay(d); x.setDate(x.getDate() + k); return x.toLocaleDateString('sl-SI', { weekday: 'long' }) }, by = (l: Workout[], k: number) => l.find(w => w.section === 'program' && w.focus.toLowerCase().startsWith(on(k)))
  const w = open.find(w => recs.some(r => r.kind === 'plan' && r.date === d && r.data.workoutId === w.id)) ?? by(open, 0)
  if (w) return { w, now: true }
  for (let k = 1; k < 7; k++) { const x = by(p.workouts.filter(w => w.exercises.length), k); if (x) return { w: x, now: false, on: on(k) } }
  const n = nextWorkout(p, recs); return n && { w: n, now: false }
}
export function nextWorkout(p: Program, recs: Rec[]) {
  const main = p.workouts.filter(w => w.section === 'program')
  const last = sessions(recs).find(s => main.some(w => w.id === s.data.workoutId))
  const i = last ? main.findIndex(w => w.id === last.data.workoutId) : -1
  for (let k = 1; k <= main.length; k++) {
    const w = main[(i + k) % main.length]
    if (w.exercises.length) return w
  }
}
export function isProgram(x: any): x is Program {
  return !!x && typeof x.title === 'string' && Array.isArray(x.workouts) && x.workouts.every((w: any) =>
    typeof w.id === 'string' && typeof w.title === 'string' && ['ogrevanje', 'program', 'abs'].includes(w.section) && Array.isArray(w.exercises) &&
    w.exercises.every((e: any) => typeof e.name === 'string' && Number.isFinite(e.sets) && Number.isFinite(e.rest) && typeof e.reps === 'string' && (e.next == null || Number.isFinite(e.next))))
}
export const isRec = (r: any): r is Rec =>
  !!r && typeof r.id === 'string' && typeof r.date === 'string' && !!r.data && !isNaN(Date.parse(r.updated_at)) &&
  (r.kind !== 'program' || isProgram(r.data)) && (r.kind !== 'session' || Array.isArray(r.data.sets)) &&
  ['program', 'session', 'plan', 'body', 'water', 'sleep', 'cardio', 'profile', 'watch', 'day', 'menu', 'eaten', 'shop'].includes(r.kind) && (r.kind !== 'menu' || Array.isArray(r.data.meals)) && (!['eaten', 'shop'].includes(r.kind) || Array.isArray(r.data.done))

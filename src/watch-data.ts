import type { Kind, Rec } from './types'
import { dayKey, parseDay } from './logic'

export type RawWorkout = { workoutType: string; startDate: string; endDate: string; totalEnergyBurned?: number; totalDistance?: number; sourceName?: string; hrAvg?: number; hrMax?: number }
export type RawSleep = { value: number; startDate: string; endDate: string; sourceId?: string; sourceName?: string; stages?: { stage: string; durationMinutes: number }[] }
export type RawPoint = { value: number; startDate: string }
export type RawSpan = { value: number; startDate: string; endDate: string; sourceId?: string }
export type RawDay = { startDate: string; value: number; values: Partial<Record<'sum' | 'average' | 'min' | 'max', number>> }
export type Raw = { workouts: RawWorkout[]; sleep: RawSleep[]; days: Partial<Record<'steps' | 'distance' | 'calories' | 'heartRate' | 'restingHeartRate', RawDay[]>>; points: Partial<Record<'weight' | 'bodyFat' | 'heartRateVariability' | 'oxygenSaturation' | 'vo2Max' | 'respiratoryRate' | 'flightsClimbed', RawPoint[]>>; spans: Partial<Record<'steps' | 'distance' | 'calories' | 'totalCalories', RawSpan[]>> }
export type Draft = { id: string; kind: Kind; date: string; data: any }
/** Trening z ure. Časi so v milisekundah, razdalja v km. */
export type WatchData = { type: string; start: number; end: number; min: number; km?: number; kcal?: number; hrAvg?: number; hrMax?: number; source?: string }

const NAMES: Record<string, string> = {
  other: 'Trening', cardio: 'Kardio', running: 'Tek', runningTreadmill: 'Tek na stezi', trackAndField: 'Tek', walking: 'Hoja', hiking: 'Pohod', cycling: 'Kolesarjenje', bikingStationary: 'Sobno kolo', swimming: 'Plavanje', swimmingPool: 'Plavanje v bazenu', swimmingOpenWater: 'Plavanje v odprti vodi',
  rowing: 'Veslanje', rowingMachine: 'Veslaški ergometer', elliptical: 'Eliptik', stairClimbing: 'Stopnice', stairs: 'Stopnice', stairClimbingMachine: 'Stopniščna naprava', strengthTraining: 'Trening za moč', traditionalStrengthTraining: 'Trening za moč', functionalStrengthTraining: 'Funkcionalna vadba', weightlifting: 'Dvigovanje uteži', calisthenics: 'Vadba z lastno težo',
  highIntensityIntervalTraining: 'Intervalni trening', crossTraining: 'Križni trening', bootCamp: 'Vodena vadba', exerciseClass: 'Vodena vadba', yoga: 'Joga', pilates: 'Pilates', stretching: 'Raztezanje', flexibility: 'Raztezanje', guidedBreathing: 'Dihalne vaje', meditation: 'Meditacija', dancing: 'Ples', dance: 'Ples', boxing: 'Boks', martialArts: 'Borilne veščine',
  soccer: 'Nogomet', basketball: 'Košarka', volleyball: 'Odbojka', handball: 'Rokomet', tennis: 'Tenis', tableTennis: 'Namizni tenis', badminton: 'Badminton', squash: 'Skvoš', hockey: 'Hokej', iceHockey: 'Hokej na ledu', skating: 'Drsanje', iceSkating: 'Drsanje', skatingSports: 'Drsanje', skiing: 'Smučanje', downhillSkiing: 'Smučanje', crossCountrySkiing: 'Tek na smučeh', snowboarding: 'Deskanje na snegu', snowshoeing: 'Krpljanje', climbing: 'Plezanje', rockClimbing: 'Plezanje', golf: 'Golf', paddling: 'Veslanje na vodi', jumpRope: 'Kolebnica',
}
export const typeName = (t: string) => NAMES[t] ?? 'Trening z uro'
const r = (n: number | undefined, d = 0) => n == null || !Number.isFinite(n) ? undefined : Math.round(n * 10 ** d) / 10 ** d
const ms = (s: string) => Date.parse(s)
const clean = (o: any) => Object.fromEntries(Object.entries(o).filter(([, v]) => v != null))
/** Delež prekrivanja glede na krajši interval. */
export const overlap = (a: { start: number; end: number }, b: { start: number; end: number }) =>
  Math.max(0, Math.min(a.end, b.end) - Math.max(a.start, b.start)) / Math.max(1, Math.min(a.end - a.start, b.end - b.start))

/**
 * Vsota zapisov v obdobju. Znotraj vira se isti čas šteje enkrat, med viri velja največja vsota (telefon in ura se ne seštejeta).
 * Seštevki Health Connecta izpustijo aplikacije, ki niso na uporabnikovem prednostnem seznamu, zato jih ne uporabimo samih.
 */
export function total(l: RawSpan[] | undefined, from: number, to: number) {
  const by = new Map<string, { s: number; e: number; v: number }[]>()
  l?.forEach(x => { const s = ms(x.startDate), e = Math.max(ms(x.endDate), s + 1); if (e > from && s < to) { const k = x.sourceId ?? '', a = by.get(k); a ? a.push({ s, e, v: x.value }) : by.set(k, [{ s, e, v: x.value }]) } })
  let best = 0
  for (const a of by.values()) {
    let sum = 0, seen = from
    for (const { s, e, v } of a.sort((p, q) => p.s - q.s || p.e - q.e)) { const b = Math.max(s, seen), c = Math.min(e, to); if (c > b) { sum += v * (c - b) / (e - s); seen = c } }
    best = Math.max(best, sum)
  }
  return best
}

/** Podatke Health Connecta pretvori v zapise aplikacije. `from` je prvi dan, ki je prebran v celoti. */
export function build(raw: Raw, from: string): Draft[] {
  const out: Draft[] = []
  // Isti trening lahko pošljeta dve aplikaciji (npr. Garmin in Strava): ostane tisti z več podatki.
  // Kalorije vtičnika so lahko le ocena iz bazalne presnove, zato veljajo samo zapisane.
  const all = raw.workouts.map(w => { const start = ms(w.startDate), end = ms(w.endDate); return { start, end, w: { ...w,
    totalEnergyBurned: total(raw.spans.calories, start, end) || total(raw.spans.totalCalories, start, end), totalDistance: Math.max(w.totalDistance ?? 0, total(raw.spans.distance, start, end)) } } }).filter(x => x.end > x.start)
    .sort((a, b) => score(b.w) - score(a.w) || a.start - b.start)
  const kept: typeof all = []
  for (const x of all) if (!kept.some(k => overlap(k, x) >= .5)) kept.push(x)
  for (const { start, end, w } of kept) out.push({ id: `ura-trening-${new Date(start).toISOString()}`, kind: 'watch', date: dayKey(new Date(start)), data: clean({
    type: w.workoutType, start, end, min: r((end - start) / 60000), km: w.totalDistance ? r(w.totalDistance / 1000, 2) : undefined, kcal: w.totalEnergyBurned ? r(w.totalEnergyBurned) : undefined, hrAvg: r(w.hrAvg), hrMax: r(w.hrMax), source: w.sourceName }) })

  // Spanec šteje za dan, ko se zbudiš. Če ga meri več naprav, velja tista z najdaljšim zapisom.
  const nights = new Map<string, Map<string, RawSleep[]>>()
  for (const s of raw.sleep) {
    const d = dayKey(new Date(s.endDate)); if (d < from) continue
    const m = nights.get(d) ?? new Map<string, RawSleep[]>(); nights.set(d, m)
    const k = s.sourceId ?? ''; m.set(k, [...(m.get(k) ?? []), s])
  }
  for (const [d, m] of nights) {
    const sum = (l: RawSleep[]) => {
      const t: Record<string, number> = {}; let total = 0
      for (const s of l) if (s.stages?.length) for (const x of s.stages) { t[x.stage] = (t[x.stage] ?? 0) + x.durationMinutes; if (x.stage !== 'awake') total += x.durationMinutes } else total += s.value
      return { total, t }
    }
    const best = [...m.values()].map(sum).sort((a, b) => b.total - a.total)[0]
    if (best.total > 0) out.push({ id: `ura-spanec-${d}`, kind: 'sleep', date: d, data: clean({ hours: r(best.total / 60, 2), deep: best.t.deep, light: best.t.light, rem: best.t.rem, awake: best.t.awake, watch: true }) })
  }

  const days = new Map<string, any>(), day = (d: string) => days.get(d) ?? days.set(d, {}).get(d)
  // Sredina 24-urnega okna: pravi datum tudi ob premiku ure.
  const each = (l: RawDay[] | undefined, f: (o: any, x: RawDay) => void) => l?.forEach(x => { const d = dayKey(new Date(ms(x.startDate) + 12 * 3600000)); if (d >= from) f(day(d), x) })
  each(raw.days.steps, (o, x) => { o.steps = r(x.values.sum) })
  each(raw.days.distance, (o, x) => { o.km = r((x.values.sum ?? 0) / 1000, 2) })
  each(raw.days.calories, (o, x) => { o.kcal = r(x.values.sum) })
  const dates = new Set((['steps', 'distance', 'calories'] as const).flatMap(k => (raw.spans[k] ?? []).flatMap(x => [dayKey(new Date(x.startDate)), dayKey(new Date(ms(x.endDate) - 1))])).filter(d => d >= from))
  for (const d of dates) {
    const a = parseDay(d); a.setHours(0, 0, 0, 0); const b = new Date(a); b.setDate(b.getDate() + 1)
    const o = day(d), t = (k: 'steps' | 'distance' | 'calories') => total(raw.spans[k], +a, +b)
    o.steps = Math.max(o.steps ?? 0, r(t('steps'))!) || undefined; o.km = Math.max(o.km ?? 0, r(t('distance') / 1000, 2)!) || undefined; o.kcal = Math.max(o.kcal ?? 0, r(t('calories'))!) || undefined
  }
  each(raw.days.heartRate, (o, x) => { o.hrAvg = r(x.values.average); o.hrMin = r(x.values.min); o.hrMax = r(x.values.max) })
  each(raw.days.restingHeartRate, (o, x) => { o.rhr = r(x.values.average) })
  const group = (l: RawPoint[] | undefined) => { const m = new Map<string, RawPoint[]>(); l?.forEach(x => { const d = dayKey(new Date(x.startDate)); if (d >= from) m.set(d, [...(m.get(d) ?? []), x]) }); return m }
  const avg = (k: keyof Raw['points'], to: string, dec: number) => { for (const [d, l] of group(raw.points[k])) day(d)[to] = r(l.reduce((a, x) => a + x.value, 0) / l.length, dec) }
  avg('heartRateVariability', 'hrv', 0); avg('oxygenSaturation', 'spo2', 1); avg('respiratoryRate', 'breath', 1); avg('vo2Max', 'vo2', 1)
  for (const [d, o] of days) { const x = clean(o); if (Object.values(x).some(Boolean)) out.push({ id: `ura-dan-${d}`, kind: 'day', date: d, data: x }) }

  const last = (l?: RawPoint[]) => l && [...l].sort((a, b) => ms(a.startDate) - ms(b.startDate)).pop()!.value
  const kg = group(raw.points.weight), fat = group(raw.points.bodyFat)
  for (const d of new Set([...kg.keys(), ...fat.keys()])) out.push({ id: `ura-telo-${d}`, kind: 'body', date: d, data: clean({ weight: r(last(kg.get(d)), 1), fat: r(last(fat.get(d)), 1), watch: true }) })
  return out
}
const score = (w: RawWorkout) => (w.totalEnergyBurned ? 1 : 0) + (w.hrAvg ? 1 : 0) + (w.totalDistance ? 1 : 0)

/** Neodvisno od vrstnega reda ključev; baza ga namreč spremeni. */
const canon = (o: any) => JSON.stringify(Object.entries(o).sort(([a], [b]) => a < b ? -1 : 1))
/** Samo novi in spremenjeni zapisi. Kar je uporabnik izbrisal, ostane izbrisano. */
export function changed(have: Rec[], drafts: Draft[], now = new Date().toISOString()): Rec[] {
  const m = new Map(have.map(x => [x.id, x])), watch = have.filter(x => x.kind === 'watch')
  // Isti trening je lahko že uvožen iz datoteke ali druge aplikacije z malo drugačnim začetkom.
  return drafts.filter(d => { const h = m.get(d.id); return h ? (!h.deleted && canon(h.data) !== canon(d.data)) : !(d.kind === 'watch' && watch.some(x => overlap(x.data, d.data) >= .5)) }).map(d => ({ ...d, updated_at: now, deleted: false }))
}

/** Trening z ure pripiše treningu iz aplikacije, če se časa prekrivata. Izračuna se sproti, zato vrstni red prenosa ni pomemben. */
export function pair(recs: Rec[]) {
  const bySession = new Map<string, WatchData>(), used = new Set<string>()
  const watch = recs.filter(x => x.kind === 'watch')
  const c = recs.filter(x => x.kind === 'session').flatMap(s => watch.map(w => ({ s: s.id, w, o: overlap(s.data, w.data) }))).filter(x => x.o >= .5).sort((a, b) => b.o - a.o)
  for (const { s, w } of c) if (!bySession.has(s) && !used.has(w.id)) { bySession.set(s, w.data); used.add(w.id) }
  return { bySession, used }
}

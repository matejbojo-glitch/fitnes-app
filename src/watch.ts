import { Capacitor } from '@capacitor/core'
import { App as Native } from '@capacitor/app'
import { Health, type HealthDataType } from '@capgo/capacitor-health'
import { dayKey, parseDay } from './logic'
import { currentUser, putAll, state } from './store'
import { build, changed, total, type Raw, type RawWorkout } from './watch-data'

export const WEB = 'https://matejbojo-glitch.github.io/fitnes-app/'
export const APK = 'https://github.com/matejbojo-glitch/fitnes-app/releases/latest/download/moj-trening.apk'
export const native = Capacitor.getPlatform() === 'android'
const READ: HealthDataType[] = ['workouts', 'steps', 'distance', 'calories', 'totalCalories', 'heartRate', 'restingHeartRate', 'sleep', 'weight', 'bodyFat', 'heartRateVariability', 'oxygenSaturation', 'vo2Max', 'respiratoryRate']
type Saved = { on: boolean; last?: number; first?: boolean; denied?: number }
const key = () => 'trening-ura:' + currentUser()
export const watchState = (): Saved => { try { return JSON.parse(localStorage.getItem(key()) ?? '{"on":false}') } catch { return { on: false } } }
const save = (s: Saved) => { localStorage.setItem(key(), JSON.stringify(s)); window.dispatchEvent(new Event('ura')) }

export async function connect() {
  const a = await Health.isAvailable()
  if (!a.available) throw Error('Health Connect na tem telefonu ni na voljo. Posodobi ga v Trgovini Play in poskusi znova.')
  const p = await Health.requestAuthorization({ read: READ, requestHistoryAccess: true })
  if (!p.readAuthorized.length) throw Error('Dostop ni bil dovoljen. Odpri nastavitve Health Connecta in ga dovoli aplikaciji Moj trening.')
  save({ on: true, first: true, denied: p.readDenied.length })
  return pull(true)
}
export const disconnect = () => save({ on: false })
export const openSettings = () => Health.openHealthConnectSettings()

let running: Promise<number> | undefined
/** Prenese zadnjih 7 dni, ob prvi povezavi 90 dni. Vrne število novih ali spremenjenih zapisov. */
export function pull(force = false): Promise<number> {
  const s = watchState()
  if (!native || !s.on || (!force && Date.now() - (s.last ?? 0) < 120000)) return Promise.resolve(0)
  return running ??= read(s).finally(() => { running = undefined })
}
async function read(s: Saved) {
  const uid = currentUser(), p = await Health.checkAuthorization({ read: READ, requestHistoryAccess: true }), ok = new Set(p.readAuthorized)
  if (!ok.size) throw Error('Dostop do Health Connecta je izklopljen. Poveži znova.')
  const d0 = parseDay(dayKey()); d0.setDate(d0.getDate() - (s.first ? p.historyAccessAuthorized ? 90 : 28 : 7)); d0.setHours(0, 0, 0, 0)
  const before = new Date(d0); before.setDate(before.getDate() - 1)
  const endDate = new Date().toISOString(), startDate = d0.toISOString()
  // Manjkajoče dovoljenje ene vrste podatkov ne ustavi drugih; prava napaka pri branju pa ustavi prenos.
  const agg = async (dataType: HealthDataType, aggregation: any) => ok.has(dataType) ? (await Health.queryAggregated({ dataType, startDate, endDate, bucket: 'day', aggregation })).samples : []
  const smp = async (dataType: HealthDataType, from = startDate) => ok.has(dataType) ? (await Health.readSamples({ dataType, startDate: from, endDate, limit: 0, ascending: true })).samples : []
  // Po sedmih dneh naenkrat, da tudi prvi prenos ne preseže omejitev.
  const all = async (dataType: HealthDataType) => {
    const out: Awaited<ReturnType<typeof smp>> = []
    if (ok.has(dataType)) for (let a = +d0; a < Date.parse(endDate); a += 7 * 864e5) out.push(...(await Health.readSamples({ dataType, startDate: new Date(a).toISOString(), endDate: new Date(Math.min(a + 7 * 864e5, Date.parse(endDate))).toISOString(), limit: 0, ascending: true })).samples)
    return [...new Map(out.map((x, i) => [x.platformId ?? i, x])).values()]
  }
  const raw: Raw = { workouts: [], sleep: await smp('sleep', before.toISOString()), days: {
    steps: await agg('steps', 'sum'), distance: await agg('distance', 'sum'), calories: await agg('calories', 'sum'), heartRate: await agg('heartRate', ['average', 'min', 'max']), restingHeartRate: await agg('restingHeartRate', 'average') },
    points: { weight: await all('weight'), bodyFat: await all('bodyFat'), heartRateVariability: await all('heartRateVariability'), oxygenSaturation: await all('oxygenSaturation'), vo2Max: await all('vo2Max'), respiratoryRate: await all('respiratoryRate') },
    spans: { steps: await all('steps'), distance: await all('distance'), calories: await all('calories'), totalCalories: await all('totalCalories') } }
  if (ok.has('workouts')) for (const w of (await Health.queryWorkouts({ startDate, endDate, limit: 1000 })).workouts) {
    const h = ok.has('heartRate') && w.endDate > w.startDate ? (await Health.queryAggregated({ dataType: 'heartRate', startDate: w.startDate, endDate: w.endDate, bucket: 'day', aggregation: ['average', 'max'] })).samples[0]?.values : undefined
    raw.workouts.push({ ...w, hrAvg: h?.average, hrMax: h?.max })
  }
  if (uid !== currentUser()) return 0
  const recs = changed(state().recs, build(raw, dayKey(d0)))
  if (recs.length) putAll(recs)
  save({ on: true, last: Date.now(), denied: p.readDenied.length })
  return recs.length
}

/** Starejši treningi, če jih je ura ali Samsung Health zapisal v Health Connect. Podrobnosti se nehajo brati, ko Health Connect omeji število branj. */
export async function history(): Promise<number> {
  const uid = currentUser(), p = await Health.requestAuthorization({ read: READ, requestHistoryAccess: true })
  if (!p.readAuthorized.includes('workouts')) throw Error('Dostop do treningov ni dovoljen.')
  if (!p.historyAccessAuthorized) throw Error('Dovoli tudi dostop do preteklih podatkov, nato poskusi znova.')
  const end = new Date(), list = (await Health.queryWorkouts({ startDate: '2010-01-01T00:00:00.000Z', endDate: end.toISOString(), limit: 0, ascending: false })).workouts
  const raw: Raw = { workouts: [], sleep: [], days: {}, points: {}, spans: { calories: [], totalCalories: [], distance: [] } }
  let more = true
  for (const w of list) {
    const x: RawWorkout = { ...w }, q = { startDate: w.startDate, endDate: w.endDate }
    if (more && w.endDate > w.startDate) try {
      const h = (await Health.queryAggregated({ dataType: 'heartRate', ...q, bucket: 'day', aggregation: ['average', 'max'] })).samples[0]?.values
      x.hrAvg = h?.average; x.hrMax = h?.max
      const kcal = (await Health.readSamples({ dataType: 'calories', ...q, limit: 0 })).samples
      raw.spans.calories!.push(...kcal)
      if (!total(kcal, Date.parse(w.startDate), Date.parse(w.endDate))) raw.spans.totalCalories!.push(...(await Health.readSamples({ dataType: 'totalCalories', ...q, limit: 0 })).samples)
    } catch { more = false }
    raw.workouts.push(x)
  }
  if (uid !== currentUser()) return 0
  // Zapisi, ki že obstajajo, ostanejo, kot so.
  const have = new Set(state().recs.map(r => r.id)), recs = changed(state().recs, build(raw, '2010-01-01').filter(d => d.kind === 'watch' && !have.has(d.id)))
  if (recs.length) putAll(recs)
  return recs.length
}

/** Zadnja objavljena različica aplikacije, če je novejša od nameščene. */
export async function newer(): Promise<boolean> {
  if (!native) return false
  const [{ build: b }, res] = await Promise.all([Native.getInfo(), fetch('https://api.github.com/repos/matejbojo-glitch/fitnes-app/releases/latest')])
  return res.ok && Number(String((await res.json()).tag_name).replace(/^v/, '')) > Number(b)
}
if (native) {
  void Native.addListener('resume', () => void pull().catch(() => {}))
  // Gumb Nazaj: najprej zapre okno, nato zaslon, na koncu aplikacijo.
  void Native.addListener('backButton', () => {
    const d = [...document.querySelectorAll('dialog[open]')].pop()
    if (d) return void d.dispatchEvent(new Event('cancel', { cancelable: true }))
    const b = document.querySelector<HTMLButtonElement>('.top > .icon:first-child')
    b ? b.click() : void Native.minimizeApp()
  })
}

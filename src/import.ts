import type { Rec } from './types'
import { dayKey } from './logic'
import { overlap, type Draft, type WatchData } from './watch-data'

/** Datoteke z zgodovino: celoten izvoz Garmin (ZIP ali posamezni JSON) in izvoz Samsung Health (CSV ali ZIP). */
const WANT = /(?:summarizedActivities|sleepData)\.json$|UDSFile[^/]*\.json$|com\.samsung\.s?health\.exercise\.\d+\.csv$/i
const num = (x: any) => { const n = typeof x === 'number' ? x : parseFloat(x); return Number.isFinite(n) && n > 0 ? n : undefined }
const r = (n: number | undefined, d = 0) => n == null ? undefined : Math.round(n * 10 ** d) / 10 ** d
const clean = (o: any) => Object.fromEntries(Object.entries(o).filter(([, v]) => v != null))

const GARMIN: [RegExp, string][] = [[/treadmill/, 'runningTreadmill'], [/run/, 'running'], [/indoor_cycling|virtual_ride|spin/, 'bikingStationary'], [/cycl|bik|gravel|bmx/, 'cycling'], [/open_water/, 'swimmingOpenWater'], [/lap_swim/, 'swimmingPool'], [/swim/, 'swimming'], [/hik|mountaineering|rucking/, 'hiking'], [/walk/, 'walking'],
  [/strength/, 'strengthTraining'], [/hiit/, 'highIntensityIntervalTraining'], [/cardio/, 'cardio'], [/elliptical/, 'elliptical'], [/stair|floor_climb/, 'stairClimbing'], [/indoor_rowing/, 'rowingMachine'], [/rowing/, 'rowing'], [/paddl|kayak/, 'paddling'], [/yoga/, 'yoga'], [/pilates/, 'pilates'], [/breath|meditation/, 'guidedBreathing'],
  [/cross_country_ski|skate_ski|backcountry_ski/, 'crossCountrySkiing'], [/ski/, 'skiing'], [/snowboard/, 'snowboarding'], [/snow_shoe|snowshoe/, 'snowshoeing'], [/ice_hockey/, 'iceHockey'], [/hockey/, 'hockey'], [/skat/, 'skating'], [/climb|boulder/, 'climbing'], [/soccer|football/, 'soccer'], [/basketball/, 'basketball'], [/volleyball/, 'volleyball'], [/table_tennis/, 'tableTennis'], [/tennis|padel/, 'tennis'], [/badminton/, 'badminton'], [/squash/, 'squash'], [/golf/, 'golf'], [/box/, 'boxing'], [/martial/, 'martialArts'], [/danc/, 'dancing'], [/jump_rope/, 'jumpRope']]
const garminType = (t: string) => GARMIN.find(([re]) => re.test(t))?.[1] ?? 'other'
const SAMSUNG: Record<number, string> = { 1001: 'walking', 1002: 'running', 3001: 'golf', 4001: 'hockey', 4003: 'basketball', 4004: 'soccer', 4005: 'handball', 5001: 'volleyball', 5002: 'volleyball', 6001: 'squash', 6002: 'tennis', 6003: 'badminton', 6004: 'tableTennis', 7002: 'boxing', 7003: 'martialArts', 8001: 'dancing', 8002: 'dancing', 8003: 'dancing', 9001: 'pilates', 9002: 'yoga',
  10001: 'stretching', 10002: 'jumpRope', 10007: 'crossTraining', 11001: 'skating', 11007: 'cycling', 11009: 'skating', 12001: 'cardio', 13001: 'hiking', 13002: 'climbing', 13003: 'hiking', 13004: 'cycling', 14001: 'swimming', 14003: 'paddling', 14007: 'paddling', 14010: 'rowingMachine', 15001: 'stairClimbingMachine', 15002: 'strengthTraining', 15003: 'bikingStationary', 15004: 'rowingMachine', 15005: 'runningTreadmill', 15006: 'elliptical',
  16001: 'crossCountrySkiing', 16002: 'skiing', 16003: 'skating', 16004: 'skating', 16006: 'iceHockey', 16007: 'snowboarding', 16008: 'skiing', 16009: 'snowshoeing' }
const samsungType = (n: number) => SAMSUNG[n] ?? (n >= 10003 && n <= 10027 ? 'strengthTraining' : 'other')

const workout = (d: WatchData): Draft => ({ id: `ura-trening-${new Date(d.start).toISOString()}`, kind: 'watch', date: dayKey(new Date(d.start)), data: clean(d) })

/** Garmin: razdalja je v cm, trajanje v ms, kalorije so kcal × 4,19. */
function activities(x: any): Draft[] {
  const l = (Array.isArray(x) ? x : [x]).flatMap((y: any) => y?.summarizedActivitiesExport ?? (y?.startTimeGmt ? [y] : []))
  return l.flatMap((a: any) => {
    const start = num(a.startTimeGmt), dur = num(a.duration) ?? num(a.elapsedDuration)
    if (!start || !dur) return []
    return [workout({ type: garminType(String(a.activityType?.typeKey ?? a.activityType ?? '').toLowerCase()), start, end: start + Math.max(dur, num(a.elapsedDuration) ?? 0), min: r(dur / 60000)!,
      km: r(num(a.distance) && a.distance / 100000, 2) || undefined, kcal: r(num(a.calories) && a.calories / 4.19), hrAvg: r(num(a.avgHr)), hrMax: r(num(a.maxHr)), source: 'Garmin' })]
  })
}
const date = (x: any) => { const d = String(x?.date ?? x ?? '').slice(0, 10); return /^\d{4}-\d\d-\d\d$/.test(d) ? d : '' }
const sleep = (x: any): Draft[] => (Array.isArray(x) ? x : []).flatMap((s: any) => {
  const d = date(s.calendarDate), m = (k: string) => r((num(s[k]) ?? 0) / 60) || undefined
  const total = (num(s.deepSleepSeconds) ?? 0) + (num(s.lightSleepSeconds) ?? 0) + (num(s.remSleepSeconds) ?? 0)
  return d && total ? [{ id: `ura-spanec-${d}`, kind: 'sleep' as const, date: d, data: clean({ hours: r(total / 3600, 2), deep: m('deepSleepSeconds'), light: m('lightSleepSeconds'), rem: m('remSleepSeconds'), awake: m('awakeSleepSeconds'), watch: true }) }] : []
})
const days = (x: any): Draft[] => (Array.isArray(x) ? x : []).flatMap((s: any) => {
  const d = date(s.calendarDate), o = clean({ steps: r(num(s.totalSteps)), km: r(num(s.totalDistanceMeters) && s.totalDistanceMeters / 1000, 2) || undefined, kcal: r(num(s.activeKilocalories)), hrMin: r(num(s.minHeartRate)), hrMax: r(num(s.maxHeartRate)), rhr: r(num(s.restingHeartRate)) })
  return d && Object.keys(o).length ? [{ id: `ura-dan-${d}`, kind: 'day' as const, date: d, data: o }] : []
})

export function csv(t: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], f = '', q = false
  for (let i = 0; i < t.length; i++) {
    const c = t[i]
    if (q) { if (c === '"') { if (t[i + 1] === '"') { f += '"'; i++ } else q = false } else f += c }
    else if (c === '"') q = true
    else if (c === ',') { row.push(f); f = '' }
    else if (c === '\n') { row.push(f.replace(/\r$/, '')); rows.push(row); row = []; f = '' }
    else f += c
  }
  if (f || row.length) { row.push(f); rows.push(row) }
  return rows
}
/** Samsung zapisuje čas v UTC brez oznake pasu, trajanje v ms in razdaljo v m. */
const utc = (s: string | undefined) => !s ? NaN : /^\d{11,}$/.test(s) ? +s : Date.parse(/[zZ]$|[+-]\d\d:?\d\d$/.test(s) ? s : s.trim().replace(' ', 'T') + 'Z')
function samsung(t: string): Draft[] {
  const rows = csv(t.replace(/^\uFEFF/, '')), h = rows.findIndex(x => x.some(c => /(^|\.)start_time$/.test(c)) && x.some(c => /(^|\.)exercise_type$/.test(c)))
  if (h < 0) return []
  const at = new Map<string, number>()
  rows[h].forEach((c, i) => { const k = c.replace(/^com\.samsung\.s?health\.exercise\./, ''); if (!at.has(k) || c !== k) at.set(k, i) })
  return rows.slice(h + 1).flatMap(x => {
    const v = (k: string) => at.has(k) ? x[at.get(k)!] : undefined
    const start = utc(v('start_time')), dur = num(v('duration')), stop = utc(v('end_time')), end = stop > start ? stop : start + (dur ?? 0)
    if (!(end > start)) return []
    return [workout({ type: samsungType(Number(v('exercise_type'))), start, end, min: r((dur ?? end - start) / 60000)!, km: r((num(v('distance')) ?? 0) / 1000, 2) || undefined,
      kcal: r(num(v('total_calorie')) ?? num(v('calorie'))), hrAvg: r(num(v('mean_heart_rate'))), hrMax: r(num(v('max_heart_rate'))), source: 'Samsung Health' })]
  })
}

/** Iz velikega ZIP prebere samo potrebne datoteke, zato ga ni treba naložiti v pomnilnik. */
export async function unzip(f: Blob, want: RegExp): Promise<{ name: string; text: string }[]> {
  const view = async (a: number, b: number) => new DataView(await f.slice(a, b).arrayBuffer())
  const from = Math.max(0, f.size - 65557), t = await view(from, f.size)
  let e = t.byteLength - 22
  while (e >= 0 && t.getUint32(e, true) !== 0x06054b50) e--
  if (e < 0) throw Error('Datoteka ZIP je poškodovana ali nepopolna. Prenesi jo znova.')
  const size = t.getUint32(e + 12, true), pos = t.getUint32(e + 16, true)
  if (pos === 0xffffffff || size === 0xffffffff) throw Error('Datoteka ZIP je prevelika. Razpakiraj jo in izberi posamezne datoteke.')
  const c = await view(pos, pos + size), out: { name: string; text: string }[] = []
  for (let i = 0; i + 46 <= c.byteLength && c.getUint32(i, true) === 0x02014b50;) {
    const how = c.getUint16(i + 10, true), len = c.getUint32(i + 20, true), n = c.getUint16(i + 28, true), at = c.getUint32(i + 42, true)
    const name = new TextDecoder().decode(new Uint8Array(c.buffer, c.byteOffset + i + 46, n))
    i += 46 + n + c.getUint16(i + 30, true) + c.getUint16(i + 32, true)
    if (!want.test(name)) continue
    const l = await view(at, at + 30), a = at + 30 + l.getUint16(26, true) + l.getUint16(28, true), body = f.slice(a, a + len)
    out.push({ name, text: await (how === 0 ? body.text() : new Response(body.stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()) })
  }
  return out
}

export async function readFiles(files: { name: string; blob: Blob }[]): Promise<Draft[]> {
  const m = new Map<string, Draft>()
  for (const { name, blob } of files) {
    const zip = new Uint8Array(await blob.slice(0, 2).arrayBuffer()), parts = zip[0] === 0x50 && zip[1] === 0x4b ? await unzip(blob, WANT) : [{ name, text: await blob.text() }]
    for (const { name: n, text } of parts) {
      let l: Draft[] = []
      if (/^[\uFEFF\s]*[[{]/.test(text)) {
        let x: any
        try { x = JSON.parse(text.replace(/^\uFEFF/, '')) } catch { throw Error(`Datoteke ${n.split('/').pop()} ni mogoče prebrati.`) }
        l = [...activities(x), ...(/sleepData/i.test(n) ? sleep(x) : /UDSFile/i.test(n) ? days(x) : [])]
      } else l = samsung(text)
      l.forEach(d => m.set(d.id, d))
    }
  }
  return [...m.values()]
}

/** Doda le tisto, česar še ni. Obstoječemu treningu z ure dopolni manjkajoče podatke; izbrisanega ne obnovi. */
export function merge(have: Rec[], drafts: Draft[], now = new Date().toISOString()): Rec[] {
  const ids = new Set(have.map(x => x.id)), out = new Map<string, Rec>()
  const watch = have.filter(x => x.kind === 'watch'), sleepDays = new Set(have.filter(x => x.kind === 'sleep' && !x.deleted).map(x => x.date))
  for (const d of drafts) {
    if (d.kind !== 'watch') { if (!ids.has(d.id) && !(d.kind === 'sleep' && sleepDays.has(d.date))) out.set(d.id, { ...d, updated_at: now, deleted: false }); continue }
    const i = watch.findIndex(x => overlap(x.data, d.data) >= .5)
    if (i < 0) { const n = { ...d, updated_at: now, deleted: false }; watch.push(n); out.set(n.id, n); continue }
    const o = watch[i], add = Object.fromEntries((['km', 'kcal', 'hrAvg', 'hrMax'] as const).filter(k => o.data[k] == null && d.data[k] != null).map(k => [k, d.data[k]]))
    if (!o.deleted && Object.keys(add).length) { watch[i] = { ...o, data: { ...o.data, ...add }, updated_at: now }; out.set(o.id, watch[i]) }
  }
  return [...out.values()]
}

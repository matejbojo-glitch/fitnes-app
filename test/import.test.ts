import assert from 'node:assert/strict'
import { deflateRawSync } from 'node:zlib'
import { csv, merge, readFiles } from '../src/import'
import { build, changed, pair } from '../src/watch-data'
import type { Rec } from '../src/types'

const T = Date.UTC(2024, 4, 3, 16, 0, 0), D = '2024-05-03'
// Vrednosti iz potrjene primerjave izvoza Garmin z izvirno datoteko FIT: 9310,11 m, 582 kcal, 2798 s.
const act = JSON.stringify([{ summarizedActivitiesExport: [
  { activityId: 1, name: 'Tek', activityType: 'running', startTimeGmt: T, duration: 2789059, elapsedDuration: 2798218, distance: 931011, calories: 2438.59, avgHr: 151, maxHr: 172 },
  { activityId: 2, activityType: 'strength_training', startTimeGmt: T + 864e5, duration: 3600000, distance: 0, calories: 1676, avgHr: 0 },
  { activityId: 3, activityType: 'running' }] }])
const slp = JSON.stringify([{ calendarDate: D, sleepStartTimestampGMT: '2024-05-02T21:00:00.0', deepSleepSeconds: 7200, lightSleepSeconds: 14400, remSleepSeconds: 3600, awakeSleepSeconds: 600 }, { calendarDate: '2024-05-04' }])
const uds = JSON.stringify([{ calendarDate: D, totalSteps: 8432, totalDistanceMeters: 6500, activeKilocalories: 512, restingHeartRate: 52, minHeartRate: 47, maxHeartRate: 172 }])
function zip(files: [string, string, boolean][]) {
  const a: Buffer[] = [], c: Buffer[] = []; let at = 0
  for (const [n, t, pack] of files) {
    const nb = Buffer.from(n), raw = Buffer.from(t), b = pack ? deflateRawSync(raw) : raw, l = Buffer.alloc(30), h = Buffer.alloc(46)
    l.writeUInt32LE(0x04034b50, 0); l.writeUInt16LE(pack ? 8 : 0, 8); l.writeUInt16LE(nb.length, 26); l.writeUInt16LE(4, 28)
    h.writeUInt32LE(0x02014b50, 0); h.writeUInt16LE(pack ? 8 : 0, 10); h.writeUInt32LE(b.length, 20); h.writeUInt32LE(raw.length, 24); h.writeUInt16LE(nb.length, 28); h.writeUInt32LE(at, 42)
    a.push(l, nb, Buffer.alloc(4), b); c.push(h, nb); at += 34 + nb.length + b.length
  }
  const cd = Buffer.concat(c), e = Buffer.alloc(22); e.writeUInt32LE(0x06054b50, 0); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(at, 16)
  return new Blob([Buffer.concat([...a, cd, e])])
}
const F = 'DI_CONNECT/DI-Connect-Fitness/x_0_summarizedActivities.json'
let d = await readFiles([{ name: 'izvoz.zip', blob: zip([['DI_CONNECT/slika.fit', 'xx', false], [F, act, true], ['DI_CONNECT/DI-Connect-Wellness/2024-01-01_2024-06-01_1_sleepData.json', slp, false], ['DI_CONNECT/DI-Connect-Aggregator/UDSFile_2024-01-01.json', uds, true]]) }])
assert.deepEqual(d.map(x => x.kind), ['watch', 'watch', 'sleep', 'day'])
assert.deepEqual(d[0].data, { type: 'running', start: T, end: T + 2798218, min: 46, km: 9.31, kcal: 582, hrAvg: 151, hrMax: 172, source: 'Garmin' })
assert.deepEqual([d[1].data.type, d[1].data.km, d[1].data.hrAvg, d[1].data.kcal], ['strengthTraining', undefined, undefined, 400])
assert.deepEqual([d[2].data.hours, d[2].data.deep, d[3].data.steps, d[3].data.km], [7, 120, 8432, 6.5])
// Samsung: vrstica z opisom, predpone stolpcev, odvečna vejica, čas v UTC, navedki z vejico.
const p = 'com.samsung.health.exercise.'
const s = `com.samsung.shealth.exercise,6312004,12\r\ntotal_calorie,title,${p}start_time,${p}end_time,${p}time_offset,${p}duration,${p}exercise_type,${p}distance,${p}calorie,${p}mean_heart_rate,${p}max_heart_rate\r\n` +
  `410.6,"Noge, ""težko""",2024-05-03 16:05:00.000,2024-05-03 17:00:00.000,UTC+0200,3000000,15002,,380,118.4,150.0,\r\n230,,2024-05-10 05:00:00.000,,UTC+0200,1800000,1001,2500.5,,,,\r\n,,,,,,,,,,,\r\n`
const sm = await readFiles([{ name: 'com.samsung.shealth.exercise.20260813124705.csv', blob: new Blob(['\uFEFF' + s]) }])
assert.equal(sm.length, 2)
assert.deepEqual(sm[0].data, { type: 'strengthTraining', start: Date.UTC(2024, 4, 3, 16, 5), end: Date.UTC(2024, 4, 3, 17), min: 50, kcal: 411, hrAvg: 118, hrMax: 150, source: 'Samsung Health' })
assert.deepEqual([sm[1].data.type, sm[1].data.km, sm[1].data.min, sm[1].data.kcal], ['walking', 2.5, 30, 230])
assert.deepEqual(csv('a,"b\n""c"""\r\n1,'), [['a', 'b\n"c"'], ['1', '']])
// Uvoz: prvič vse, drugič nič.
const one = merge([], d); assert.equal(one.length, 4); assert.equal(merge(one, d).length, 0)
// Isti trening iz obeh aplikacij se ne podvoji.
assert.deepEqual(merge(one, sm).map(x => x.data.type), ['walking'])
// Manjkajoči podatki se dopolnijo, obstoječi ostanejo; izbrisano ostane izbrisano.
const bare: Rec = { ...one[0], id: 'hc', data: { type: 'running', start: T + 5000, end: T + 2790000, min: 46, km: 9.4 } }
const f = merge([bare], [d[0]]); assert.equal(f.length, 1); assert.deepEqual([f[0].id, f[0].data.km, f[0].data.kcal, f[0].data.hrAvg], ['hc', 9.4, 582, 151])
assert.equal(merge([{ ...bare, deleted: true }], [d[0]]).length, 0)
// Ročno vpisan spanec ostane edini za tisti dan; obstoječi dnevni zapis se ne prepiše.
assert.equal(merge([{ id: 'r', kind: 'sleep', date: D, data: { hours: 8 }, updated_at: '', deleted: false }], [d[2]]).length, 0)
assert.equal(merge([{ ...one[3], data: { steps: 9 } }], [d[3]]).length, 0)
// Poznejši samodejni prenos istega treninga z drugačnim začetkom ne naredi dvojnika.
const hc = build({ workouts: [{ workoutType: 'running', startDate: new Date(T + 30000).toISOString(), endDate: new Date(T + 2790000).toISOString() }], sleep: [], days: {}, points: {}, spans: {} }, '2024-01-01')
assert.equal(changed(one, hc).length, 0)
// Uvožen trening se pripiše treningu iz aplikacije.
assert.equal(pair([...one, { id: 's', kind: 'session', date: D, updated_at: '', deleted: false, data: { start: T + 60000, end: T + 2700000 } }]).bySession.get('s')?.kcal, 582)
await assert.rejects(readFiles([{ name: 'x.zip', blob: new Blob(['PK pokvarjeno']) }]), /poškodovana/)
await assert.rejects(readFiles([{ name: 'x_summarizedActivities.json', blob: new Blob(['[{"a":']) }]), /ni mogoče prebrati/)
assert.equal((await readFiles([{ name: 'nekaj.csv', blob: new Blob(['a,b\n1,2']) }])).length, 0)
// Deset let podatkov: velikost in hitrost.
const big = JSON.stringify([{ summarizedActivitiesExport: Array.from({ length: 4000 }, (_, i) => ({ activityType: 'running', startTimeGmt: T - i * 8e7, duration: 36e5, distance: 1e6, calories: 2000, avgHr: 140, maxHr: 170 })) }])
const t0 = performance.now(), many = merge([], await readFiles([{ name: 'a.json', blob: new Blob([big]) }])); assert.equal(many.length, 4000)
console.log(`Vsi preizkusi uvoza so uspeli. 4000 treningov: ${Math.round(performance.now() - t0)} ms, ${Math.round(JSON.stringify(many).length / 1024)} KB`)

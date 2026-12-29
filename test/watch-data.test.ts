import assert from 'node:assert/strict'
import { build, changed, pair, total, type Raw } from '../src/watch-data'
import { dayKey } from '../src/logic'
import type { Rec } from '../src/types'

const at = (d: string, t: string) => new Date(`${d}T${t}:00`).toISOString()
const raw = (p: Partial<Raw>): Raw => ({ workouts: [], sleep: [], days: {}, points: {}, spans: {}, ...p })
const D = '2026-12-28', w = { workoutType: 'strengthTraining', startDate: at(D, '17:00'), endDate: at(D, '18:00') }

// Isti trening iz dveh aplikacij: ostane popolnejši zapis.
let l = build(raw({ workouts: [{ ...w, startDate: at(D, '17:01') }, { ...w, hrAvg: 119.6 }], spans: { calories: [{ value: 410.4, startDate: w.startDate, endDate: w.endDate }] } }), D)
assert.deepEqual(l.map(x => x.kind), ['watch', 'day']); assert.deepEqual([l[0].data.kcal, l[0].data.hrAvg, l[0].data.min, l[0].date], [410, 120, 60, D])
// Zaporedna treninga ostaneta oba, napačen časovni razpon se izpusti.
assert.equal(build(raw({ workouts: [w, { ...w, startDate: w.endDate, endDate: at(D, '18:30') }, { ...w, endDate: w.startDate }] }), D).length, 2)
// Spanec čez polnoč šteje za dan bujenja, budnost se odšteje, dve napravi se ne seštejeta.
const st = (stage: string, durationMinutes: number) => ({ stage, durationMinutes })
l = build(raw({ sleep: [{ value: 420, startDate: at('2026-12-27', '23:00'), endDate: at(D, '06:00'), sourceId: 'garmin', stages: [st('light', 180), st('deep', 120), st('awake', 30), st('rem', 90)] }, { value: 300, startDate: at(D, '00:00'), endDate: at(D, '05:00'), sourceId: 'drugo' }] }), D)
assert.equal(l.length, 1); assert.deepEqual([l[0].date, l[0].data.hours, l[0].data.deep], [D, 6.5, 120])
// Nepopolni prvi dan se ne zapiše.
assert.equal(build(raw({ sleep: [{ value: 60, startDate: at('2026-12-27', '14:00'), endDate: at('2026-12-27', '15:00') }] }), D).length, 0)
// Popoldanski počitek istega vira se prišteje.
l = build(raw({ sleep: [{ value: 400, startDate: at(D, '00:00'), endDate: at(D, '06:40') }, { value: 20, startDate: at(D, '14:00'), endDate: at(D, '14:20') }] }), D)
assert.equal(l[0].data.hours, 7)
// Dnevni podatki so v enem zapisu, tudi ob premiku ure (okno se začne ob 23:00 prejšnji dan).
l = build(raw({ days: { steps: [{ startDate: at('2026-10-27', '23:00'), value: 8432, values: { sum: 8432 } }], restingHeartRate: [{ startDate: at('2026-10-28', '00:00'), value: 52, values: { average: 52 } }] } }), '2026-10-20')
assert.equal(l.length, 1); assert.deepEqual([l[0].date, l[0].data], ['2026-10-28', { steps: 8432, rhr: 52 }])
// Vsote: podvojen čas istega vira se šteje enkrat, med viri velja večja, zapis čez polnoč se razdeli.
const sp = (value: number, a: string, b: string, sourceId = 'garmin') => ({ value, startDate: at(D, a), endDate: at(D, b), sourceId })
const whole = [Date.parse(at(D, '00:00')), Date.parse(at(D, '23:59'))] as const
assert.equal(total([sp(100, '08:00', '09:00'), sp(50, '08:30', '09:00'), sp(200, '10:00', '11:00'), sp(120, '08:00', '11:00', 'telefon')], ...whole), 300)
assert.equal(total([sp(100, '08:00', '09:00')], Date.parse(at(D, '08:30')), Date.parse(at(D, '08:45'))), 25)
l = build(raw({ spans: { steps: [{ value: 100, startDate: at('2026-12-27', '23:00'), endDate: at(D, '01:00') }, sp(1000, '09:00', '10:00', '')] } }), D)
assert.deepEqual(l.map(x => [x.date, x.data]), [[D, { steps: 1050 }]])
// Ocena vtičnika brez zapisanih kalorij se ne prikaže; seštevek Health Connecta velja, če je večji.
assert.equal(build(raw({ workouts: [{ ...w, totalEnergyBurned: 69 }] }), D)[0].data.kcal, undefined)
assert.equal(build(raw({ days: { steps: [{ startDate: at(D, '00:00'), value: 5000, values: { sum: 5000 } }] }, spans: { steps: [sp(1000, '09:00', '10:00')] } }), D)[0].data.steps, 5000)
// Zadnje tehtanje dneva.
l = build(raw({ points: { weight: [{ value: 82.44, startDate: at(D, '20:00') }, { value: 83, startDate: at(D, '07:00') }] } }), D)
assert.equal(l[0].data.weight, 82.4)
// Ponovni prenos ne naredi ničesar, tudi če baza spremeni vrstni red ključev; izbrisano ostane izbrisano.
const drafts = build(raw({ workouts: [{ ...w, hrAvg: 110 }] }), D), first = changed([], drafts)
assert.equal(first.length, 1)
const shuffled = { ...first[0], data: Object.fromEntries(Object.entries(first[0].data).reverse()) }
assert.equal(changed([shuffled], drafts).length, 0)
assert.equal(changed([{ ...first[0], deleted: true }], build(raw({ workouts: [{ ...w, hrAvg: 130 }] }), D)).length, 0)
assert.equal(changed([first[0]], build(raw({ workouts: [{ ...w, hrAvg: 130 }] }), D)).length, 1)
// Združevanje: prekrivajoča se treninga sta par, ločen tek ni.
const s = (id: string, a: string, b: string): Rec => ({ id, kind: 'session', date: D, updated_at: '', deleted: false, data: { workoutId: 'A1', title: 'A1', sets: [], start: Date.parse(at(D, a)), end: Date.parse(at(D, b)) } })
const two = changed([], build(raw({ workouts: [w, { workoutType: 'running', startDate: at(D, '08:00'), endDate: at(D, '08:30') }] }), D))
const p = pair([s('s1', '17:05', '17:55'), s('s2', '20:00', '21:00'), ...two])
assert.equal(p.bySession.get('s1')?.type, 'strengthTraining'); assert.equal(p.bySession.has('s2'), false); assert.equal(p.used.size, 1)
assert.equal(dayKey(new Date(at(D, '12:00'))), D)
console.log('Vsi preizkusi podatkov z ure so uspeli.')

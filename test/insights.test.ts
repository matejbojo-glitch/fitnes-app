import assert from 'node:assert/strict'
import { addDays, advise, monday, muscles, ready, week } from '../src/insights'
import { coachText, parseProgram, programText } from '../src/coach'
import { amount, dept, DEPTS, shopping } from '../src/shop'
import { isProgram, parseDay, restText, steps } from '../src/logic'
import type { Exercise, Program, Rec } from '../src/types'

const T = '2026-12-30' // sreda
let n = 0
const rec = (kind: any, date: string, data: any): Rec => ({ id: 'r' + ++n, kind, date, data, updated_at: `${date}T10:00:00.000Z`, deleted: false })
const ses = (date: string, ex: string, sets: [number | null, number | null][], goal?: (i: number) => string, workoutId = 'A1') => { const s = +parseDay(date); return rec('session', date, { workoutId, title: workoutId, start: s, end: s + 3600000, sets: sets.map(([kg, reps], i) => ({ ex, set: i + 1, kg, reps, ...(goal && { goal: goal(i) }) })) }) }
const E = (name: string, reps: string, load: string, sets = 3, x: Partial<Exercise> = {}): Exercise => ({ name, sets, reps, load, note: '', rest: 90, ...x })
const X = 'Bench press (BB)', bb = E(X, '8-10', 'BB'), adv = (r: Rec[], e = bb) => advise(r, 'A1', e, T)

// Predlog teže
assert.equal(adv([]), undefined)
assert.deepEqual([adv([ses('2026-12-28', X, [[80, 10], [80, 10], [80, 10]])])!.kg, adv([ses('2026-12-28', X, [[80, 10], [80, 10], [80, 10]])])!.dir], [[82.5, 82.5, 82.5], 'up'])
assert.equal(adv([ses('2026-12-28', X, [[80, 10], [80, 10], [80, 9]])])!.dir, 'same')
assert.equal(adv([ses('2026-12-28', X, [[80, 10], [80, 10]])])!.dir, 'same')
assert.equal(adv([ses('2026-12-28', X, [[80, 8], [80, 7], [80, 6]])])!.dir, 'same')
const bad = [ses('2026-12-28', X, [[80, 8], [80, 7], [80, 6]]), ses('2026-12-21', X, [[80, 8], [80, 7], [80, 7]])]
assert.deepEqual([adv(bad)!.dir, adv(bad)!.kg], ['down', [70, 70, 70]])
assert.equal(adv([ses('2026-11-01', X, [[80, 10], [80, 10], [80, 10]])])!.dir, 'same')
// Piramida: vsaka serija ima svoj cilj in svojo težo.
assert.deepEqual(adv([ses('2026-12-28', X, [[60, 12], [70, 10], [80, 8]])], E(X, '12, 10, 8', 'BB'))!.kg, [62.5, 72.5, 82.5])
// Drug trening z drugačnim ciljem ne šteje; z istim ciljem šteje.
assert.equal(adv([ses('2026-12-28', X, [[100, 5], [100, 5], [100, 5]], () => '5', 'B1')]), undefined)
assert.equal(adv([ses('2026-12-28', X, [[80, 10], [80, 10], [80, 10]], () => '8-10', 'B1')])!.kg[0], 82.5)
assert.equal(adv([ses('2026-12-28', X, [[80, 5], [80, 5], [80, 5]], () => '5')]), undefined)
// Lahka utež, brez teže, dropset, kalorije in čas.
const l = 'Lateral dvig (DB)', db = E(l, '12', 'DB', 2)
assert.equal(adv([ses('2026-12-28', l, [[6, 12], [6, 12]])], db)!.dir, 'same'); assert.deepEqual(adv([ses('2026-12-28', l, [[6, 14], [6, 14]])], db)!.kg, [7, 7])
for (const [e, s] of [[E(X, '10', 'BW'), [[null, 10]]], [E(X, '5', 'M', 1, { note: 'Dropset' }), [[50, 5]]], [E(X, '20 kcal', 'kardio', 1), [[1, 20]]], [E(X, '', 'BW', 1, { sec: 45 }), [[10, 1]]]] as any) assert.equal(adv([ses('2026-12-28', X, s)], e), undefined)

// Teden
assert.deepEqual([monday(T), monday('2026-12-28'), monday('2027-01-03'), addDays('2026-03-28', 2)], ['2026-12-28', '2026-12-28', '2026-12-28', '2026-03-30'])
const a = ses('2026-12-29', X, [[85, 8], [85, 8]]), w1 = rec('watch', '2026-12-29', { type: 'strengthTraining', start: a.data.start, end: a.data.end, min: 60 }), run = rec('watch', '2026-12-30', { type: 'running', start: +parseDay('2026-12-30'), end: +parseDay('2026-12-30') + 18e5, min: 30 })
const all = [a, w1, run, ses('2026-12-22', X, [[80, 8]]), rec('sleep', T, { hours: 6 }), { ...rec('sleep', T, { hours: 7, watch: true }) }, rec('sleep', '2026-12-29', { hours: 8 }), rec('eaten', T, { done: ['0:a'], total: 3 }), rec('body', T, { weight: 82 })]
const w = week(all, '2026-12-28'), p0 = week(all, '2026-12-21')
assert.deepEqual([w.count, w.min, w.kg, w.sets.get('Prsi'), w.sleep, w.weight, w.ate, w.meals], [2, 90, 1360, 2, 7.5, 82, 1, 3])
assert.deepEqual([w.best, p0.best, p0.count], [[{ ex: X, kg: 85, was: 80 }], [], 1])
const P: Program = { title: 'P', from: T, to: T, workouts: [{ id: 'A1', title: 'Full Body', section: 'program', min: 60, focus: '', exercises: [bb, E('Lateral dvig (DB)', '12', 'DB', 3, { link: true, note: 'RIR 1-2' })] }, { id: 'O1', title: 'Krog', section: 'ogrevanje', min: 5, focus: '', exercises: [E('Plank (BW)', '', 'BW', 3, { sec: 45, rest: 15 }), E('Air Bike', '20 kcal', 'kardio', 1), E('Izmišljena', '', '', 2)] }] }
assert.deepEqual(muscles(w, p0, P).map(x => [x.g, x.now, x.was]), [['Prsi', 2, 1], ['Ramena', 0, 0]])

// Pripravljenost
assert.equal(ready([], T), undefined)
const days = (k: number) => Array.from({ length: k }, (_, i) => [rec('sleep', addDays(T, -1 - i), { hours: 7.5 }), rec('day', addDays(T, -1 - i), { rhr: 50, hrv: 60 })]).flat()
assert.deepEqual(ready([...days(3), rec('sleep', T, { hours: 4 })], T), { days: 3, low: [], facts: [] })
assert.deepEqual(ready([...days(10), rec('sleep', T, { hours: 7.2 }), rec('day', T, { rhr: 52, hrv: 58 })], T)!.low, [])
const tired = ready([...days(10), rec('sleep', T, { hours: 5.5 }), rec('day', T, { rhr: 57, hrv: 40 })], T)!
assert.equal(tired.low.length, 3); assert.equal(tired.facts[0], 'spanec 5,5 h (običajno 7,5 h)')
assert.equal(ready(days(10), T)!.facts.length, 0)

// ChatGPT: zapis se prebere nazaj brez sprememb, sprememba zajame samo svoj trening.
const txt = programText(P.workouts); assert.deepEqual(parseProgram(txt, P).changes, []); assert.deepEqual(parseProgram(txt, P).program, P)
const c = parseProgram('Predlagam:\n```\n## A1 | Full Body\n- Bench press (BB) | 4 × 6-8 | 120 s | BB\n+ Face Pull (K) | 3 x 15 | 60 s | K | počasi\n```\nSrečno!', P)
assert.deepEqual(c.changes[0].notes, ['Odstrani: Lateral dvig (DB)', 'Bench press (BB): 3 × 8-10 | 90 s | BB → 4 × 6-8 | 120 s | BB', 'Dodaj: Face Pull (K) (3 × 15 | 60 s | K | počasi)'])
assert.equal(c.program.workouts[1], P.workouts[1]); assert.equal(c.program.workouts[0].exercises[1].link, true)
assert.throws(() => parseProgram('## Z9 | X\n- a | 3 × 1 | 9 s', P), /Z9/); assert.throws(() => parseProgram('## A1 | X\n- Počep | tri serije | 90 s', P), /ne razumem/); assert.throws(() => parseProgram('## A1 | X', P), /ni vaj/)
const ct = coachText(all, P, T); assert.match(ct, /Od 28\. 12\. 2026: aktivnosti 2, 90 min/); assert.match(ct, /Bench press \(BB\): 22\. 12\. 2026 80 kg × 8; 29\. 12\. 2026 85 kg × 8, 85 kg × 8/)

// Nakup
assert.deepEqual([amount('100 g'), amount('1,5 kg'), amount('1/2 kosa'), amount('2-3 kos'), amount('2 žlici'), amount('po želji')], [{ n: 100, unit: 'g' }, { n: 1500, unit: 'g' }, { n: .5, unit: 'kos' }, { n: 3, unit: 'kos' }, { n: 2, unit: 'žlica' }, undefined])
const f = (name: string, qty: string, note = '') => ({ name, qty, note }), s = shopping(Array(7).fill({ title: '', note: '', meals: [{ title: '1', foods: [f('Jajca', '100 g', 'kuhana'), f('Omaka', ''), f('Banana', '1 kos')] }, { title: '2', foods: [f('jajca', '50 g'), f('Med', '1 žlička'), f('Sol', 'ščepec')] }] }))
assert.deepEqual(s.map(x => [x.name, x.qty, x.note]), [['Jajca', '1,05 kg', 'kuhana'], ['Omaka', '', ''], ['Banana', '7 kosov', ''], ['Med', '7 žličk', ''], ['Sol', '7 × ščepec', '']])
assert.deepEqual(['Banana', 'Zelena solata', 'Por', 'Puranja šunka', 'Oslič (file)', 'Jajca', 'Feta', 'Kokosovo mleko light', 'Tuna v lastnem soku', 'Olivno olje', 'Koruza, konzerva', 'Riž'].map(x => DEPTS.indexOf(dept(x))), [0, 0, 0, 1, 1, 2, 2, 3, 3, 3, 3, 3])
// Počitki: med serijami, pred naslednjo vajo in brez počitka na koncu.
{
  const l = [E(X, '8', 'BB', 2, { rest: 120, next: 150 }), E('A', '10', 'EZ', 2, { rest: 15 }), E('B', '10', 'EZ', 2, { rest: 75, next: 90, link: true }), E('C', '5', 'DB', 2, { rest: 60, next: 90 })]
  assert.deepEqual(steps(l).map(x => [x.rest, x.last]), [[120, false], [150, true], [15, false], [75, false], [15, false], [90, true], [60, false], [0, true]])
  assert.deepEqual(steps([E('A', '5', '', 2), E('B', '5', '', 1)]).map(x => x.rest), [90, 90, 0]) // brez next ostane staro
  assert.equal(restText([l[0]], true), 'Med serijami 2:00 · do naslednje vaje 2:30'); assert.equal(restText([l[3]], false), 'Med serijami 1:00')
  assert.equal(restText([E('B', '5', '', 1)], true), 'Do naslednje vaje 1:30')
  const p = { title: 'p', from: '', to: '', workouts: [{ id: 'K1', title: 'K', section: 'program', min: 1, focus: '', exercises: l }] } as Program
  assert.ok(isProgram(p)); assert.ok(!isProgram({ ...p, workouts: [{ ...p.workouts[0], exercises: [{ ...l[0], next: 'x' }] }] }))
  // AI-trener ne izgubi počitka do naslednje vaje.
  assert.equal(parseProgram(programText(p.workouts).replace('2 × 8', '3 × 8'), p).program.workouts[0].exercises[0].next, 150)
}

console.log('Predlogi, teden, pripravljenost, trener in nakup so v redu.')

// Vsaka vaja v katalogu ima video in korake. Koraki imajo 5 do 7 opisov, vsak s svojo sliko.
{
  const { readFileSync, existsSync } = await import('node:fs'), rd = (f: string) => JSON.parse(readFileSync(f, 'utf8'))
  const names = new Set(rd('src/catalog.json').map((x: { name: string }) => x.name))
  const all = rd('src/koraki.json')
  for (const x of rd('src/catalog.json')) { assert.ok(all[x.name], `brez korakov: ${x.name}`); assert.ok(x.video || x.yt, `brez videa: ${x.name}`) }
  for (const [n, v] of Object.entries(rd('src/koraki.json') as Record<string, { file: string; steps: string[] }>)) {
    assert.ok(names.has(n), n); assert.ok(v.steps.length >= 5 && v.steps.length <= 7, n)
    v.steps.forEach((_, k) => assert.ok(['webp', 'svg'].some(e => existsSync(`src/koraki/${v.file}-${k + 1}.${e}`)), `${n} ${k + 1}`))
  }
}

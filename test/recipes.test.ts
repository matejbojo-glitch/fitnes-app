import { dueWorkout } from '../src/logic'
import assert from 'node:assert/strict'
import { portion, RECIPES, recipeMeal, recipeSwaps, similar } from '../src/recipes'
import { steps, type Meal } from '../src/menu'
import { both, dept, shopping } from '../src/shop'
import { dishArt } from '../src/dish'

assert.equal(RECIPES.length, 51); assert.equal(new Set(RECIPES.map(r => r.dish)).size, RECIPES.length)
for (const r of RECIPES) {
  const x = recipeMeal(r), art = dishArt(r.dish)
  assert.ok(x.kcal! >= 200 && x.kcal! <= 650 && x.protein! >= 12, r.dish); assert.ok(steps(r.how).length >= 2, r.dish)
  assert.ok(art && !/undefined|NaN/.test(art), 'risba: ' + r.dish)
  assert.ok(!/svinj|pršut|kare|slanin|skyr/i.test([r.dish, r.how, ...r.it.map(f => f[0])].join(' ')), r.dish)
}
assert.deepEqual(['Lignji', 'Kisle kumarice', 'Paradižnikova mezga', 'Sojina omaka', 'Mango', 'Grah, zamrznjen', 'Mleto piščančje meso', 'Nariban sir, light', 'Zrnati sir', 'Piščančja hrenovka', 'Balzamični kis'].map(dept), ['Meso in ribe', 'Ostalo', 'Ostalo', 'Ostalo', 'Sadje in zelenjava', 'Sadje in zelenjava', 'Meso in ribe', 'Mlečni izdelki in jajca', 'Mlečni izdelki in jajca', 'Meso in ribe', 'Ostalo'])
// Zamenjava se ujema na 50 kcal, ohrani naslov obroka in cele kose.
const meal = (title: string, kcal: number, when?: string): Meal => ({ title, kcal, protein: 50, dish: 'X', foods: [], ...(when && { when }) })
for (const m of [meal('Zajtrk', 540), meal('Kosilo', 690), meal('Večerja', 600), meal('Malica', 360), meal('Malica', 360, 'pred košarko'), meal('Malica', 420, 'v nahrbtniku')]) {
  const l = recipeSwaps(m); assert.ok(l.length >= 2, m.title + m.when)
  for (const { x } of l) { assert.ok(Math.abs(x.kcal! - m.kcal!) <= 50); assert.equal(x.title, m.title); assert.equal(x.when, m.when) }
}
for (const r of RECIPES) { const s = similar(r); assert.ok(s.length === 3 && !s.includes(r), r.dish); assert.ok(portion(r, 2).every(([, g], i) => Math.abs(g - 2 * portion(r)[i][1]) <= 5), r.dish) }
assert.deepEqual(['170 g', '600 g', '1 kos', '2 kosa', '3 rezine', '1 rezina', 'po okusu', ''].map(q => both(q)), ['340 g', '1,2 kg', '2 kosa', '4 kosi', '6 rezin', '2 rezini', '2 × po okusu', ''])
assert.deepEqual(['170 g', '5 g', '1 kos', '2 kosa', '3 rezine', '60 g'].map(q => both(q, .6)), ['270 g', '8 g', '1,5 kosa', '3 kosi', '5 rezin', '95 g'])
const day = { title: '', meals: [{ title: 'Kosilo', foods: [{ name: 'Riž', qty: '110 g', note: '' }, { name: 'Jajca', qty: '2 kosa', note: '' }] }] } as any
assert.deepEqual([0, .6, 1].map(s => shopping([day], s).map(x => x.qty)), [['110 g', '2 kosa'], ['180 g', '4 kosi'], ['220 g', '4 kosi']])
assert.equal(recipeSwaps({ title: 'Obrok 1', foods: [] }).length, 0)
assert.ok(portion(RECIPES[0], 1.3).every(([f, g]) => !/tortilje/.test(f) || g % 60 === 0))
console.log(`Recepti (${RECIPES.length}) in zamenjave so v redu.`)

{ // 18. 1. 2027 je ponedeljek
  const e = [{ name: 'x', sets: 1, reps: '8', load: '', note: '', rest: 0 }], W = (id: string, focus: string) => ({ id, title: id, section: 'program', min: 5, focus, exercises: e }), p = { title: '', from: '', to: '', workouts: [W('A', ''), W('K1', 'Ponedeljek. Prsi'), W('K2', 'Sreda. Noge')] } as any
  const R = (kind: string, date: string, data: object) => ({ id: kind, kind, date, updated_at: '2027-01-18T10:00:00Z', deleted: false, data }) as any, s = R('session', '2027-01-18', { workoutId: 'K1', start: 1, end: 2, sets: [] }), f = (r: any[], d: string) => { const x = dueWorkout(p, r, d); return [x?.w.id, x?.now, x?.on] }
  assert.deepEqual(f([], '2027-01-18'), ['K1', true, undefined]); assert.deepEqual(f([s], '2027-01-18'), ['K2', false, 'sreda']); assert.deepEqual(f([], '2027-01-21'), ['K1', false, 'ponedeljek'])
  assert.deepEqual(f([R('plan', '2027-01-18', { workoutId: 'A' })], '2027-01-18'), ['A', true, undefined])
  assert.equal(dueWorkout({ ...p, workouts: [p.workouts[0]] }, [], '2027-01-18')?.w.id, 'A')
}

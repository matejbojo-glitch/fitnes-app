import { dueWorkout } from '../src/logic'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { loadOwn, portion, RECIPES, recipeMeal, recipeSwaps, similar } from '../src/recipes'
import { steps, type Meal } from '../src/menu'
import { both, dept, shopping } from '../src/shop'
import { dishArt } from '../src/dish'
import { drawn } from '../src/recipe-art'
import { FORMS } from '../src/meal-forms'

assert.equal(RECIPES.length, 51)
// Sladice so zasebne; kjer datoteke ni (GitHub), preizkus uporabi izmišljen recept.
const FILE = 'private/sladice.json', own = existsSync(FILE), made = { dish: 'Preizkusna torta', short: 'Preizkusna torta', min: 30, pic: 'browniecake', n: 8, unit: 'kos' as const, kcal: 100, it: 'Banana 360;Ovseni kosmiči 130;Sladilo 24', how: 'Zmešaj vse. Speci.' }
const SW = own ? JSON.parse(readFileSync(FILE, 'utf8')) : [made]
loadOwn([made, { ...made, it: 'Neznano 5' }]); assert.equal(RECIPES.length, 52)
{ const t = RECIPES[51], q = (k: number) => recipeMeal(t, k); assert.deepEqual([1, .5, 2].map(k => q(k).foods.find(f => f.name === 'Sladilo')!.qty), ['2 žlici', '1 žlica', '4 žlice']); assert.deepEqual([1, .5, 2].map(k => q(k).kcal), [100, 100, 100]) }
loadOwn(); assert.equal(RECIPES.length, 51)
// Zasebne jedi: polovica jajca ostane polovica, svinjine in kaš ne predlaga, v jedilnik pa jih lahko daš.
const DISH = 'private/recepti.json', mine = existsSync(DISH), two = [{ dish: 'Preizkusna rižota', short: 'Rižota', for: 'kv', group: 'Svinjina' as const, off: true, min: 20, pic: 'bowl #fbf0d8 ravi rak tof', kcal: 420, it: 'Riž 80;Jajca 28;Kuhan pršut 90', how: 'Skuhaj. Postrezi.' }]
const DI = mine ? JSON.parse(readFileSync(DISH, 'utf8')) : two
loadOwn(undefined, two); { const t = RECIPES[51], m: Meal = { title: 'Kosilo', kcal: 420, protein: 20, dish: 'X', foods: [] }; assert.equal(recipeMeal(t).foods[1].qty, '0,5 kosa'); assert.equal(recipeMeal(t, 2).foods[1].qty, '1 kos'); assert.ok(!recipeSwaps(m).some(q => q.r === t)); assert.equal(recipeSwaps(m, t)[0].r, t) }
loadOwn(SW, DI); assert.equal(RECIPES.length, 51 + SW.length + DI.length); assert.equal(new Set(RECIPES.map(r => r.short)).size, RECIPES.length)
 assert.equal(new Set(RECIPES.map(r => r.dish)).size, RECIPES.length)
for (const r of RECIPES) {
  const x = recipeMeal(r), art = dishArt(r.dish)
  const sweet = r.group === 'Zdrave sladice'; assert.ok(r.kcal ? Math.abs(x.kcal! - r.kcal) <= 5 && x.protein! >= (sweet ? 0 : 4) : x.kcal! >= 200 && x.kcal! <= 650 && x.protein! >= 12, r.dish); assert.ok(steps(r.how).length >= 2, r.dish)
  assert.ok(art && !/undefined|NaN/.test(art), 'risba: ' + r.dish)
  if (!two.some(z => z.dish === r.dish) && (own || r.group !== 'Zdrave sladice')) assert.ok(art.endsWith('.webp') && existsSync('public/' + art), 'fotografija: ' + r.dish)
  assert.ok(r.off || !/svinj|pršut|kare|slanin/i.test([r.dish, r.how, ...r.it.map(f => f[0])].join(' ')) && (sweet || !/skyr/i.test(r.it.join())), r.dish)
  // Vsota sestavin se mora približno ujemati s kalorijami iz recepta, sicer je količina napačno prepisana.
  if (r.kcal) { const k = recipeMeal({ ...r, kcal: undefined, n: undefined }).kcal! / (r.n ?? 1) / r.kcal!; assert.ok(k > .72 && k < 1.28, `${r.dish}: ${k}`) }
}
assert.equal(RECIPES.filter(r => r.group === 'Zdrave sladice').length, own ? 41 : 1)
assert.deepEqual(['Rakci', 'Som, file', 'Kuhan pršut', 'Slanina', 'Pelati', 'Skuša, konzerva', 'Burata', 'Rikota', 'Šparglji', 'Kivi', 'Bučno olje', 'Pomarančni sok', 'Ajdovi ravioli s sirom', 'Sladki krompir', 'Redkvice', 'Mandljev napitek', 'Piščančja klobasa', 'Lignji', 'Kisle kumarice', 'Paradižnikova mezga', 'Sojina omaka', 'Mango', 'Grah, zamrznjen', 'Mleto piščančje meso', 'Nariban sir, light', 'Zrnati sir', 'Piščančja hrenovka', 'Balzamični kis'].map(dept), ['Meso in ribe', 'Meso in ribe', 'Meso in ribe', 'Meso in ribe', 'Ostalo', 'Ostalo', 'Mlečni izdelki in jajca', 'Mlečni izdelki in jajca', 'Sadje in zelenjava', 'Sadje in zelenjava', 'Ostalo', 'Ostalo', 'Ostalo', 'Sadje in zelenjava', 'Sadje in zelenjava', 'Ostalo', 'Meso in ribe', 'Meso in ribe', 'Ostalo', 'Ostalo', 'Ostalo', 'Sadje in zelenjava', 'Sadje in zelenjava', 'Meso in ribe', 'Mlečni izdelki in jajca', 'Mlečni izdelki in jajca', 'Meso in ribe', 'Ostalo'])
// Zamenjava se ujema na 50 kcal, ohrani naslov obroka in cele kose.
const meal = (title: string, kcal: number, when?: string): Meal => ({ title, kcal, protein: 50, dish: 'X', foods: [], ...(when && { when }) })
for (const m of [meal('Zajtrk', 540), meal('Kosilo', 690), meal('Večerja', 600), meal('Malica', 360), meal('Malica', 360, 'pred košarko'), meal('Malica', 420, 'v nahrbtniku')]) {
  const l = recipeSwaps(m); assert.ok(l.length >= 2, m.title + m.when)
  for (const { x, r } of l) { assert.ok(Math.abs(x.kcal! - m.kcal!) <= 50); assert.ok(!r.n, r.dish); assert.equal(x.title, m.title); assert.equal(x.when, m.when) }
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
// Vsaka oblika tortilje, sendviča in sklede se nariše; neznane posode ali koščka ni.
for (const k of Object.keys(FORMS)) { const s = drawn(k + (/^(v|nabodala)$/.test(k) ? ' modra mes #fff6e0' : /panini|klub/.test(k) ? ' #f9cf4a #fffdf8 #f0a3a0' : '') + (/panini|klub/.test(k) ? '' : ' hamb tomato leaf cheese')); assert.ok(s.length > 500 && !/NaN|undefined/.test(s), k) }
for (const r of RECIPES) assert.ok(!/NaN|undefined/.test(drawn(r.pic)), r.dish)

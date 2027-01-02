import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import type { Rec } from './types'
import { dayKey, fmtDay, parseDay, plural } from './logic'
import { put } from './store'
import { mealKey, menuOn, planDays, steps, type Meal } from './menu'
import { GROUPS, recipeMeal, RECIPES, recipeSwaps, similar, SLOT, type Recipe } from './recipes'
import { dishArt, DishPic } from './dish'
import { drawn } from './recipe-art'
import { Chips, Icon, Sheet } from './ui'
import { Share, shareOf } from './two'

type Item = { r: Recipe; x: Meal }
type Filter = { q: string; slot: string; group: string }
const FAV = 'fav', FAV_ID = 'recepti-priljubljeni'
const TINT: Record<Recipe['group'], string> = { 'Piščanec': '#f9f0df', 'Puran': '#f9ebe2', 'Govedina in teletina': '#f6e8e4', 'Ribe': '#e6eff3', 'Jajca': '#fbf5dc', 'Brez mesa': '#ebf2e2', 'Sladko': '#f6eaf1', 'Svinjina': '#f8e9e8', 'Zdrave sladice': '#fbe6e6' }
const SWEET = 'Zdrave sladice'
/** Slika mape za vsako kategorijo. */
const FOLDER: Record<Recipe['group'], string> = { 'Piščanec': 'plate chickf rice brocf', 'Puran': 'plate turkf potatoes salf', 'Govedina in teletina': 'burger', 'Ribe': 'plate salmonf potatoes salf', 'Jajca': 'plate omelv eggsf tomatoes', 'Brez mesa': 'bowl #8db24c ravi tomato feta cucumber olive', 'Sladko': 'plate pancf berryh', 'Svinjina': 'plate hams tomatoes toastt', 'Zdrave sladice': 'tortice' }
const SORT: [string, string, (i: Item) => number][] = [['', 'Osnovno', () => 0], ['kcal', 'Manj kalorij', i => i.x.kcal!], ['prot', 'Več beljakovin', i => -i.x.protein!], ['min', 'Najhitrejše', i => i.r.min]]
/** Priljubljene jedi so en zapis vrste »shop« (seznam oznak), zato baza ostane enaka. */
const favs = (recs: Rec[]): string[] => recs.find(r => r.id === FAV_ID)?.data.done ?? []
const Heart = ({ r, recs, name }: { r: Recipe; recs: Rec[]; name: string }) => { const l = favs(recs), on = l.includes(r.dish); return <button className="heart" aria-pressed={on} aria-label={`${name}: priljubljena jed`} onClick={() => put('shop', { done: on ? l.filter(d => d !== r.dish) : [...l, r.dish] }, dayKey(), FAV_ID)}><Icon n="heart" s={22} /></button> }
const plain = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const facts = (x: Meal, r?: Recipe) => [`${x.kcal} kcal${r?.n ? r.unit === 'kos' ? ' na kos' : ' na porcijo' : ''}`, `${x.protein} g beljakovin`, r && `${r.min} min`].filter(Boolean).join(' · ')
const found = (items: Item[], { q, slot, group }: Filter) => items.filter(({ r }) => (!group || r.group === group) && (!slot || (slot === 'm' ? /[mpn]/.test(r.for) : r.for.includes(slot))) && plain([r.dish, ...r.it.map(f => f[0])].join(' ')).includes(plain(q.trim())))
const count = (n: number) => plural(n, 'recept', 'recepta', 'recepti', 'receptov')
const Search = ({ q, set, focus }: { q: string; set: (q: string) => void; focus?: boolean }) => <input type="search" autoFocus={focus} aria-label="Išči recept" value={q} onChange={e => set(e.target.value)} placeholder="Ime jedi ali sestavina" />
const groupsOf = (items: Item[]): [string, string][] => [['', 'Vse'], ...GROUPS.filter(g => items.some(i => i.r.group === g)).map(g => [g, g] as [string, string])]

/** Kratek seznam receptov v oknu za zamenjavo obroka. */
export function RecipeList({ items, onOpen }: { items: Item[]; onOpen: (i: Item) => void }) {
  const [f, setF] = useState<Filter>({ q: '', slot: '', group: '' }), list = found(items, f), groups = groupsOf(items)
  return <><Search q={f.q} set={q => setF({ ...f, q })} />
    {groups.length > 2 && <Chips label="Vrsta jedi" all={groups} on={f.group} set={group => setF({ ...f, group })} />}
    <div className="swaps">{list.map(i => <button key={i.r.dish} className="wrow card" onClick={() => onOpen(i)}><DishPic art={dishArt(i.r.dish)!} s={76} /><span><b>{i.r.short}</b><small>{facts(i.x, i.r)}</small></span><Icon n="next" s={20} /></button>)}</div>
    {!list.length && <p className="muted">Ni zadetkov.</p>}</>
}
/** Recept: slika, sestavine in priprava; gumb za jedilnik ostane na dnu. */
export function RecipeView({ r, x, onBack, portion, heart, two, share, batch = 1, children }: { r: Recipe; x: Meal; batch?: number; onBack: () => void; two?: Meal; share?: ReactNode; portion?: ReactNode; heart?: ReactNode; children?: ReactNode }) {
  return <div className="recipe"><div className="bigdish" style={{ background: TINT[r.group] }}><button className="back" aria-label="Vsi recepti" onClick={onBack}><Icon n="prev" s={22} /></button><DishPic art={dishArt(r.dish)!} s={136} />{heart}</div>
    <h2>{r.dish}</h2><p className="muted">{facts(x, r)}{two && ' na osebo'}</p>
    <div className="briefmore"><div className="row between"><h3>{two ? 'Za dva' : r.n ? `Za ${r.unit === 'kos' ? plural(r.n * batch, 'kos', 'kosa', 'kose', 'kosov') : plural(r.n * batch, 'porcijo', 'porciji', 'porcije', 'porcij')}` : 'Sestavine'}</h3>{portion}</div>{two && share}
      <ul>{(two ?? x).foods.map(f => <li key={f.name}><span>{f.name}</span><strong>{f.qty}</strong></li>)}</ul>
      <div className="prep"><h3>Priprava</h3><ol>{steps(r.how).map(t => <li key={t}>{t}</li>)}</ol></div></div>{children}</div>
}
/** Predlog za naslednji nepojedeni obrok današnjega načrta; čez dan ostane isti, priljubljene jedi imajo prednost. */
function today(recs: Rec[], slot: string) {
  const d = dayKey(); if (!planDays(recs).some(r => r.date === d)) return
  const meals: Meal[] = menuOn(recs, d)!.data.meals, eaten: string[] = recs.find(r => r.id === `obroki-${d}`)?.data.done ?? [], liked = favs(recs), n = Math.round(+parseDay(d) / 864e5)
  for (const [i, m] of meals.entries()) {
    if (m.was || eaten.includes(mealKey(m, i)) || (slot && SLOT[m.title] !== slot)) continue
    const l = recipeSwaps(m).filter(q => q.r.group !== SWEET && !meals.some(z => z.dish === q.r.dish)), fav = l.filter(q => liked.includes(q.r.dish)), from = fav.length ? fav : l.slice(0, 10)
    if (from.length) return { m, ...from[n % from.length] }
  }
}
/** Zavihek Recepti. */
export function RecipesTab({ recs, say }: { recs: Rec[]; say: (s: string) => void }) {
  const [open, setOpen] = useState<Recipe>(), [k, setK] = useState(1), [f, setF] = useState<Filter>({ q: '', slot: '', group: '' }), [give, setGive] = useState(false), y = useRef(0)
  const [sort, setSort] = useState(''), [find, setFind] = useState(false), [filter, setFilter] = useState(false), [pair, setPair] = useState(false), liked = favs(recs), by = SORT.find(s => s[0] === sort)![2]
  const slotOnly = found(RECIPES.map(r => ({ r, x: recipeMeal(r) })), { q: '', slot: f.slot, group: '' }), list = found(slotOnly, f.group === FAV ? { ...f, group: '' } : f).filter(i => f.group !== FAV || liked.includes(i.r.dish)).sort((a, b) => by(a) - by(b)), days = planDays(recs).filter(d => d.date >= dayKey())
  // Recept se odpre na vrhu, ob vrnitvi ostane seznam na istem mestu.
  useLayoutEffect(() => { scrollTo(0, open ? 0 : y.current) }, [open])
  const show = (r: Recipe, k = 1) => { setK(k); setPair(false); setOpen(r) }, picked = [f.group === FAV ? 'Priljubljene' : f.group, sort && SORT.find(s => s[0] === sort)![1]].filter(Boolean)
  // Peka ostane v celih kosih ali porcijah.
  const step = !open?.n ? .25 : open.n % 2 ? 1 : .5, low = Math.max(.5, step)
  if (open) return <><RecipeView r={open} x={recipeMeal(open, k)} two={pair ? recipeMeal(open, k * (1 + shareOf(recs))) : undefined} share={<Share recs={recs} />} batch={k} onBack={() => setOpen(undefined)} heart={<Heart r={open} recs={recs} name={open.short} />}
      portion={<div className="portion"><button className="icon" aria-label="Manjša porcija" disabled={k <= low} onClick={() => setK(Math.max(low, k - step))}>−</button><b>{k.toLocaleString('sl-SI')} ×</b><button className="icon" aria-label="Večja porcija" disabled={k >= 2} onClick={() => setK(Math.min(2, k + step))}>+</button>{!open.n && <button className="pair" aria-pressed={pair} aria-label="Količine za dve osebi" onClick={() => setPair(!pair)}>Za 2</button>}</div>}>
      <h3>Podobne jedi</h3><div className="swaps">{similar(open).map(r => <button key={r.dish} className="wrow card" onClick={() => show(r)}><DishPic art={dishArt(r.dish)!} s={64} /><span><b>{r.short}</b><small>{facts(recipeMeal(r), r)}</small></span><Icon n="next" s={20} /></button>)}</div></RecipeView>
    {days.length > 0 && !open.n && <div className="pickbar"><button className="cta" onClick={() => setGive(true)}>Daj v jedilnik</button></div>}
    {give && <GiveSheet r={open} recs={recs} days={days} onClose={() => setGive(false)} onDone={t => { setGive(false); say(t) }} />}</>
  // Na začetku so samo mape; jedi se pokažejo v mapi, pri filtru ali iskanju.
  const home = !picked.length && !f.q.trim(), folders = GROUPS.map(g => [g, slotOnly.filter(i => i.r.group === g).length] as const).filter(x => x[1]), tip = home ? today(recs, f.slot) : undefined
  return <><div className="row between bookhead"><h1>Recepti</h1><button className="ghost filter" aria-pressed={picked.length > 0} onClick={() => setFilter(true)}>Filter{picked.length > 0 && ` · ${picked.length}`}</button><button className="icon" aria-label="Iskanje" aria-expanded={find} onClick={() => { setFind(!find); if (find) setF({ ...f, q: '' }) }}><Icon n={find ? 'x' : 'search'} /></button></div>
    {find && <Search q={f.q} set={q => setF({ ...f, q })} focus />}
    <Chips label="Obrok" cls="segs" all={[['', 'Vse'], ...Object.entries(SLOT).map(([t, v]) => [v, t] as [string, string])]} on={f.slot} set={slot => setF({ ...f, slot })} />
    {picked.length > 0 && <div className="picked"><button className="icon" aria-label="Nazaj na mape" onClick={() => { setF({ ...f, group: '' }); setSort(''); scrollTo(0, 0) }}><Icon n="prev" s={22} /></button><h2>{picked.join(' · ')}</h2><small>{count(list.length)}</small></div>}
    {filter && <Sheet title="Filter" onClose={() => setFilter(false)}><h3>Vrsta jedi</h3><Chips label="Vrsta jedi" cls="chips wrap" all={(([all, ...rest]) => [all, [FAV, '♥ Priljubljene'], ...rest] as [string, string][])(groupsOf(slotOnly))} on={f.group} set={group => setF({ ...f, group })} />
      <h3>Razvrsti</h3><Chips label="Razvrsti" cls="chips wrap" all={SORT.map(([v, t]) => [v, t])} on={sort} set={setSort} /><button className="cta" onClick={() => setFilter(false)}>Pokaži ({list.length})</button></Sheet>}
    {tip && <button className="card tip" style={{ background: TINT[tip.r.group] }} onClick={() => { y.current = scrollY; show(tip.r, tip.k) }}><DishPic art={dishArt(tip.r.dish)!} s={132} /><span><small>Predlog za danes · {tip.m.title}</small><b>{tip.r.short}</b><small>{tip.x.kcal} kcal · {tip.r.min} min</small><small>namesto: {tip.m.short ?? tip.m.dish}</small></span></button>}
    {home && <div className="dishes folders">{folders.map(([g, n]) => <div key={g} className="card"><button onClick={() => { y.current = 0; setF({ ...f, group: g }); scrollTo(0, 0) }}><span className="photo" style={{ background: TINT[g] }}><DishPic art={drawn(FOLDER[g])} s={196} /></span><b>{g}</b><small>{count(n)}</small></button></div>)}</div>}
    {!home && <div className="dishes">{list.map(({ r, x }) => <div key={r.dish} className="card"><button onClick={() => { y.current = scrollY; show(r) }}><span className="photo" style={{ background: TINT[r.group] }}><DishPic art={dishArt(r.dish)!} s={196} /><i>{x.kcal} kcal</i></span><b>{r.short}</b><small>{x.protein} g beljakovin</small><small>{r.min} min</small></button><Heart r={r} recs={recs} name={r.short} /></div>)}</div>}
    {!list.length && <p className="muted">{f.group === FAV && !liked.length ? 'Priljubljenih jedi še ni. Tapni srček na sliki jedi.' : 'Ni zadetkov.'}</p>}</>
}
/** Izbira dneva in obroka, ki ga recept zamenja; ponudi samo obroke s podobnimi kalorijami. */
function GiveSheet({ r, recs, days, onClose, onDone }: { r: Recipe; recs: Rec[]; days: Rec[]; onClose: () => void; onDone: (t: string) => void }) {
  const dates = [...new Set(days.map(d => d.date))], [i, setI] = useState(0), day = dates[i], now = menuOn(recs, day)!, meals: Meal[] = now.data.meals
  const fits = meals.flatMap((m, n) => { const s = recipeSwaps(m, r)[0]; return s ? [{ m, n, x: s.x }] : [] })
  const take = (m: Meal, n: number, x: Meal) => { put('menu', { ...now.data, meals: meals.map((z, j) => j === n ? { ...x, was: m.was ?? m } : z) }, day, now.id); onDone(`${r.short}: ${m.title.toLowerCase()}, ${fmtDay(day)}.`) }
  return <Sheet title="Daj v jedilnik" onClose={onClose}>
    <div className="row between weeknav givenav"><button className="icon" aria-label="Prejšnji dan" disabled={!i} onClick={() => setI(i - 1)}>‹</button><b>{fmtDay(day, { weekday: 'long', day: 'numeric', month: 'long' })}</b><button className="icon" aria-label="Naslednji dan" disabled={i === dates.length - 1} onClick={() => setI(i + 1)}>›</button></div>
    <div className="fits">{fits.map(({ m, n, x }) => <button key={n} className="ghost wide" onClick={() => take(m, n, x)}>{m.title} namesto: {m.short ?? m.dish}<small className="sub">{m.kcal} → {x.kcal} kcal, količine se prilagodijo</small></button>)}</div>
    {!fits.length && <p className="muted">{meals.some(m => m.dish === r.dish) ? 'Ta jed je že v jedilniku tega dne.' : 'Ta dan se po kalorijah ne ujema z nobenim obrokom. Izberi drug dan.'}</p>}</Sheet>
}

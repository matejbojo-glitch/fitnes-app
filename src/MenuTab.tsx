import { useRef, useState } from 'react'
import type { Rec } from './types'
import { dayKey, fmtDay, parseDay, plural } from './logic'
import { put, remove } from './store'
import { keepInfo, mealKey, menuOn, menuPrompt, menus, menuText, planDays, planOn, parseMenu, slo, steps, swaps, total, type Meal, type Menu } from './menu'
import { Icon, Sheet } from './ui'
import { dishArt, DishPic } from './dish'
import { both } from './shop'
import { Share, shareOf } from './two'
import { ShopSheet } from './ShopSheet'
import { RecipeList, RecipeView } from './RecipeSheets'
import { RECIPES, recipeSwaps } from './recipes'

const View = ({ m, done, tick }: { m: Menu; done?: string[]; tick?: (k: string) => void }) => <>{m.note && <p className="muted note">{m.note}</p>}<div className="meals">{m.meals.map((x, i) => <section className="card meal" key={i}><div className="row between"><h2>{x.title}</h2>{tick && <button className="eat" aria-pressed={done!.includes(mealKey(x, i))} aria-label={`${x.title}: pojedeno`} onClick={() => tick(mealKey(x, i))}><Icon n="check" s={18} />Pojedeno</button>}</div>{x.dish && <p className="dish">{x.dish}</p>}<ul>{x.foods.map((f, k) => <li key={k}><span><b>{f.name}</b>{f.note && <small>{f.note}</small>}</span><strong>{f.qty}</strong></li>)}</ul>{x.how && <p className="how"><b>Priprava:</b> {x.how}</p>}</section>)}</div></>

const KIND: [RegExp, string][] = [[/zajtrk/i, 'M4 12h16a8 8 0 0 1-16 0ZM9 8c0-2 2-2 2-4M14 8c0-2 2-2 2-4'], [/malica|prigrizek/i, 'M12 8c-2-2-7-1.5-7 4s4 9 7 7.5c3 1.5 7-2 7-7.5s-5-6-7-4ZM12 8c0-2 1-4 3-5'], [/večerja/i, 'M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z'], [/./, 'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-3 1-4 5-4 9h4']]
const nums = (k?: number, p?: number) => [k != null && `${k.toLocaleString('sl-SI')} kcal`, p != null && `${p} g beljakovin`].filter(Boolean).join(' · ')
const mealPic = (title: string) => KIND.find(q => q[0].test(title))![1]
const Pic = ({ d, s, cls }: { d: string; s: number; cls?: string }) => <svg className={cls} viewBox="0 0 24 24" width={s} height={s} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
/** Narisana jed; če je ne pozna, sličica obroka. */
const MealPic = ({ x }: { x: Meal }) => { const art = dishArt(x.dish); return art ? <DishPic art={art} /> : <Pic d={mealPic(x.title)} s={26} cls="mealpic" /> }
/** Oznaka dejavnosti pod datumom: košarka, klet, hribi ali sprehod. */
const ACT: [RegExp, string][] = [[/košark/i, 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM3 12h18M12 3v18M5.6 5.6c3.5 3.5 3.5 9.3 0 12.8M18.4 5.6c-3.5 3.5-3.5 9.3 0 12.8'], [/klet/i, 'M8 12h8M6 7v10M18 7v10M3 9.5v5M21 9.5v5'], [/hrib/i, 'M2 19 9 6l4 7 2-3 7 9ZM7 10l2 1.5 2-1.5'], [/sprehod|počitek/i, 'M8 4c2 0 3 2 3 4.5S10 13 8.5 13 6 11 6 8.5 6 4 8 4ZM7 16h3v2a1.5 1.5 0 0 1-3 0ZM16 7c2 0 2 2 2 4.5S17 16 15.5 16 13 14 13 11.5 14 7 16 7ZM14 19h3v.5a1.5 1.5 0 0 1-3 0Z']]
/** Naslednji neoznačeni obrok današnjega dne za začetni zaslon; samo kadar teče dnevni načrt. */
export function NextMeal({ recs, onOpen }: { recs: Rec[]; onOpen: () => void }) {
  const d = dayKey()
  if (!planDays(recs).some(r => r.date === d)) return null
  const meals: Menu['meals'] = menuOn(recs, d)!.data.meals, eaten: string[] = recs.find(r => r.id === `obroki-${d}`)?.data.done ?? []
  const i = meals.findIndex((x, n) => !eaten.includes(mealKey(x, n))), x = meals[i]
  return <button className="card tip nextmeal" onClick={onOpen}>{!x ? <Icon n="check" s={26} /> : dishArt(x.dish) ? <DishPic art={dishArt(x.dish)!} s={104} /> : <MealPic x={x} />}
    <span>{x ? <><small>Naslednji obrok · {x.title}</small><b>{x.short ?? x.dish ?? x.foods.map(f => f.name).join(', ')}</b>{x.kcal != null && <small>{nums(x.kcal, x.protein)}</small>}{x.when && <small>{x.when}</small>}</> : <><small>Jedilnik</small><b>Vsi obroki so pojedeni</b></>}</span></button>
}
/** Obroki izbranega dne na koledarju; samo za dni iz dnevnega načrta. */
export function DayMeals({ d, recs, onOpen }: { d: string; recs: Rec[]; onOpen: () => void }) {
  if (!planDays(recs).some(r => r.date === d)) return null
  const meals: Meal[] = menuOn(recs, d)!.data.meals, eaten: string[] = recs.find(r => r.id === `obroki-${d}`)?.data.done ?? []
  return <><h3>Obroki</h3><div className="dishes daymeals">{meals.map((x, i) => { const art = dishArt(x.dish); return <div key={i} className="card"><button onClick={onOpen}><span className="photo">{art ? <DishPic art={art} s={196} /> : <MealPic x={x} />}{x.kcal != null && <i>{x.kcal} kcal</i>}</span><small>{x.title}{eaten.includes(mealKey(x, i)) && ' · pojedeno'}</small><b>{x.short ?? x.dish ?? x.foods.map(f => f.name).join(', ')}</b></button></div> })}</div></>
}
/** Kratek pregled dneva: ime jedi, sestavine in priprava se odprejo z dotikom. */
function PlanMeals({ recs, m, done, tick, swap }: { recs: Rec[]; m: Menu; done: string[]; tick?: (k: string) => void; swap: (i: number) => (() => void) | undefined }) {
  const [open, setOpen] = useState<number[]>([]), [pair, setPair] = useState<number[]>([])
  return <div className="brief">{m.meals.map((x, i) => { const k = mealKey(x, i), on = open.includes(i), two = pair.includes(i), change = on && swap(i), art = on && dishArt(x.dish), how = on && x.how ? steps(x.how) : []; return <section className="card" key={i}>
    <div className="briefrow"><button className="briefopen" aria-expanded={on} onClick={() => setOpen(o => o.includes(i) ? o.filter(n => n !== i) : [...o, i])}>{!art && <MealPic x={x} />}
        <span><small className="mealname">{x.title}{x.when && ` · ${x.when}`}</small><b>{x.short ?? x.dish ?? x.foods.map(f => f.name).join(', ')}</b>{x.kcal != null && <small>{nums(x.kcal, x.protein)}</small>}</span></button>
      {tick && <button className="eat round" aria-pressed={done.includes(k)} aria-label={`${x.title}: pojedeno`} onClick={() => tick(k)}><Icon n="check" s={24} /></button>}</div>
    {on && <div className="briefmore">{art && <div className="bigdish"><DishPic art={art} s={116} /></div>}<div className="row between"><p className="full">{x.dish ?? 'Sestavine'}</p><button className="pair" aria-pressed={two} aria-label="Količine za dve osebi" onClick={() => setPair(o => two ? o.filter(n => n !== i) : [...o, i])}>Za 2</button></div>{two && <Share recs={recs} />}<ul>{x.foods.map((f, j) => <li key={j}><span>{f.name}{f.note && <small>{f.note}</small>}</span><strong>{two ? both(f.qty, shareOf(recs)) : f.qty}</strong></li>)}</ul>{how.length > 0 && <div className="prep"><h3>Priprava</h3>{how.length > 1 ? <ol>{how.map(t => <li key={t}>{t}</li>)}</ol> : <p>{how[0]}</p>}</div>}{change && <button className="ghost wide" onClick={change}>Zamenjaj</button>}</div>}</section> })}</div>
}
/** Zamenjava enega obroka za en dan z drugo jedjo iz načrta. */
function SwapSheet({ meal, all, onPick, onClose }: { meal: Meal; all: Meal[]; onPick: (x: Meal) => void; onClose: () => void }) {
  const [view, setView] = useState<{ r: typeof RECIPES[number]; x: Meal }>(), take = (x: Meal) => onPick({ ...x, was: meal.was ?? meal })
  const own = swaps(meal, all).filter(x => x.dish !== meal.was?.dish && !RECIPES.some(r => r.dish === x.dish)), more = recipeSwaps(meal).filter(q => q.r.dish !== meal.was?.dish)
  const name = (x: Meal) => x.short ?? x.dish, diff = (x: Meal) => { const n = x.kcal! - meal.kcal!; return n ? `${n > 0 ? '+' : '−'}${Math.abs(n)} kcal` : 'enako kalorij' }
  if (view) return <Sheet title="Zamenjaj obrok" onClose={onClose}><RecipeView r={view.r} x={view.x} onBack={() => setView(undefined)}><div className="pickbar in"><button className="cta" onClick={() => take(view.x)}>Zamenjaj {name(meal)}<small className="sub">{meal.kcal} → {view.x.kcal} kcal</small></button></div></RecipeView></Sheet>
  return <Sheet title="Zamenjaj obrok" onClose={onClose}><p className="muted">{meal.title} · zdaj {name(meal)}, {meal.kcal} kcal. Zamenjava velja samo za ta dan.</p>
    {meal.was && <button className="ghost wide" onClick={() => onPick(meal.was!)}>Vrni prvotno: {name(meal.was)}</button>}
    {own.length > 0 && more.length > 0 && <h3>Iz tvojega načrta</h3>}<div className="swaps">{own.map(x => <button key={x.dish} className="wrow card" onClick={() => take(x)}><MealPic x={x} /><span><b>{name(x)}</b><small>{nums(x.kcal, x.protein)}</small><small>{diff(x)}{/zvečer|dan prej/i.test(x.how ?? '') && ' · pripravi dan prej'}</small></span></button>)}</div>
    {more.length > 0 && <><h3>Recepti s podobnimi kalorijami</h3><RecipeList items={more} onOpen={setView} /></>}</Sheet>
}
/** Teden načrta: puščici za teden nazaj in naprej ter sedem dni z datumi. */
function PlanWeek({ recs, plan, day, set }: { recs: Rec[]; plan: Rec[]; day: string; set: (d: string) => void }) {
  const shift = (d: string, n: number) => { const x = parseDay(d); x.setDate(x.getDate() + n); return dayKey(x) }
  const monday = (d: string) => shift(d, -((parseDay(d).getDay() + 6) % 7)), start = monday(plan[0].date), mon = monday(day)
  const week = Math.round((+parseDay(mon) - +parseDay(start)) / 6048e5) + 1, total = Math.round((+parseDay(monday(plan.at(-1)!.date)) - +parseDay(start)) / 6048e5) + 1
  const days = Array.from({ length: 7 }, (_, i) => shift(mon, i)), has = new Set(plan.map(r => r.date))
  const go = (n: number) => { const t = shift(day, n * 7); set(has.has(t) ? t : plan.find(r => monday(r.date) === shift(mon, n * 7))!.date) }
  return <><div className="row between weeknav"><button className="icon" aria-label="Prejšnji teden" disabled={week <= 1} onClick={() => go(-1)}>‹</button>
    <div><b>{week}. teden od {total}</b><small>{fmtDay(days[0], { day: 'numeric', month: 'numeric' })} – {fmtDay(days[6], { day: 'numeric', month: 'numeric' })}</small></div>
    <button className="icon" aria-label="Naslednji teden" disabled={week >= total} onClick={() => go(1)}>›</button></div>
    <div className="week">{days.map(d => { const act: string | undefined = has.has(d) ? menuOn(recs, d)?.data.act : undefined, pic = act && ACT.find(q => q[0].test(act))?.[1]; return <button key={d} disabled={!has.has(d)} aria-pressed={d === day} aria-label={[fmtDay(d, { weekday: 'long', day: 'numeric', month: 'long' }), act].filter(Boolean).join(', ')} className={d === dayKey() ? 'today' : ''} onClick={() => set(d)}><small>{fmtDay(d, { weekday: 'short' })}</small><b>{parseDay(d).getDate()}</b>{pic && <Pic d={pic} s={20} />}</button> })}</div></>
}

export function MenuTab({ recs, say, start }: { recs: Rec[]; say: (s: string) => void; /** Dan, izbran na koledarju. */ start?: string }) {
  const { next, old, now: base } = menus(recs), plan = planDays(recs), today = dayKey()
  // Brez načrta ali po njegovem koncu ostane običajni prikaz.
  const [pick, setPick] = useState(start), runs = planOn(plan, base, today), ahead = !runs && plan.length > 0 && plan[0].date > today, daily = runs || (ahead && !!pick)
  const day = daily ? pick ?? (plan.some(r => r.date === today) ? today : plan.find(r => r.date > today)!.date) : today, now = daily ? menuOn(recs, day) : base
  const [edit, setEdit] = useState<{ r?: Rec; text: string }>(), [show, setShow] = useState<Rec>(), [prompt, setPrompt] = useState('')
  const [shop, setShop] = useState(false), eaten = recs.find(r => r.id === `obroki-${day}`)
  const keys = now ? now.data.meals.map(mealKey) as string[] : [], done = keys.filter(k => eaten?.data.done.includes(k))
  const tick = (k: string) => put('eaten', { done: done.includes(k) ? done.filter(x => x !== k) : [...done, k], total: keys.length }, day, `obroki-${day}`)
  const copy = async () => {
    const t = menuPrompt(now?.data, daily ? day : now?.date)
    try { await navigator.clipboard.writeText(t); say('Navodilo je kopirano. Prilepi ga v ChatGPT.') } catch { setPrompt(t) }
  }
  const Other = ({ l, title }: { l: Rec[]; title: string }) => l.length > 0 && <><h2>{title}</h2>{l.map(r => <button key={r.id} className="wrow card" onClick={() => setShow(r)}><span><b>{r.data.title}</b><small>Velja od {slo(r.date)}</small></span><Icon n="next" s={20} /></button>)}</>
  const [more, setMore] = useState(false), meals: Menu['meals'] = now?.data.meals ?? [], kcal = total(meals, 'kcal'), ate = meals.reduce((a, x, i) => a + (done.includes(mealKey(x, i)) ? x.kcal ?? 0 : 0), 0)
  const [swap, setSwap] = useState<number>(), all: Meal[] = plan.flatMap(r => r.data.meals), touch = useRef<[number, number]>(undefined), [dir, setDir] = useState('')
  const choose = (x: Meal) => { put('menu', { ...now!.data, meals: meals.map((y, i) => i === swap ? x : y) }, day, now!.id); setSwap(undefined); say(`Novi obrok: ${x.short ?? x.dish}.`) }
  // Poteg levo ali desno za en dan; rob zaslona je prihranjen za potezo nazaj v telefonu.
  const swipe = (x: number, y: number) => {
    const s = touch.current; touch.current = undefined
    if (!s || Math.abs(x - s[0]) < 60 || Math.abs(x - s[0]) < 2 * Math.abs(y - s[1])) return
    const fwd = x < s[0], t = fwd ? plan.find(r => r.date > day) : plan.filter(r => r.date < day).at(-1)
    if (t) { setDir(fwd ? 'fwd' : 'back'); setPick(t.date) }
  }
  const bar = day <= today && kcal != null
  const until = Math.round((+parseDay(plan[0]?.date ?? today) - +parseDay(today)) / 864e5)
  return <>{!daily && <h1>{now ? now.data.title : 'Jedilnik'}</h1>}
    {daily && now ? <div className="plan" onTouchStart={e => { const t = e.touches[0]; touch.current = e.touches.length === 1 && t.clientX > 24 && t.clientX < innerWidth - 24 ? [t.clientX, t.clientY] : undefined }} onTouchEnd={e => swipe(e.changedTouches[0].clientX, e.changedTouches[0].clientY)} onTouchCancel={() => { touch.current = undefined }}>
      {ahead && <button className="link" onClick={() => setPick(undefined)}>‹ Sedanji jedilnik</button>}
      <PlanWeek recs={recs} plan={plan} day={day} set={d => { setDir(''); setPick(d) }} />
      <div className="row between dayhead"><h1>{fmtDay(day, { weekday: 'long', day: 'numeric', month: 'long' })}</h1><button className="ghost shopmini" aria-label="Nakupovalni seznam" onClick={() => setShop(true)}>Nakup</button></div>
      <p className="muted">{[now.data.act, bar ? `${ate.toLocaleString('sl-SI')} od ${kcal!.toLocaleString('sl-SI')} kcal` : nums(kcal), nums(undefined, total(meals, 'protein'))].filter(Boolean).join(' · ')}{until > 0 && <><br />Jedilnik se začne čez {plural(until, 'dan', 'dneva', 'dni', 'dni')}.</>}{day !== today && plan.some(r => r.date === today) && <> <button className="link" onClick={() => setPick(undefined)}>Na danes</button></>}</p>
      {bar && <div className="eatbar" role="img" aria-label={`Pojedeno ${ate} od ${kcal} kcal`}><div><i style={{ width: `${Math.min(100, ate / kcal! * 100)}%` }} /></div></div>}
      <div key={day} className={dir}><PlanMeals recs={recs} m={now.data} done={done} tick={day <= today ? tick : undefined} swap={i => now.data.plan && (meals[i].was || swaps(meals[i], all).length || recipeSwaps(meals[i]).length) ? () => setSwap(i) : undefined} /></div><button className="ghost wide" onClick={() => setMore(true)}>Spremeni jedilnik</button>{now.data.note && <p className="muted note small">{now.data.note}</p>}</div>
    : now ? <><p className="muted">Velja od {slo(now.date)} · danes {done.length} od {keys.length} obrokov</p><button className="ghost wide shopbtn" onClick={() => setShop(true)}>Nakupovalni seznam</button><View m={now.data} done={done} tick={tick} /></> : <p className="muted">Jedilnika še ni. Prilepi ga iz ChatGPT ali e-pošte.</p>}
    {ahead && !daily && <button className="wrow card" onClick={() => setPick(plan[0].date)}><span><b>{plan[0].data.title}</b><small>Začne se {slo(plan[0].date)}. Poglej jedi in nakup.</small></span><Icon n="next" s={20} /></button>}
    {!daily && <><button className="cta" onClick={() => setEdit({ text: '' })}>Prilepi nov jedilnik</button>
    <div className="row menuacts"><button className="ghost" onClick={() => void copy()}>Kopiraj za ChatGPT</button>{now && <button className="ghost" onClick={() => setEdit({ r: now, text: menuText(now.data, now.date) })}>Uredi</button>}</div></>}
    {swap != null && meals[swap] && <SwapSheet meal={meals[swap]} all={all} onPick={choose} onClose={() => setSwap(undefined)} />}
    {more && now && <Sheet title="Spremeni jedilnik" onClose={() => setMore(false)}><div className="menu">
      <button onClick={() => { setMore(false); setEdit({ r: now, text: menuText(now.data, day) }) }}><span>Uredi ta dan<small className="sub">{fmtDay(day, { weekday: 'long', day: 'numeric', month: 'long' })}</small></span></button>
      <button onClick={() => { setMore(false); void copy() }}><span>Kopiraj za ChatGPT<small className="sub">Jedilnik tega dne in navodilo</small></span></button>
      <button onClick={() => { setMore(false); setEdit({ text: '' }) }}><span>Prilepi nov jedilnik<small className="sub">Za en dan ali od izbranega datuma naprej</small></span></button></div></Sheet>}
    <Other l={next} title="Prihodnji" /><Other l={old} title="Prejšnji" />
    {shop && now && <ShopSheet menu={now} plan={daily ? plan : undefined} recs={recs} say={say} onClose={() => setShop(false)} />}
    {edit && <EditMenu {...edit} plan={plan} onClose={() => setEdit(undefined)} onSave={d => { setEdit(undefined); say(d > dayKey() ? `Jedilnik bo veljal od ${slo(d)}.` : 'Jedilnik je shranjen.') }} />}
    {show && <Sheet title={show.data.title} onClose={() => setShow(undefined)}><p className="muted">Velja od {slo(show.date)}</p><View m={show.data} />
      <button className="ghost" onClick={() => { setEdit({ r: show, text: menuText(show.data, show.date) }); setShow(undefined) }}>Uredi</button>
      <button className="danger" onClick={() => { if (confirm('Izbrišem ta jedilnik?')) { remove(show.id); setShow(undefined) } }}>Izbriši jedilnik</button></Sheet>}
    {prompt && <Sheet title="Navodilo za ChatGPT" onClose={() => setPrompt('')}><p className="muted">Označi in kopiraj besedilo.</p><textarea readOnly rows={12} value={prompt} onFocus={e => e.target.select()} /></Sheet>}</>
}

function EditMenu({ r, plan, text: init, onClose, onSave }: { r?: Rec; plan: Rec[]; text: string; onClose: () => void; onSave: (d: string) => void }) {
  const [text, setText] = useState(init), [ok, setOk] = useState<ReturnType<typeof parseMenu>>(), [err, setErr] = useState('')
  const check = () => {
    try { const p = parseMenu(text); if (!p.menu.meals.length) throw Error('V besedilu ni obrokov. Vsak obrok naj ima naslov, na primer »Obrok 1«, pod njim pa živila.'); setOk(p); setErr('') } catch (e: any) { setErr(e.message) }
  }
  const inPlan = !!ok && plan.length > 0 && ok.date >= plan[0].date && ok.date <= plan.at(-1)!.date
  const saveDay = () => { const p = plan.filter(x => x.date === ok!.date).at(-1); put('menu', { ...ok!.menu, meals: keepInfo(ok!.menu.meals, p?.data.meals), plan: true, ...(p?.data.act && { act: p.data.act }) }, ok!.date, p?.id); onSave(ok!.date) }
  return <Sheet title={ok ? 'Preveri jedilnik' : r ? 'Uredi jedilnik' : 'Nov jedilnik'} onClose={onClose}>
    {ok ? <><h3>{ok.menu.title}</h3><p className="muted">Velja od {slo(ok.date)}</p><View m={ok.menu} />
      {inPlan && <button className="cta" onClick={saveDay}>Shrani samo za {slo(ok.date)}</button>}
      {!(inPlan && r?.data.plan) && <button className={inPlan ? 'ghost wide' : 'cta'} onClick={() => { put('menu', ok.menu, ok.date, r?.data.plan ? undefined : r?.id); onSave(ok.date) }}>{inPlan ? `Zamenjaj vse dni od ${slo(ok.date)}` : 'Shrani'}</button>}<button className="ghost" onClick={() => setOk(undefined)}>Popravi besedilo</button></>
      : <><label>Besedilo jedilnika<textarea rows={14} value={text} onChange={e => setText(e.target.value)} placeholder={'Jedilnik 5\nVelja od: 5. 1. 2027\n\n## Obrok 1\n- Jajca | 100 g | 2 kuhani'} /></label>
        {err && <p className="err" role="alert">{err}</p>}<button className="cta" disabled={!text.trim()} onClick={check}>Preglej</button></>}
  </Sheet>
}

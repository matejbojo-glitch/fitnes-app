import { useEffect, useMemo, useState } from 'react'
import type { Exercise, Program, Section, Workout } from './types'
import { dayKey, nEx } from './logic'
import data from './catalog.json'
import koraki from './koraki.json'
import { Chips, Icon, Sheet } from './ui'

export type Item = { name: string; en: string; group: string; eq: string; second: string; sets: number; reps: string; sec?: number; rest: number; how: string; video?: string; author?: string; wger?: number; yt?: string }
const catalog = data as Item[]
const EQ: Record<string, string> = { BB: 'Palica', DB: 'Ročke', K: 'Kabel', M: 'Naprava', SM: 'Smith naprava', KB: 'Kettlebell', BW: 'Lastna teža', E: 'Elastika', X: 'Drugi pripomočki' }
const GROUPS = [...new Set(catalog.map(x => x.group))]
/** Iskanje ne loči velikih črk in strešic. */
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim()
const byName = new Map(catalog.map(x => [norm(x.name), x]))
export const find = (name: string) => byName.get(norm(name))
export const toExercise = (x: Item): Exercise => ({ name: x.name, sets: x.sets, reps: x.reps, load: x.eq === 'X' ? '' : x.eq, note: '', rest: x.rest, ...(x.sec && { sec: x.sec }) })
const dose = (x: Item) => `${x.sets} × ${x.sec ? x.sec + ' s' : x.reps}`

const files = import.meta.glob<string>('./koraki/*', { eager: true, query: '?url', import: 'default' })
const shots = koraki as Record<string, { file: string; steps: string[] }>
/** Slike po korakih, ki so del aplikacije in delujejo brez povezave. */
export const stepsOf = (x: Item) => shots[x.name]?.steps.map((text, i) => ({ text, src: (b => files[b + '.webp'] ?? files[b + '.svg'])(`./koraki/${shots[x.name].file}-${i + 1}`) }))
/** V brskalniku vnaprej shrani najprej slike vaj iz programa, ostale pa le, če telefon ne varčuje s prenosom podatkov. V aplikaciji za Android so že nameščene. */
export async function saveSteps(mine: string[]) {
  const c = await caches.open('trening-v1'), net = (navigator as { connection?: { type?: string; saveData?: boolean } }).connection
  const own = mine.flatMap(n => { const x = find(n); return (x && stepsOf(x)) ?? [] }).map(s => s.src)
  const done = new Set((await c.keys()).map(r => r.url)), rest = net?.saveData || net?.type === 'cellular' ? [] : Object.values(files)
  const todo = [...new Set([...own, ...rest])].filter(u => !done.has(new URL(u, location.href).href))
  await Promise.all(Array.from({ length: 6 }, async () => { for (let u; (u = todo.shift());) await c.add(u) }))
}
const wger = (x: Item) => <><a href={`https://wger.de/en/exercise/${x.wger}/view/`} target="_blank" rel="noreferrer">wger.de</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a></>
const StepCredit = ({ x }: { x: Item }) => x.video && stepsOf(x)?.[0].src.includes('.webp') ? <p className="credit">Slike: izrezi iz videa, {x.author}, {wger(x)}</p> : null
export function Steps({ x }: { x: Item }) {
  const l = stepsOf(x), [i, setI] = useState(0)
  if (!l) return null
  const go = (d: number) => setI((i + d + l.length) % l.length)
  return <div className="clip koraki1"><div className="shot"><img src={l[i].src} alt={`${x.name}, korak ${i + 1}`} onClick={() => go(1)} />
    <button aria-label="Prejšnja slika" onClick={() => go(-1)}><i>‹</i></button><button aria-label="Naslednja slika" onClick={() => go(1)}><i>›</i></button><span>{i + 1}/{l.length}</span></div>
    <p className="cap" aria-live="polite">{l[i].text}</p><StepCredit x={x} /></div>
}
/** Video; če se v nekaj sekundah ne naloži, pokaže slike. */
export function Media({ x }: { x: Item }) {
  const [st, setSt] = useState(navigator.onLine ? 'čakam' : 'slike'), pics = stepsOf(x)
  useEffect(() => {
    if (st !== 'čakam' || !pics) return
    const t = setTimeout(() => setSt('slike'), 6000)
    if (x.yt) fetch('https://www.youtube-nocookie.com/favicon.ico', { mode: 'no-cors', cache: 'no-store' }).then(() => setSt(s => s === 'čakam' ? 'video' : s), () => setSt('slike'))
    return () => clearTimeout(t)
  }, [st])
  if (!pics) return <Clip x={x} auto />
  if (st === 'slike') return <Steps x={x} />
  return x.yt && st === 'čakam' ? <div className="clip"><div className="wait">Nalagam video …</div></div> : <Clip x={x} auto onReady={() => setSt('video')} onFail={() => setSt('slike')} />
}
/** Video vaje z navedbo avtorja. Z auto se predvaja sam, brez zvoka in v zanki. */
export function Clip({ x, auto, onReady, onFail }: { x: Item; auto?: boolean; onReady?: () => void; onFail?: () => void }) {
  const [fail, setFail] = useState(!navigator.onLine)
  if (!x.video && !x.yt) return null
  return <div className="clip">
    {fail ? <p className="muted">Videa ni mogoče naložiti. Preveri internetno povezavo. <button className="link" onClick={() => setFail(false)}>Poskusi znova</button></p>
      : x.video ? <video controls={!auto} autoPlay={auto} muted loop playsInline preload="metadata" src={`https://wger.de/media/exercise-video/${x.video}#t=0.5`} aria-label={`Video: ${x.name}`} onLoadedData={onReady} onError={() => { setFail(true); onFail?.() }} />
        : <iframe title={`Video: ${x.name}`} src={`https://www.youtube-nocookie.com/embed/${x.yt}?playsinline=1&rel=0&hl=sl&mute=1&loop=1&playlist=${x.yt}${auto ? '&autoplay=1' : ''}`} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin" />}
    <p className="credit">Video: {x.author}, {x.yt ? <a href={`https://www.youtube.com/watch?v=${x.yt}`} target="_blank" rel="noreferrer">odpri na YouTubu</a>
      : wger(x)}</p></div>
}
export function About({ x }: { x: Item }) {
  const steps = stepsOf(x)
  return <div className="about">
    <Clip x={x} />
    <p>{x.how}</p>
    {steps && <><h2>Po korakih</h2><ol className="koraki">{steps.map((s, i) => <li key={i}><img src={s.src} alt="" loading="lazy" /><p><b>{i + 1}.</b> {s.text}</p></li>)}</ol><StepCredit x={x} /></>}
    <p className="muted">{x.group}{x.second && `, pomagajo: ${x.second}`}<br />{EQ[x.eq]} · priporočilo {dose(x)}, počitek {x.rest} s</p>
    <a className="yt" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(x.en + ' proper form')}`} target="_blank" rel="noreferrer">{x.video || x.yt ? 'Več videov na YouTubu' : 'Poišči video na YouTubu'}</a>
  </div>
}

/** Prva slika vaje za kartice in sezname. */
export function Shot({ name }: { name: string }) {
  const x = find(name), src = x && stepsOf(x)?.[0].src
  return src ? <img className="exshot" src={src} alt="" loading="lazy" decoding="async" /> : <i className="exshot" aria-hidden><Icon n="gym" /></i>
}
export function Picker({ picked, onPick, title }: { picked: Item[]; onPick: (l: Item[]) => void; title?: string }) {
  const [q, setQ] = useState(''), [group, setGroup] = useState(''), [eq, setEq] = useState(''), [open, setOpen] = useState<Item>(), [search, setSearch] = useState(false), [filter, setFilter] = useState(false)
  const list = useMemo(() => { const w = norm(q).split(' '); return catalog.filter(x => (!group || x.group === group) && (!eq || x.eq === eq) && w.every(t => norm(`${x.name} ${x.en} ${x.group}`).includes(t))) }, [q, group, eq])
  const has = (x: Item) => picked.some(p => p.name === x.name)
  const toggle = (x: Item) => onPick(has(x) ? picked.filter(p => p.name !== x.name) : [...picked, x])
  const on = [group, EQ[eq]].filter(Boolean), groups = !q.trim() && !on.length
  return <>
    <div className="row between bookhead">{title && <h1>{title}</h1>}<button className="ghost filter" aria-pressed={on.length > 0} onClick={() => setFilter(true)}>Filter{on.length > 0 && ` · ${on.length}`}</button><button className="icon" aria-label="Iskanje" aria-expanded={search} onClick={() => { setSearch(!search); if (search) setQ('') }}><Icon n={search ? 'x' : 'search'} /></button></div>
    {search && <input type="search" autoFocus aria-label="Išči vajo" value={q} onChange={e => setQ(e.target.value)} placeholder="Ime vaje, tudi angleško" />}
    {on.length > 0 && <p className="picked">{on.join(' · ')}<button className="link" onClick={() => { setGroup(''); setEq('') }}>Počisti</button></p>}
    {groups ? <div className="dishes">{GROUPS.map(g => { const l = catalog.filter(x => x.group === g); return <div key={g} className="card"><button onClick={() => { setGroup(g); scrollTo(0, 0) }}><span className="photo shots"><Shot name={l[0].name} /></span><b>{g}</b><small>{nEx(l.length)}</small></button></div> })}</div>
      : <div className="dishes">{list.map(x => <div key={x.name} className="card"><button onClick={() => setOpen(x)}><span className="photo shots"><Shot name={x.name} /></span><b>{x.name}</b><small>{[group ? '' : x.group, EQ[x.eq]].filter(Boolean).join(' · ')}</small></button>
        <button className="heart pick" aria-pressed={has(x)} aria-label={`${has(x) ? 'Odstrani iz izbora' : 'Izberi'}: ${x.name}`} onClick={() => toggle(x)}><Icon n={has(x) ? 'check' : 'plus'} s={22} /></button></div>)}</div>}
    {!list.length && <p className="none">Ni zadetkov. Poskusi s krajšim imenom ali drugo opremo.</p>}
    {filter && <Sheet title="Filter" onClose={() => setFilter(false)}><h3>Mišična skupina</h3><Chips label="Mišična skupina" cls="chips wrap" all={[['', 'Vse'], ...GROUPS.map(g => [g, g] as [string, string])]} on={group} set={setGroup} />
      <h3>Oprema</h3><Chips label="Oprema" cls="chips wrap" all={[['', 'Vsa'], ...Object.entries(EQ)]} on={eq} set={setEq} /><button className="cta" onClick={() => setFilter(false)}>Pokaži ({list.length})</button></Sheet>}
    {open && <Sheet title={open.name} onClose={() => setOpen(undefined)}><About x={open} /><button className="cta" onClick={() => { toggle(open); setOpen(undefined) }}>{has(open) ? 'Odstrani iz izbora' : 'Izberi vajo'}</button></Sheet>}
  </>
}

const minutes = (l: Exercise[]) => Math.max(5, Math.round(l.reduce((a, e) => a + e.sets * ((e.sec ?? (parseInt(/^(\d+) min/.exec(e.reps)?.[1] ?? '') * 60 || 40)) + e.rest), 0) / 300) * 5)
/** Izbrane vaje doda v obstoječ trening ali iz njih naredi novega. */
export function AddTo({ items, program, onDone, onClose }: { items: Item[]; program?: Program; onDone: (p: Program, w: Workout, isNew: boolean) => void; onClose: () => void }) {
  const [title, setTitle] = useState(''), [section, setSection] = useState<Section>('program')
  const ex = items.map(toExercise)
  const create = () => {
    const end = new Date(); end.setDate(end.getDate() + 90)
    const p = program ?? { title: 'Moj program', from: dayKey(), to: dayKey(end), workouts: [] }
    let n = 1; while (p.workouts.some(w => w.id === 'N' + n)) n++
    const w: Workout = { id: 'N' + n, title: title.trim(), section, min: ex.length ? minutes(ex) : 0, focus: [...new Set(items.map(x => x.group))].join(', '), exercises: ex }
    onDone({ ...p, workouts: [...p.workouts, w] }, w, true)
  }
  const add = (w: Workout) => { const x = { ...w, exercises: [...w.exercises, ...ex], min: w.exercises.length || !w.min ? w.min + minutes(ex) : w.min }; onDone({ ...program!, workouts: program!.workouts.map(y => y.id === w.id ? x : y) }, x, false) }
  return <Sheet title={items.length ? `Dodaj: ${nEx(items.length)}` : 'Nov trening'} onClose={onClose}>
    <form onSubmit={e => { e.preventDefault(); if (title.trim()) create() }}>{items.length > 0 && <h3>V nov trening</h3>}
      <label>Ime treninga<input value={title} onChange={e => setTitle(e.target.value)} placeholder="Prsi in triceps" /></label>
      <label>Sklop<select value={section} onChange={e => setSection(e.target.value as Section)}><option value="ogrevanje">Ogrevanje</option><option value="program">Program</option><option value="abs">Trebuh in zaključek</option></select></label>
      <button className="cta" disabled={!title.trim()}>Ustvari trening</button></form>
    {items.length > 0 && program && program.workouts.length > 0 && <><h2>V obstoječ trening</h2><div className="menu">{program.workouts.map(w => <button key={w.id} onClick={() => add(w)}><Icon n="plus" s={20} /><span>{w.title}<small> · {nEx(w.exercises.length)}</small></span></button>)}</div></>}
  </Sheet>
}

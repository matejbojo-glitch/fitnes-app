import { useMemo, useState } from 'react'
import type { Exercise, Program, Section, Workout } from './types'
import { dayKey, nEx } from './logic'
import data from './catalog.json'
import { Icon, Sheet } from './ui'

export type Item = { name: string; en: string; group: string; eq: string; second: string; sets: number; reps: string; sec?: number; rest: number; how: string; video?: string; author?: string; wger?: number }
const catalog = data as Item[]
const EQ: Record<string, string> = { BB: 'Palica', DB: 'Ročke', K: 'Kabel', M: 'Naprava', SM: 'Smith naprava', KB: 'Kettlebell', BW: 'Lastna teža', E: 'Elastika', X: 'Drugi pripomočki' }
const GROUPS = [...new Set(catalog.map(x => x.group))]
/** Iskanje ne loči velikih črk in strešic. */
const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim()
const byName = new Map(catalog.map(x => [norm(x.name), x]))
export const find = (name: string) => byName.get(norm(name))
export const toExercise = (x: Item): Exercise => ({ name: x.name, sets: x.sets, reps: x.reps, load: x.eq === 'X' ? '' : x.eq, note: '', rest: x.rest, ...(x.sec && { sec: x.sec }) })
const dose = (x: Item) => `${x.sets} × ${x.sec ? x.sec + ' s' : x.reps}`

export function About({ x }: { x: Item }) {
  const [fail, setFail] = useState(false)
  return <div className="about">
    {x.video && (fail ? <p className="muted">Videa ni mogoče naložiti. Preveri internetno povezavo.</p>
      : <video controls muted loop playsInline preload="metadata" src={`https://wger.de/media/exercise-video/${x.video}#t=0.5`} aria-label={`Video: ${x.name}`} onError={() => setFail(true)} />)}
    {x.video && <p className="credit">Video: {x.author}, <a href={`https://wger.de/en/exercise/${x.wger}/view/`} target="_blank" rel="noreferrer">wger.de</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a></p>}
    <p>{x.how}</p>
    <p className="muted">{x.group}{x.second && `, pomagajo: ${x.second}`}<br />{EQ[x.eq]} · priporočilo {dose(x)}, počitek {x.rest} s</p>
    <a className="yt" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(x.en + ' proper form')}`} target="_blank" rel="noreferrer">{x.video ? 'Več videov na YouTubu' : 'Poišči video na YouTubu'}</a>
  </div>
}

export function Picker({ picked, onPick }: { picked: Item[]; onPick: (l: Item[]) => void }) {
  const [q, setQ] = useState(''), [group, setGroup] = useState(''), [eq, setEq] = useState(''), [open, setOpen] = useState<Item>()
  const list = useMemo(() => { const w = norm(q).split(' '); return catalog.filter(x => (!group || x.group === group) && (!eq || x.eq === eq) && w.every(t => norm(`${x.name} ${x.en} ${x.group}`).includes(t))) }, [q, group, eq])
  const has = (x: Item) => picked.some(p => p.name === x.name)
  const toggle = (x: Item) => onPick(has(x) ? picked.filter(p => p.name !== x.name) : [...picked, x])
  const tiles = !q.trim() && !group && !eq
  return <>
    <label>Išči<input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Ime vaje, tudi angleško" /></label>
    <div className="filters"><label>Mišična skupina<select value={group} onChange={e => setGroup(e.target.value)}><option value="">Vse</option>{GROUPS.map(g => <option key={g}>{g}</option>)}</select></label>
      <label>Oprema<select value={eq} onChange={e => setEq(e.target.value)}><option value="">Vsa</option>{Object.entries(EQ).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label></div>
    {tiles ? <div className="tiles">{GROUPS.map(g => <button key={g} className="card" onClick={() => setGroup(g)}><b>{g}</b><small>{nEx(catalog.filter(x => x.group === g).length)}</small></button>)}</div>
      : <><div className="row between"><span className="muted">{nEx(list.length)}</span><button className="link" onClick={() => { setQ(''); setGroup(''); setEq('') }}>Vse skupine</button></div>
        {!list.length && <p className="none">Ni zadetkov. Poskusi s krajšim imenom ali drugo opremo.</p>}
        <div className="catlist">{list.map(x => <div className="catrow" key={x.name}><button onClick={() => setOpen(x)}><b>{x.name}</b><small>{[group ? '' : x.group, EQ[x.eq], x.video && 'video'].filter(Boolean).join(' · ')}</small></button>
          <button className="icon pick" aria-pressed={has(x)} aria-label={`${has(x) ? 'Odstrani iz izbora' : 'Izberi'}: ${x.name}`} onClick={() => toggle(x)}><Icon n={has(x) ? 'check' : 'plus'} s={20} /></button></div>)}</div></>}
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

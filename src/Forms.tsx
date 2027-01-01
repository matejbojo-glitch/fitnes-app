import { useState } from 'react'
import type { Exercise, Program, Rec, Workout } from './types'
import { dayKey, fmtDay, num, sessions, show } from './logic'
import { put } from './store'
import { About, find, Picker, toExercise, type Item } from './Catalog'
import { Icon, Line, Sheet } from './ui'

export const BODY: [string, string, string][] = [['weight', 'Teža', 'kg'], ['fat', 'Maščoba', '%'], ['neck', 'Vrat', 'cm'], ['shoulders', 'Ramena', 'cm'], ['chest', 'Prsi', 'cm'], ['waist', 'Pas', 'cm'], ['hips', 'Boki', 'cm'],
  ['bicepL', 'Biceps L', 'cm'], ['bicepR', 'Biceps D', 'cm'], ['forearmL', 'Podlaket L', 'cm'], ['forearmR', 'Podlaket D', 'cm'], ['thighL', 'Stegno L', 'cm'], ['thighR', 'Stegno D', 'cm'], ['calfL', 'Meča L', 'cm'], ['calfR', 'Meča D', 'cm']]
const ACT = ['Tek', 'Hoja', 'Kolesarjenje', 'Veslanje', 'Eliptik', 'Stopnice', 'Plavanje', 'Drugo']
export type LogKind = 'body' | 'water' | 'sleep' | 'cardio'
const T = { body: 'Meritve telesa', water: 'Voda', sleep: 'Spanec', cardio: 'Kardio' }

export function LogForm({ kind, day, onClose }: { kind: LogKind; day: string; onClose: () => void }) {
  const [v, setV] = useState<Record<string, string>>(kind === 'cardio' ? { type: 'Tek' } : {})
  const [date, setDate] = useState(day > dayKey() ? dayKey() : day)
  const f = (k: string, label: string, unit: string) => <label key={k}>{label} ({unit})<input inputMode="decimal" value={v[k] ?? ''} onChange={e => setV({ ...v, [k]: e.target.value })} /></label>
  const entries = Object.entries(v).filter(([k, x]) => k !== 'type' && x.trim())
  const ok = !!date && entries.length > 0 && entries.every(([, x]) => num(x) != null) && (kind !== 'cardio' || !!num(v.min ?? ''))
  const save = () => {
    const d: any = Object.fromEntries(entries.map(([k, x]) => [k, num(x)]))
    put(kind, kind === 'cardio' ? { ...d, type: v.type } : d, date); onClose()
  }
  return <Sheet title={T[kind]} onClose={onClose}><form onSubmit={e => { e.preventDefault(); if (ok) save() }}>
    <label>Datum<input type="date" max={dayKey()} value={date} onChange={e => setDate(e.target.value)} /></label>
    {kind === 'cardio' && <label>Aktivnost<select value={v.type} onChange={e => setV({ ...v, type: e.target.value })}>{ACT.map(x => <option key={x}>{x}</option>)}</select></label>}
    {kind === 'water' && <div className="row">{[200, 300, 500].map(x => <button type="button" className="ghost" key={x} onClick={() => { put('water', { ml: x }, date); onClose() }}>+{x} ml</button>)}</div>}
    <div className="grid2">{kind === 'body' ? BODY.map(([k, l, u]) => f(k, l, u)) : kind === 'water' ? f('ml', 'Druga količina', 'ml') : kind === 'sleep' ? f('hours', 'Trajanje', 'ure') : [f('min', 'Trajanje', 'min'), f('km', 'Razdalja', 'km'), f('kcal', 'Poraba', 'kcal')]}</div>
    <button className="cta" disabled={!ok}>Shrani</button></form></Sheet>
}

export function History({ name, recs, onClose }: { name: string; recs: Rec[]; onClose: () => void }) {
  const list = sessions(recs).map(s => ({ date: s.date, id: s.id, sets: s.data.sets.filter(x => x.ex === name) })).filter(x => x.sets.length)
  const best = [...list].reverse().map(x => Math.max(0, ...x.sets.map(s => s.kg ?? 0))).filter(Boolean)
  const item = find(name)
  return <Sheet title={name} onClose={onClose}>
    {item && <><About x={item} /><h2>Tvoji rezultati</h2></>}
    {list.length === 0 ? <p className="muted">Za to vajo še ni rezultatov. Pokazali se bodo po prvem shranjenem treningu.</p> : <>
      <p className="muted">Najvišja teža po treningih{best.length ? `, rekord ${show(Math.max(...best))} kg` : ''}</p><Line big v={best} />
      {list.slice(0, 20).map(x => <div className="hist" key={x.id}><b>{fmtDay(x.date)}</b><span>{x.sets.map(s => s.sec != null ? `${s.sec} s` : `${s.kg != null ? show(s.kg) + ' kg × ' : ''}${s.reps ?? '–'}`).join(', ')}</span></div>)}</>}
  </Sheet>
}

const blank = (): Exercise => ({ name: '', sets: 3, reps: '10', load: '', note: '', rest: 90 })
export function Editor({ w, program, onSave, onDelete, onClose }: { w: Workout; program: Program; onSave: (w: Workout) => void; onDelete: () => void; onClose: () => void }) {
  const [list, setList] = useState<Exercise[]>(w.exercises)
  const [min, setMin] = useState(w.min), [title, setTitle] = useState(w.title)
  const [picking, setPicking] = useState(false), [picked, setPicked] = useState<Item[]>([])
  const up = (i: number, p: Partial<Exercise>) => setList(list.map((e, k) => k === i ? { ...e, ...p } : e))
  const names = [...new Set(program.workouts.flatMap(x => x.exercises.map(e => e.name)))].sort((a, b) => a.localeCompare(b, 'sl'))
  const int = (s: string) => Math.min(999, Math.max(0, parseInt(s) || 0))
  const move = (i: number) => { const l = [...list];[l[i - 1], l[i]] = [l[i], l[i - 1]]; setList(l) }
  return <Sheet title={`Uredi ${w.title}`} onClose={() => { if (JSON.stringify([list, min, title]) === JSON.stringify([w.exercises, w.min, w.title]) || confirm('Zavržem spremembe?')) onClose() }}>
    {!list.length && <label>Začni s kopijo treninga<select value="" onChange={e => setList(structuredClone(program.workouts.find(x => x.id === e.target.value)?.exercises ?? []))}>
      <option value="">Izberi …</option>{program.workouts.filter(x => x.exercises.length).map(x => <option key={x.id} value={x.id}>{x.title}</option>)}</select></label>}
    <datalist id="names">{names.map(n => <option key={n} value={n} />)}</datalist>
    <label>Ime treninga<input value={title} onChange={e => setTitle(e.target.value)} /></label>
    <label>Trajanje (min)<input inputMode="numeric" value={min || ''} onChange={e => setMin(int(e.target.value))} /></label>
    {list.map((e, i) => <fieldset key={i} className={e.link && i ? 'linked' : ''}><legend>Vaja {i + 1}</legend>
      <label>Ime<input list="names" value={e.name} onChange={x => up(i, { name: x.target.value })} /></label>
      <div className="grid3"><label>Serije<input inputMode="numeric" value={e.sets || ''} onChange={x => up(i, { sets: int(x.target.value) })} /></label>
        {e.sec != null ? <label>Sekunde<input inputMode="numeric" value={e.sec || ''} onChange={x => up(i, { sec: int(x.target.value) })} /></label> : <label>Ponovitve<input value={e.reps} onChange={x => up(i, { reps: x.target.value })} /></label>}
        <label>Počitek (s)<input inputMode="numeric" value={e.rest || ''} placeholder="0" onChange={x => up(i, { rest: int(x.target.value) })} /></label></div>
      {!list[i + 1]?.link && i < list.length - 1 && <label>Počitek do naslednje vaje (s)<input inputMode="numeric" value={e.next ?? ''} placeholder={String(e.rest)} onChange={x => up(i, { next: x.target.value.trim() ? int(x.target.value) : undefined })} /></label>}
      <div className="grid2"><label>Breme<input value={e.load} onChange={x => up(i, { load: x.target.value })} placeholder="BB, DB, M …" /></label><label>Opomba<input value={e.note} onChange={x => up(i, { note: x.target.value })} placeholder="RIR 1-2" /></label></div>
      <div className="row between">{i > 0 ? <label className="check"><input type="checkbox" checked={!!e.link} onChange={x => up(i, { link: x.target.checked })} />Superset s prejšnjo</label> : <span />}
        <span>{i > 0 && <button className="link" onClick={() => move(i)}>Gor</button>}<button className="icon" aria-label={`Odstrani vajo ${i + 1}`} onClick={() => setList(list.filter((_, k) => k !== i))}><Icon n="del" s={20} /></button></span></div>
    </fieldset>)}
    <button className="ghost" onClick={() => setPicking(true)}>Dodaj iz kataloga vaj</button>
    <button className="ghost" onClick={() => setList([...list, blank()])}>Vpiši svojo vajo</button>
    {picking && <Sheet title="Izberi vaje" onClose={() => { setPicking(false); setPicked([]) }}><Picker picked={picked} onPick={setPicked} />
      <div className="pickbar in"><button className="cta" disabled={!picked.length} onClick={() => { setList([...list, ...picked.map(toExercise)]); setPicking(false); setPicked([]) }}>{picked.length ? `Dodaj izbrane (${picked.length})` : 'Izberi vaje'}</button></div></Sheet>}
    <button className="cta" disabled={!title.trim() || list.some(e => !e.name.trim() || !e.sets || e.sec === 0)} onClick={() => onSave({ ...w, min, title: title.trim(), exercises: list.map((e, i) => ({ ...e, name: e.name.trim(), link: i > 0 && !!e.link })) })}>Shrani trening</button>
    <button className="danger" onClick={() => { if (confirm(`Izbrišem trening ${w.title} iz programa? Opravljeni treningi ostanejo.`)) onDelete() }}>Izbriši trening</button>
  </Sheet>
}

import { useEffect, useMemo, useRef, useState } from 'react'
import type { Rec, SetLog, Step, Workout } from './types'
import { fmtSec, lastSet, num, show, steps } from './logic'
import { activeKey, put } from './store'
import { About, find, Media, Steps, stepsOf } from './Catalog'
import { advise, stepOf } from './insights'
import { Icon, Sheet } from './ui'

export type Active = { w: Workout; i: number; start: number; sets: (SetLog & { step: number })[]; phase: 'work' | 'rest'; until: number | null }
export const loadActive = (): Active | null => { try { return JSON.parse(localStorage.getItem(activeKey()) ?? 'null') } catch { return null } }
export const saveActive = (a: Active | null) => a ? localStorage.setItem(activeKey(), JSON.stringify(a)) : localStorage.removeItem(activeKey())
export const begin = (w: Workout): Active => ({ w, i: 0, start: Date.now(), sets: [], phase: 'work', until: null })

let audio: AudioContext | undefined
const unlock = () => { try { audio ??= new AudioContext(); void audio.resume() } catch { /* brez zvoka */ } }
function beep(end = true) {
  navigator.vibrate?.(end ? [200, 100, 200] : 60)
  if (!audio) return
  const o = audio.createOscillator(), g = audio.createGain()
  o.frequency.value = end ? 880 : 520; g.gain.value = .2
  o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + (end ? .35 : .1))
}
const Num = ({ label, value, set, bad, step, from, mode }: { label: string; value: string; set: (s: string) => void; bad: boolean; step: number; from?: number; mode: 'decimal' | 'numeric' }) => {
  const by = (d: number) => set(show(!value.trim() && from ? from : Math.max(0, Math.round(((num(value) ?? 0) + d) * 100) / 100)).replace(/\./g, ''))
  return <div className="num"><label>{label}<input inputMode={mode} value={value} onChange={e => set(e.target.value)} placeholder="–" aria-invalid={bad} /></label>
    <div className="row"><button type="button" className="ghost" aria-label={`${label}: manj`} onClick={() => by(-step)}>−{show(step)}</button><button type="button" className="ghost" aria-label={`${label}: več`} onClick={() => by(step)}>+{show(step)}</button></div></div>
}

export function Player({ init, recs, onExit, onDone }: { init: Active; recs: Rec[]; onExit: () => void; onDone: () => void }) {
  const [a, setA] = useState(init)
  const [now, setNow] = useState(Date.now())
  const list = useMemo(() => steps(a.w.exercises), [a.w])
  const s = list[Math.min(a.i, list.length - 1)], done = a.i >= list.length
  const saved = a.sets.find(x => x.step === a.i)
  const prev = useMemo(() => saved ?? [...a.sets].reverse().find(x => x.ex === s.ex.name && x.kg != null) ?? lastSet(recs, s.ex.name, s.set), [a.i])
  const advice = useMemo(() => advise(recs, a.w.id, s.ex), [a.i])
  // Predlog velja, dokler v tem treningu ne izbereš druge teže.
  const mine = [...a.sets].reverse().find(x => x.ex === s.ex.name && x.kg != null), hint = !saved && advice && (!mine || mine.kg === advice.kg[mine.set - 1]) ? advice.kg[s.set - 1] : undefined
  const [kg, setKg] = useState(''), [reps, setReps] = useState('')
  const upcoming = list[a.i + 1]
  // Teža za naslednjo serijo, prikazana že med počitkom.
  const nextKg = (n: Step) => {
    const own = [...a.sets].reverse().find(x => x.ex === n.ex.name && x.kg != null), adv = advise(recs, a.w.id, n.ex)
    return adv && (!own || own.kg === adv.kg[own.set - 1]) ? adv.kg[n.set - 1] : own?.kg ?? lastSet(recs, n.ex.name, n.set)?.kg
  }
  const finished = useRef(false), [help, setHelp] = useState(false), item = find(s.ex.name)
  const [view, setViewRaw] = useState(() => localStorage.getItem('trening-prikaz') ?? 'video')
  const setView = (v: string) => { const w = v === view ? 'nič' : v; localStorage.setItem('trening-prikaz', w); setViewRaw(w) }
  const hasVideo = !!(item?.video || item?.yt), hasSteps = !!(item && stepsOf(item))

  useEffect(() => { if (!finished.current) saveActive(a) }, [a])
  useEffect(() => {
    const k = hint ?? prev?.kg
    setKg(k != null ? show(k).replace(/\./g, '') : '')
    setReps(saved?.reps != null ? String(saved.reps) : /^\d+$/.test(s.target) ? s.target : prev?.reps != null ? String(prev.reps) : '')
  }, [a.i])
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250)
    let lock: any
    const get = async () => { try { if (!document.hidden) lock = await (navigator as any).wakeLock?.request('screen') } catch { /* ni podprto */ } }
    void get(); document.addEventListener('visibilitychange', get)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', get); void lock?.release() }
  }, [])

  const left = a.until ? Math.max(0, Math.ceil((a.until - now) / 1000)) : 0
  const go = (i: number, x: Partial<Active> = {}) => { setNow(Date.now()); setA(p => ({ ...p, i, phase: 'work', until: null, ...x })) }
  const complete = (log: SetLog) => {
    const sets = [...a.sets.filter(x => x.step !== a.i), { ...log, step: a.i }]
    if (s.rest > 0) { setNow(Date.now()); setA({ ...a, sets, phase: 'rest', until: Date.now() + s.rest * 1000 }) }
    else go(a.i + 1, { sets, until: s.ex.sec && list[a.i + 1]?.ex.sec ? Date.now() + list[a.i + 1].ex.sec! * 1000 : null })
  }
  const next = () => { // po počitku se intervalna vaja začne sama
    const n = list[a.i + 1]
    go(a.i + 1, { until: s.ex.sec && n?.ex.sec ? Date.now() + n.ex.sec * 1000 : null })
  }
  // Zadnje tri sekunde kratek pisk, ob izteku daljši.
  useEffect(() => { if (a.until && left > 0 && left <= 3) beep(false) }, [left, a.until != null])
  useEffect(() => {
    if (!a.until || now < a.until) return
    beep()
    if (a.phase === 'rest') next()
    else complete({ ex: s.ex.name, set: s.set, kg: null, reps: null, sec: s.ex.sec })
  }, [now])

  const finish = () => {
    finished.current = true
    if (a.sets.length) put('session', { workoutId: a.w.id, title: a.w.title, start: a.start, end: Date.now(), sets: a.sets.map(({ step, ...x }) => x) })
    saveActive(null); onDone()
  }
  const cancel = () => { if (confirm('Zavržem ta trening? Vpisane serije ne bodo shranjene.')) { finished.current = true; saveActive(null); onExit() } }
  const vol = a.sets.reduce((t, x) => t + (x.kg ?? 0) * (x.reps ?? 0), 0)
  const badKg = kg.trim() !== '' && num(kg) == null, badReps = reps.trim() !== '' && num(reps) == null

  // Med počitkom se popravek takoj vpiše v pravkar opravljeno serijo.
  const fix = (k: string, r: string) => {
    setKg(k); setReps(r)
    if (a.phase === 'rest' && !(k.trim() && num(k) == null) && !(r.trim() && num(r) == null)) setA(p => ({ ...p, sets: p.sets.map(x => x.step === p.i ? { ...x, kg: num(k), reps: num(r) } : x) }))
  }
  const fields = <><Num label="Teža (kg)" value={kg} set={v => fix(v, reps)} bad={badKg} step={stepOf(s.ex, num(kg) ?? 0)} mode="decimal" />
    <Num label={/kcal/.test(s.target) ? 'Kalorije' : 'Ponovitve'} value={reps} set={v => fix(kg, v)} bad={badReps} step={1} from={parseInt(s.target) || undefined} mode="numeric" /></>

  return <div className="player" onPointerDown={unlock}>
    <header className="top"><button className="icon" aria-label="Nazaj, trening ostane odprt" onClick={onExit}><Icon n="x" /></button>
      <b>{a.w.title}</b><span className="tnum">{fmtSec(Math.floor((now - a.start) / 1000))}</span></header>
    <progress max={list.length} value={a.i} aria-label="Napredek treninga" />
    {done ? <main className="center"><div className="bigcheck"><Icon n="check" s={48} /></div><h1>Trening opravljen</h1>
      <p className="muted">{a.sets.length} od {list.length} serij · {fmtSec(Math.floor((now - a.start) / 1000))}{vol ? ` · ${show(vol)} kg skupaj` : ''}</p>
      <button className="cta" onClick={finish}>{a.sets.length ? 'Shrani trening' : 'Zapri brez shranjevanja'}</button>
      <button className="link" onClick={() => go(list.length - 1)}>Nazaj na zadnjo vajo</button></main>
      : a.phase === 'rest' ? <main className="center"><p className="muted">{s.last ? 'Naslednja vaja čez' : upcoming && upcoming.ex !== s.ex ? 'Zamenjaj vajo' : 'Počitek med serijami'}</p><div className="timer tnum" role="timer">{fmtSec(left)}</div>
        <div className="row"><button className="ghost" onClick={() => setA({ ...a, until: Math.max(Date.now(), a.until! - 15000) })}>−15 s</button><button className="ghost" onClick={() => setA({ ...a, until: a.until! + 15000 })}>+15 s</button></div>
        {upcoming && <div className="card nextup"><small>Sledi</small><b>{upcoming.ex.name}</b><span className="muted">Serija {upcoming.set} od {upcoming.total}{upcoming.target && ` · ${upcoming.target}`}{!upcoming.ex.sec && (k => k ? ` · ${show(k)} kg` : '')(nextKg(upcoming))}</span>{upcoming.ex.note && <span className="muted small">{upcoming.ex.note}</span>}</div>}
        {!s.ex.sec && saved && <div className="fixset"><p className="muted small">Opravljena serija: {s.ex.name}, {s.set} od {s.total}</p><div className="inputs">{fields}</div></div>}
        <button className="cta" onClick={next}>Preskoči počitek</button></main>
        : <main className="center">{s.group && <span className="tag">{s.group}</span>}<h1>{s.ex.name}</h1>
          <p className="muted">{s.ex.sec ? 'Krog' : 'Serija'} {s.set} od {s.total}</p>
          {item && !help && (view === 'video' && hasVideo ? <Media key={item.name} x={item} /> : view !== 'nič' && <Steps key={item.name} x={item} />)}
          {item && <div className="row"><button className="link" onClick={() => setHelp(true)}>Kako se izvaja</button>{hasVideo && <button className="link" aria-pressed={view === 'video'} onClick={() => setView('video')}>Video</button>}{hasSteps && <button className="link" aria-pressed={view === 'slike'} onClick={() => setView('slike')}>Slike</button>}</div>}
          {s.ex.sec ? <><div className="timer tnum" role="timer">{fmtSec(a.until ? left : s.ex.sec)}</div>
            {s.ex.note && <p className="muted">{s.ex.note}</p>}
            {a.until ? <button className="cta" onClick={() => complete({ ex: s.ex.name, set: s.set, kg: null, reps: null, sec: Math.max(0, s.ex.sec! - left) })}>Končaj prej</button>
              : <button className="cta" onClick={() => { setNow(Date.now()); setA({ ...a, until: Date.now() + s.ex.sec! * 1000 }) }}>Začni {s.ex.sec} s</button>}</>
            : <><div className="target">{s.target || 'Po občutku'}</div><p className="muted">{[s.ex.load, s.ex.note].filter(Boolean).join(' · ')}</p>
              <div className="inputs" onKeyDown={e => { if (e.key === 'Enter' && !e.repeat && !badKg && !badReps) complete({ ex: s.ex.name, set: s.set, kg: num(kg), reps: num(reps), goal: s.target }) }}>{fields}</div>
              <p className="muted small">{prev && !saved ? `Nazadnje: ${prev.kg != null ? show(prev.kg) + ' kg × ' : ''}${prev.reps ?? '–'}` : 'Polji lahko pustiš prazni.'}</p>
              {hint != null && advice && <p className={`advice ${advice.dir}`}><b>Predlog: {show(hint)} kg</b> {advice.why}</p>}
              <button className="cta" disabled={badKg || badReps} onClick={() => complete({ ex: s.ex.name, set: s.set, kg: num(kg), reps: num(reps), goal: s.target })}>Serija opravljena</button></>}
        </main>}
    {help && item && <Sheet title={item.name} onClose={() => setHelp(false)}><About key={item.name} x={item} /></Sheet>}
    <footer className="pfoot"><button disabled={a.i === 0} onClick={() => go(a.i - 1)}><Icon n="prev" s={18} />Nazaj</button>
      <button onClick={cancel}>Zavrzi</button>
      {done ? <span /> : <button onClick={() => go(list.length)}>Zaključi</button>}
      <button disabled={done} onClick={() => go(a.i + 1)}>Preskoči<Icon n="next" s={18} /></button></footer>
  </div>
}

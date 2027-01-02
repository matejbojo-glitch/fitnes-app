import { useEffect, useMemo, useState } from 'react'
import type { Program, Rec, Section, Workout } from './types'
import { dayKey, fmtDay, groupLabel, groups, isProgram, isRec, nEx, dueWorkout, parseDay, restText, sessions, show, target, volume } from './logic'
import { loadOwn, OWN_ID, SWEETS_ID } from './recipes'
import { exportAll, live, localRecs, moveLocal, openUser, put, putAll, remove, supabase, sync, useStore } from './store'
import { Icon, Line, Sheet } from './ui'
import { Auth } from './Auth'
import { begin, loadActive, Player, saveActive, type Active } from './Player'
import { AddTo, Picker, Shot, type Item } from './Catalog'
import { useWatchError, WatchSheet } from './WatchSheet'
import { native } from './watch'
import { Install } from './install'
import { ready, UpdateCard, VersionInfo } from './update'
import { pair, typeName, type WatchData } from './watch-data'
import { DayMeals, MenuTab, NextMeal } from './MenuTab'
import { RecipesTab } from './RecipeSheets'
import { adviceKg, advise } from './insights'
import { planDays } from './menu'
import { ReadyCard, WeekCard } from './WeekSheet'
import { CoachBox } from './CoachBox'
import { BODY, Editor, History, LogForm, type LogKind } from './Forms'

export function App() {
  const [uid, setUid] = useState<string | null | undefined>(supabase ? undefined : 'local')
  const [recovery, setRecovery] = useState(false)
  useEffect(() => {
    if (!supabase) return
    const { data } = supabase.auth.onAuthStateChange((ev, s) => { if (ev === 'PASSWORD_RECOVERY') setRecovery(true); setUid(s?.user.id ?? null) })
    return () => data.subscription.unsubscribe()
  }, [])
  const [open, setOpen] = useState<string>()
  useEffect(() => { if (uid) { openUser(uid); setOpen(uid) } }, [uid])
  // Prikazan zaslon pomeni uspešen zagon; brez povezave lahko prijava traja dlje. Ob napaki se časovnik prekine.
  const shown = uid === null || (!!uid && open === uid)
  useEffect(() => { const t = setTimeout(ready, shown ? 1000 : 8000); return () => clearTimeout(t) }, [shown])
  if (uid === undefined) return <div className="auth muted">Nalagam …</div>
  if (!uid || recovery) return <Auth recovery={recovery} onRecovered={() => setRecovery(false)} />
  return open === uid ? <Main key={uid} /> : null
}

type Tab = 'home' | 'cal' | 'gym' | 'list' | 'food' | 'book'
type Modal = { t: 'add' } | { t: 'log'; k: LogKind } | { t: 'profile' } | { t: 'plan'; w: Workout } | { t: 'pick' } | { t: 'edit'; w: Workout } | { t: 'hist'; name: string } | { t: 'session'; r: Rec } | { t: 'addto' } | { t: 'new' } | { t: 'watch' }
const SEC: [Section, string][] = [['ogrevanje', 'Ogrevanje'], ['program', 'Program'], ['abs', 'Trebuh in zaključek']]

function Main() {
  const st = useStore(), recs = useMemo(() => live(st.recs), [st.recs])
  loadOwn(recs.find(r => r.id === SWEETS_ID)?.data.sweets, recs.find(r => r.id === OWN_ID)?.data.recipes)
  const program = recs.find(r => r.kind === 'program')?.data as Program | undefined
  const profile = recs.find(r => r.kind === 'profile')?.data.name as string | undefined
  const [tab, setTab] = useState<Tab>('home'), [day, setDay] = useState(dayKey())
  const [open, setOpen] = useState<string>(), [modal, setModal] = useState<Modal>()
  const [active, setActive] = useState<Active | null>(loadActive), [playing, setPlaying] = useState(false)
  const [old, setOld] = useState(() => localRecs().length)
  const [foodDay, setFoodDay] = useState<string>()
  const [msg, setMsg] = useState(''), [all, setAll] = useState(false)
  const [picked, setPicked] = useState<Item[]>([])
  const watchErr = useWatchError(), pairs = useMemo(() => pair(recs), [recs])
  useEffect(() => { if (msg) { const t = setTimeout(() => setMsg(''), 3500); return () => clearTimeout(t) } }, [msg])
  useEffect(() => { void scrollTo(0, 0) }, [tab, open])
  const close = () => setModal(undefined)
  const w = program?.workouts.find(x => x.id === open)

  const start = (x: Workout) => {
    if (active && !confirm(`Trening ${active.w.title} še ni zaključen. Ga zavržem in začnem novega?`)) return
    const a = begin(x); saveActive(a); setActive(a); setPlaying(true)
  }
  const importFile = async (f?: File) => {
    if (!f) return
    try {
      const x = JSON.parse(await f.text())
      if (isProgram(x)) { if (program && !confirm('Uvoženi program bo zamenjal trenutnega. Nadaljujem?')) return; put('program', x, dayKey(), 'program'); setMsg('Program je uvožen.') }
      else if (Array.isArray(x?.records) && x.records.every(isRec)) {
        const have = new Map(st.recs.map(r => [r.id, r]))
        const add = x.records.filter((r: Rec) => !have.has(r.id) || Date.parse(r.updated_at) > Date.parse(have.get(r.id)!.updated_at))
        putAll(add); setMsg(`Obnovljenih zapisov: ${add.length}`)
      } else throw 0
    } catch { setMsg('Datoteka ni veljaven program ali varnostna kopija.') }
  }
  const Import = ({ cls = 'cta' }) => <label className={cls + ' file'}>Uvozi datoteko<input type="file" accept=".json,application/json" onChange={e => { void importFile(e.target.files?.[0]); e.target.value = '' }} /></label>

  if (playing && active) return <Player init={active} recs={recs} onExit={() => { setActive(loadActive()); setPlaying(false) }}
    onDone={() => { const some = loadActive(); setActive(some); setPlaying(false); setOpen(undefined); setDay(dayKey()); setTab('home') }} />

  const due = program && dueWorkout(program, recs)
  // Za pretekle dni koledar kaže samo opravljeno, za danes in naprej tudi predvideni trening.
  const cal = program && day >= dayKey() ? dueWorkout(program, recs, day) : undefined, calDue = cal?.now ? cal.w : undefined
  const dayView = (d: string) => dayList(d)
  const dayList = (d: string, skip?: string) => <DayList skip={skip} d={d} recs={recs} pairs={pairs} onWorkout={setOpen} onSession={r => setModal({ t: 'session', r })} program={program} />
  const missing = <div className="empty"><h2>Dodaj svoj program</h2><p className="muted">Uvozi datoteko s programom ali varnostno kopijo.</p><Import /><button className="link wide" onClick={() => setModal({ t: 'new' })}>Sestavi svoj trening</button></div>

  return <>
    {w ? <><header className="top"><button className="icon" aria-label="Zapri" onClick={() => setOpen(undefined)}><Icon n="x" /></button>
      <span><button className="icon" aria-label="Uredi trening" onClick={() => setModal({ t: 'edit', w })}><Icon n="edit" /></button><button className="icon" aria-label="Dodaj na koledar" onClick={() => setModal({ t: 'plan', w })}><Icon n="cal" /></button></span></header>
      <main className="page detail"><h1>{w.title}</h1><p className="muted">{w.focus}</p><p className="meta"><Icon n="clock" s={18} />pribl. {w.min} min<Icon n="gym" s={18} />{w.exercises.length ? nEx(w.exercises.length) : 'vaje manjkajo'}</p>
        {!w.exercises.length && <div className="empty"><h2>Vaje še niso vpisane</h2><p className="muted">Vpiši jih ali začni s kopijo podobnega treninga.</p><button className="cta" onClick={() => setModal({ t: 'edit', w })}>Vpiši vaje</button></div>}
        {groups(w.exercises).map((g, i, arr) => <section key={i}><div className={g.length > 1 ? 'group multi' : 'group'}>{g.length > 1 && <h3>{groupLabel(g)}</h3>}
          {g.map((e, k) => <div key={k}><button className="ex" onClick={() => setModal({ t: 'hist', name: e.name })}><Shot name={e.name} /><span><b>{e.name}</b><small>{g.length > 1 && !e.sec ? target(e).replace(/^\d+ × /, '') : target(e)}</small>{(a => a && <small className={`advice ${a.dir}`}>Predlog: {adviceKg(a)}</small>)(advise(recs, w.id, e))}</span></button>
            {k < g.length - 1 && e.rest > 0 && <p className="rest">Počitek {e.rest} s</p>}</div>)}</div>
          {(t => t && <p className="rest">{t}</p>)(restText(g, i < arr.length - 1))}</section>)}</main>
      {w.exercises.length > 0 && <div className="startbar"><button className="cta" onClick={() => active?.w.id === w.id ? setPlaying(true) : start(w)}>{active?.w.id === w.id ? 'Nadaljuj trening' : 'Začni trening'}</button></div>}</>
      : <><header className="top"><b>Moj trening</b><button className="icon" aria-label="Profil" onClick={() => setModal({ t: 'profile' })}><Icon n="user" /></button></header>
        <main className="page">
          {active && <button className="resume" onClick={() => setPlaying(true)}><span><small>Trening v teku</small><b>{active.w.title}</b></span>Nadaljuj</button>}
          <UpdateCard />
          {old > 0 && <div className="card move"><b>Na tej napravi so podatki izpred prijave</b><p className="muted">Zapisov: {old}. Prenesi jih, če so tvoji.</p>
            <button className="cta" onClick={() => { if (moveLocal()) { setOld(0); setMsg('Podatki so v tvojem računu.') } else setMsg('Prenos ni uspel. Podatki so še na napravi.') }}>Prenesi v moj račun</button>
            <button className="link wide" onClick={() => setOld(0)}>Ne zdaj</button></div>}
          {tab === 'home' && <div className="cols"><div><h1>{profile ? `Živjo, ${profile}` : 'Danes'}</h1><Week day={day} set={setDay} recs={recs} />{day !== dayKey() ? dayView(day) : <>
            {due && <WorkTip w={due.w} label={(due.now ? 'Današnji trening' : 'Naslednji trening') + (due.on ? ` · ${due.on}` : '')} onClick={() => setOpen(due.w.id)} />}
            <NextMeal recs={recs} onOpen={() => { setFoodDay(undefined); setTab('food') }} />{!program && missing}
            {dayList(day, due?.now ? due.w.id : '')}<ReadyCard recs={recs} /></>}</div>
            <div><WeekCard recs={recs} program={program} />
            <Progress recs={recs} onLog={k => setModal({ t: 'log', k })} onWatch={() => setModal({ t: 'watch' })} /></div></div>}
          {tab === 'cal' && <div className="cols"><div><Month day={day} set={setDay} recs={recs} /></div><div><h2>{fmtDay(day, { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
            {calDue && <WorkTip w={calDue} label="Trening" onClick={() => setOpen(calDue.id)} />}{dayList(day, calDue?.id ?? (planDays(recs).some(r => r.date === day) ? '' : undefined))}
            <DayMeals d={day} recs={recs} onOpen={() => { setFoodDay(day); setTab('food') }} /></div></div>}
          {tab === 'gym' && (!program ? missing : <><h1>{program.title}</h1><p className="muted">{fmtDay(program.from)} – {fmtDay(program.to, { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            {SEC.map(([s, label]) => { const l = program.workouts.filter(x => x.section === s), full = l.filter(x => x.exercises.length), few = (full.length ? full : l).slice(0, 6); return l.length > 0 && <section key={s}><h2>{label}</h2>
              {s === 'program' ? <><div className="dishes">{(all ? l : few).map(x => <WorkCard key={x.id} w={x} onClick={() => setOpen(x.id)} />)}</div>{l.length > few.length && <button className="link wide" onClick={() => setAll(!all)}>{all ? 'Pokaži manj' : `Pokaži vse (${l.length})`}</button>}</>
                : <div className="dishes">{l.map(x => <WorkCard key={x.id} w={x} onClick={() => setOpen(x.id)} />)}</div>}</section> })}<button className="ghost wide" onClick={() => setModal({ t: 'new' })}>Nov trening</button><CoachBox recs={recs} program={program} say={setMsg} /></>)}
          {tab === 'food' && <MenuTab key={foodDay} recs={recs} say={setMsg} start={foodDay} />}
          {tab === 'book' && <RecipesTab recs={recs} say={setMsg} />}
          {tab === 'list' && <Picker title="Vaje" picked={picked} onPick={setPicked} />}
        </main>
        {tab === 'list' ? picked.length > 0 && <div className="pickbar"><button className="link" onClick={() => setPicked([])}>Počisti</button><button className="cta" onClick={() => setModal({ t: 'addto' })}>Dodaj v trening ({picked.length})</button></div> : tab !== 'food' && tab !== 'book' && <button className="fab" aria-label="Dodaj" onClick={() => setModal({ t: 'add' })}><Icon n="plus" s={28} /></button>}</>}
    <nav className={w && 'sub'}>{([['home', 'Domov'], ['cal', 'Koledar'], ['gym', 'Program'], ['food', 'Jedilnik'], ['book', 'Recepti'], ['list', 'Vaje']] as const).map(([t, l]) => <button key={t} aria-current={tab === t ? 'page' : undefined} onClick={() => { setOpen(undefined); setFoodDay(undefined); setTab(t) }}><Icon n={t} />{l}</button>)}<Install cls="side" /></nav>

    {modal?.t === 'add' && <Sheet title="Dodaj" onClose={close}><div className="menu"><button onClick={() => setModal({ t: 'pick' })}><Icon n="gym" />Trening</button>
      {([['cardio', 'Kardio', 'run'], ['water', 'Voda', 'water'], ['body', 'Meritve', 'body'], ['sleep', 'Spanec', 'moon']] as const).map(([k, l, i]) => <button key={k} onClick={() => setModal({ t: 'log', k })}><Icon n={i} />{l}</button>)}</div></Sheet>}
    {modal?.t === 'pick' && <Sheet title="Izberi trening" onClose={close}>{program ? program.workouts.filter(x => x.exercises.length).map(x => <Row key={x.id} w={x} onClick={() => { close(); setOpen(x.id) }} />) : <p className="muted">Najprej uvozi program na zavihku Program.</p>}</Sheet>}
    {modal?.t === 'log' && <LogForm key={modal.k} kind={modal.k} day={day} onClose={close} />}
    {modal?.t === 'hist' && <History name={modal.name} recs={recs} onClose={close} />}
    {modal?.t === 'plan' && <Plan w={modal.w} onClose={close} onDone={d => { close(); setMsg(`${modal.w.title} je na koledarju: ${fmtDay(d)}.`) }} />}
    {modal?.t === 'edit' && program && <Editor w={modal.w} program={program} onClose={close} onSave={x => { put('program', { ...program, workouts: program.workouts.map(y => y.id === x.id ? x : y) }, dayKey(), 'program'); close(); setMsg('Trening je shranjen.') }}
      onDelete={() => { put('program', { ...program, workouts: program.workouts.filter(y => y.id !== modal.w.id) }, dayKey(), 'program'); close(); setOpen(undefined); setMsg('Trening je izbrisan.') }} />}
    {(modal?.t === 'addto' || modal?.t === 'new') && <AddTo items={modal.t === 'new' ? [] : picked} program={program} onClose={close} onDone={(p, x, isNew) => { put('program', p, dayKey(), 'program'); if (modal.t === 'addto') setPicked([]); close(); setMsg(isNew ? `Trening ${x.title} je ustvarjen.` : `Dodano v ${x.title}.`); if (isNew) { setTab('gym'); setOpen(x.id) } }} />}
    {modal?.t === 'session' && <Sheet title={modal.r.data.title} onClose={close}><p className="muted">{fmtDay(modal.r.date)} · {Math.max(1, Math.round((modal.r.data.end - modal.r.data.start) / 60000))} min{volume(modal.r.data) ? ` · ${show(volume(modal.r.data))} kg skupaj` : ''}</p>
      {pairs.bySession.get(modal.r.id) && <WatchInfo w={pairs.bySession.get(modal.r.id)!} />}
      {[...new Set<string>(modal.r.data.sets.map((s: any) => s.ex))].map(n => <div className="hist" key={n}><b>{n}</b><span>{modal.r.data.sets.filter((s: any) => s.ex === n).map((s: any) => s.sec != null ? `${s.sec} s` : `${s.kg != null ? show(s.kg) + ' kg × ' : ''}${s.reps ?? '–'}`).join(', ')}</span></div>)}
      <button className="danger" onClick={() => { if (confirm('Izbrišem ta trening?')) { remove(modal.r.id); close() } }}>Izbriši trening</button></Sheet>}
    {modal?.t === 'profile' && <Sheet title="Profil" onClose={close}>
      <label>Ime<input defaultValue={profile} onBlur={e => { if (e.target.value.trim() !== (profile ?? '')) put('profile', { name: e.target.value.trim() }, dayKey(), 'profile') }} /></label>
      <p className="muted">{supabase ? `${st.status || 'Usklajujem …'}${st.dirty.length ? ` Čaka zapisov: ${st.dirty.length}.` : ''}` : 'Podatki so samo na tej napravi, ker Supabase še ni povezan.'}</p>
      <button className="ghost" onClick={() => setModal({ t: 'watch' })}>Športna ura</button>
      <VersionInfo /><Install cls="ghost inst" />
      <Import cls="ghost" />{native ? <p className="muted">Varnostno kopijo preneseš v spletni aplikaciji.</p> : <button className="ghost" onClick={() => { const u = URL.createObjectURL(new Blob([JSON.stringify({ records: exportAll() })], { type: 'application/json' })); const a = document.createElement('a'); a.href = u; a.download = `trening-${dayKey()}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000) }}>Prenesi varnostno kopijo</button>}
      {supabase && <><button className="ghost" onClick={() => void sync()}>Uskladi zdaj</button><button className="danger" onClick={() => void supabase!.auth.signOut({ scope: 'local' })}>Odjava</button></>}</Sheet>}
    {modal?.t === 'watch' && <WatchSheet error={watchErr} onClose={close} />}
    <div className={msg ? 'toast on' : 'toast'} role="status">{msg}</div>
  </>
}

/** Slike prvih štirih vaj; pri kratkem treningu ena sama. */
const Shots = ({ w, n = 4 }: { w: Workout; n?: number }) => { const l = [...new Set(w.exercises.map(e => e.name))]; return <>{(l.length < n ? [l[0] ?? ''] : l.slice(0, n)).map(x => <Shot key={x} name={x} />)}</> }
const WorkTip = ({ w, label, onClick }: { w: Workout; label: string; onClick: () => void }) => <button className="card tip work" onClick={onClick}><span className="photo shots"><Shots w={w} n={1} /></span><span><small>{label}</small><b>{w.title}</b><small>{w.min} min · {nEx(w.exercises.length)}</small></span></button>
const WorkCard = ({ w, onClick }: { w: Workout; onClick: () => void }) => <div className="card"><button onClick={onClick}><span className="photo shots"><Shots w={w} /></span><b>{w.title}</b><small>{w.exercises.length ? `${w.min} min · ${nEx(w.exercises.length)}` : 'Vaje še niso vpisane'}</small></button></div>
const Row = ({ w, onClick }: { w: Workout; onClick: () => void }) => <button className="wrow card" onClick={onClick}><Shot name={w.exercises[0]?.name ?? ''} /><span><b>{w.title}</b><small>{w.exercises.length ? `${w.min} min · ${nEx(w.exercises.length)}` : 'Vaje še niso vpisane'}</small></span><Icon n="next" s={20} /></button>

function Week({ day, set, recs }: { day: string; set: (d: string) => void; recs: Rec[] }) {
  const base = new Date(); base.setHours(12, 0, 0, 0)
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(base); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + i); return dayKey(d) })
  return <div className="week">{days.map(d => <button key={d} aria-pressed={d === day} aria-label={fmtDay(d, { weekday: 'long', day: 'numeric', month: 'long' })} className={d === dayKey() ? 'today' : ''} onClick={() => set(d)}><small>{fmtDay(d, { weekday: 'short' })}</small><b>{parseDay(d).getDate()}</b><Dot d={d} recs={recs} /></button>)}</div>
}
const Dot = ({ d, recs }: { d: string; recs: Rec[] }) => <i className={recs.some(r => (r.kind === 'session' || r.kind === 'watch') && r.date === d) ? 'dot done' : recs.some(r => r.kind === 'plan' && r.date === d) ? 'dot plan' : 'dot'} />

function Month({ day, set, recs }: { day: string; set: (d: string) => void; recs: Rec[] }) {
  const [m, setM] = useState(() => { const d = parseDay(day); return new Date(d.getFullYear(), d.getMonth(), 1, 12) })
  const pad = (m.getDay() + 6) % 7, n = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate()
  const move = (k: number) => setM(new Date(m.getFullYear(), m.getMonth() + k, 1, 12))
  return <><div className="row between"><button className="icon" aria-label="Prejšnji mesec" onClick={() => move(-1)}><Icon n="prev" /></button><h1 className="month">{m.toLocaleDateString('sl-SI', { month: 'long', year: 'numeric' })}</h1><button className="icon" aria-label="Naslednji mesec" onClick={() => move(1)}><Icon n="next" /></button></div>
    <div className="cal">{['P', 'T', 'S', 'Č', 'P', 'S', 'N'].map((x, i) => <small key={i}>{x}</small>)}{Array.from({ length: pad }, (_, i) => <span key={'p' + i} />)}
      {Array.from({ length: n }, (_, i) => { const d = dayKey(new Date(m.getFullYear(), m.getMonth(), i + 1, 12)); return <button key={d} aria-pressed={d === day} aria-label={fmtDay(d)} className={d === dayKey() ? 'today' : ''} onClick={() => set(d)}>{i + 1}<Dot d={d} recs={recs} /></button> })}</div></>
}

const watchText = (w: WatchData) => [`${w.min} min`, w.km && `${show(w.km)} km`, w.kcal && `${show(w.kcal)} kcal`, w.hrAvg && `utrip ${w.hrAvg}`, w.hrMax && `najvišji ${w.hrMax}`].filter(Boolean).join(' · ')
const WatchInfo = ({ w }: { w: WatchData }) => <div className="card watchinfo"><b>Z ure: {typeName(w.type)}</b><small>{watchText(w)}</small></div>
const dur = (min: number) => `${Math.floor(min / 60)} h ${Math.round(min % 60)} min`

function DayList({ d, skip, recs, pairs, program, onWorkout, onSession }: { d: string; /** Trening, ki je na začetnem zaslonu že prikazan zgoraj; prazen seznam se takrat ne izpiše. */ skip?: string; recs: Rec[]; pairs: ReturnType<typeof pair>; program?: Program; onWorkout: (id: string) => void; onSession: (r: Rec) => void }) {
  const l = recs.filter(r => r.date === d && ['session', 'plan', 'cardio', 'water', 'sleep', 'body', 'watch', 'day', 'eaten'].includes(r.kind) && (r.kind !== 'eaten' || r.data.done.length > 0) && !pairs.used.has(r.id) && !(skip && r.kind === 'plan' && r.data.workoutId === skip))
    .sort((a, b) => Number(a.kind === 'day') - Number(b.kind === 'day'))
  if (!l.length) return skip != null ? null : <p className="none">Za ta dan ni vnosov.</p>
  const text = (r: Rec): [string, string] => r.kind === 'cardio' ? [r.data.type, [`${show(r.data.min)} min`, r.data.km && `${show(r.data.km)} km`, r.data.kcal && `${show(r.data.kcal)} kcal`].filter(Boolean).join(' · ')]
    : r.kind === 'eaten' ? ['Jedilnik', `Pojedeni obroki: ${r.data.done.length} od ${r.data.total}`]
    : r.kind === 'water' ? ['Voda', `${show(r.data.ml)} ml`] : r.kind === 'watch' ? [typeName(r.data.type), 'Z ure · ' + watchText(r.data)]
    : r.kind === 'sleep' ? ['Spanec', [dur(r.data.hours * 60), r.data.deep && `globok ${dur(r.data.deep)}`, r.data.rem && `REM ${dur(r.data.rem)}`].filter(Boolean).join(' · ')] : ['Meritve', BODY.filter(([k]) => r.data[k] != null).map(([k, n, u]) => `${n} ${show(r.data[k])} ${u}`).join(' · ')]
  return <div className="daylist">{l.map(r => {
    if (r.kind === 'day') return <div key={r.id} className="card item"><span><b>Dnevna aktivnost</b><small>{([['steps', 'korakov', ''], ['km', '', 'km'], ['kcal', 'aktivno', 'kcal'], ['rhr', 'utrip v mirovanju', ''], ['hrAvg', 'povprečni utrip', ''], ['hrv', 'HRV', 'ms'], ['spo2', 'kisik', '%'], ['breath', 'dihanje', '/min'], ['vo2', 'VO2 max', '']] as const).filter(([k]) => r.data[k] != null).map(([k, a, u]) => k === 'steps' ? `${show(r.data[k])} korakov` : `${a} ${show(r.data[k])} ${u}`.trim()).join(' · ')}</small></span></div>
    if (r.kind === 'session') return <button key={r.id} className="card item" onClick={() => onSession(r)}><i className="ok"><Icon n="check" s={18} /></i><span><b>{r.data.title}</b><small>Opravljeno · vpisane serije: {r.data.sets.length}</small>{pairs.bySession.get(r.id) && <small>Ura: {watchText(pairs.bySession.get(r.id)!)}</small>}</span></button>
    const plan = r.kind === 'plan', wk = plan && program?.workouts.find(x => x.id === r.data.workoutId), [t, s] = plan ? [r.data.title, 'Načrtovano'] : text(r)
    return <div key={r.id} className="card item"><button className="grow" disabled={!wk} onClick={() => wk && onWorkout(wk.id)}><b>{t}</b><small>{s}</small></button><button className="icon" aria-label={`Odstrani: ${t}`} onClick={() => { if (plan || confirm(`Izbrišem vnos ${t}?`)) remove(r.id) }}><Icon n="del" s={20} /></button></div>
  })}</div>
}

function Plan({ w, onClose, onDone }: { w: Workout; onClose: () => void; onDone: (d: string) => void }) {
  const [d, setD] = useState(dayKey())
  return <Sheet title={`Načrtuj ${w.title}`} onClose={onClose}><label>Datum<input type="date" min={dayKey()} value={d} onChange={e => setD(e.target.value)} /></label>
    <button className="cta" disabled={!d || d < dayKey()} onClick={() => { put('plan', { workoutId: w.id, title: w.title }, d); onDone(d) }}>Dodaj na koledar</button></Sheet>
}

function Progress({ recs, onLog, onWatch }: { recs: Rec[]; onLog: (k: LogKind) => void; onWatch: () => void }) {
  const by = (k: string) => recs.filter(r => r.kind === k).sort((a, b) => a.date.localeCompare(b.date) || a.updated_at.localeCompare(b.updated_at))
  const body = by('body'), weight = body.filter(r => r.data.weight != null), fat = body.filter(r => r.data.fat != null), sleep = by('sleep')
  const today = by('water').filter(r => r.date === dayKey()).reduce((a, r) => a + r.data.ml, 0)
  const vols = sessions(recs).slice(0, 12).reverse().map(s => volume(s.data)).filter(Boolean)
  const day = by('day'), steps = day.filter(r => r.data.steps != null), rhr = day.filter(r => r.data.rhr != null)
  const C = (label: string, k: LogKind | 'watch', v?: number, unit?: string, sub?: string, line: number[] = []) => <button className="card stat" onClick={() => k === 'watch' ? onWatch() : onLog(k)}><b>{label}</b><small>{sub ?? 'Dodaj prvi vnos'}</small><strong>{v != null ? show(v) : '–'}<em>{v != null && unit}</em></strong><Line v={line} /></button>
  const last = (l: Rec[]) => l[l.length - 1], [all, setAll] = useState(false)
  return <><h2>Napredek</h2><div className="grid2">
    {C('Teža', 'body', last(weight)?.data.weight, 'kg', weight.length ? fmtDay(last(weight).date) : undefined, weight.slice(-20).map(r => r.data.weight))}
    {all && <>{C('Maščoba', 'body', last(fat)?.data.fat, '%', fat.length ? fmtDay(last(fat).date) : undefined, fat.slice(-20).map(r => r.data.fat))}
    </>}{C('Spanec', 'sleep', last(sleep)?.data.hours, 'h', sleep.length ? fmtDay(last(sleep).date) : undefined, sleep.slice(-20).map(r => r.data.hours))}
    {all && <>{C('Voda danes', 'water', today / 1000, 'l', 'Izberi za vnos')}
    {C('Koraki', 'watch', last(steps)?.data.steps, '', steps.length ? fmtDay(last(steps).date) : 'Poveži uro', steps.slice(-20).map(r => r.data.steps))}
    {rhr.length > 0 && C('Utrip v mirovanju', 'watch', last(rhr).data.rhr, '/min', fmtDay(last(rhr).date), rhr.slice(-20).map(r => r.data.rhr))}</>}</div>
    {all && vols.length > 0 && <div className="card stat wide"><b>Dvignjena teža na trening</b><small>Zadnji trening</small><strong>{show(vols[vols.length - 1])}<em>kg</em></strong><Line v={vols} /></div>}<button className="link wide" onClick={() => setAll(!all)}>{all ? 'Pokaži manj' : 'Pokaži vse meritve'}</button></>
}

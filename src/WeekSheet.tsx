import { useMemo, useState } from 'react'
import type { Program, Rec } from './types'
import { plural, show } from './logic'
import { addDays, monday, muscles, NEED, ready, week } from './insights'
import { slo } from './menu'
import { Icon, Sheet } from './ui'

const hm = (min: number) => min >= 60 ? `${Math.floor(min / 60)} h ${Math.round(min % 60)} min` : `${Math.round(min)} min`
const one = (n: number) => show(Math.round(n * 10) / 10)
export function WeekCard({ recs, program }: { recs: Rec[]; program?: Program }) {
  const [open, setOpen] = useState(false), w = useMemo(() => week(recs, monday()), [recs])
  return <><h2>Ta teden</h2><button className="wrow card weekcard" onClick={() => setOpen(true)}><span><b>{plural(w.count, 'aktivnost', 'aktivnosti', 'aktivnosti', 'aktivnosti')} · {hm(w.min)}</b><small>{w.best.length ? `Novi rekordi: ${w.best.length}` : 'Serije po mišicah, rekordi in spanec'}</small></span><Icon n="next" s={20} /></button>
    {open && <WeekSheet recs={recs} program={program} onClose={() => setOpen(false)} />}</>
}
function WeekSheet({ recs, program, onClose }: { recs: Rec[]; program?: Program; onClose: () => void }) {
  const [from, setFrom] = useState(monday), a = useMemo(() => week(recs, from), [recs, from]), b = useMemo(() => week(recs, addDays(from, -7)), [recs, from])
  const m = muscles(a, b, program), max = Math.max(1, ...m.flatMap(x => [x.now, x.was])), zero = m.filter(x => !x.now)
  const rows: [string, string | undefined, string | undefined][] = [['Aktivnosti', String(a.count), String(b.count)], ['Čas vadbe', hm(a.min), hm(b.min)], ['Dvignjeno skupaj', `${show(a.kg)} kg`, `${show(b.kg)} kg`],
    ['Povprečen spanec', a.sleep && hm(a.sleep * 60), b.sleep && hm(b.sleep * 60)] as any, ['Koraki na dan', a.steps && show(Math.round(a.steps)), b.steps && show(Math.round(b.steps))], ['Telesna teža', a.weight && `${one(a.weight)} kg`, b.weight && `${one(b.weight)} kg`], ['Pojedeni obroki', a.meals && `${a.ate} od ${a.meals}`, b.meals && `${b.ate} od ${b.meals}`]]
  return <Sheet title="Tedenski pregled" onClose={onClose}>
    <div className="row between"><button className="icon" aria-label="Prejšnji teden" onClick={() => setFrom(addDays(from, -7))}><Icon n="prev" /></button><b>{slo(from)} – {slo(addDays(from, 6))}</b><button className="icon" aria-label="Naslednji teden" disabled={from >= monday()} onClick={() => setFrom(addDays(from, 7))}><Icon n="next" /></button></div>
    <table className="cmp"><thead><tr><th><span className="sr">Podatek</span></th><th>{from === monday() ? 'Ta teden' : 'Izbrani teden'}</th><th>Teden prej</th></tr></thead><tbody>{rows.filter(([, x, y]) => x || y).map(([l, x, y]) => <tr key={l}><th>{l}</th><td><b>{x || '–'}</b></td><td>{y || '–'}</td></tr>)}</tbody></table>
    {a.best.length > 0 && <><h2>Novi rekordi</h2>{a.best.map(x => <div className="hist" key={x.ex}><b>{x.ex}</b><span>{show(x.kg)} kg, prej {show(x.was)} kg</span></div>)}</>}
    {m.length > 0 && <><h2>Serije po mišicah</h2>{zero.length > 0 && <p>Brez serij: {zero.map(x => x.g.toLowerCase()).join(', ')}.</p>}
      {m.filter(x => x.now || x.was).map(x => <div className="bar" key={x.g}><span>{x.g}</span><i aria-hidden><i style={{ width: `${x.now / max * 100}%` }} /></i><b>{x.now}</b><small>prej {x.was}</small></div>)}
      <p className="muted small">Šteje glavna mišica vaje. Ogrevanje in kardio nista všteta.</p></>}
  </Sheet>
}
export function ReadyCard({ recs }: { recs: Rec[] }) {
  const r = useMemo(() => ready(recs), [recs]); if (!r) return null
  const n = r.low.length, enough = r.facts.length > 0
  return <section className={`card ready${enough && n > 1 ? ' easy' : ''}`}><small>Pripravljenost</small>
    {!enough ? <p>{r.days < NEED ? `Zbiram podatke: ${r.days} od ${NEED} dni.` : 'Za danes še ni podatkov o spanju ali utripu.'}</p>
      : <><b>{n > 1 ? 'Danes raje lažji trening' : 'Običajen trening'}</b><p>{n > 1 ? `Razlog: ${r.low.join(', ')}. Vzemi isto težo in naredi serijo manj.` : n ? `Opozorilo: ${r.low[0]}. Spremljaj počutje.` : 'Vrednosti so blizu tvojega povprečja.'}</p><small>{r.facts.join(' · ')}. Groba ocena, ne zdravstveni nasvet.</small></>}</section>
}

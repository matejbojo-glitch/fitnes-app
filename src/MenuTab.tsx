import { useState } from 'react'
import type { Rec } from './types'
import { dayKey } from './logic'
import { put, remove } from './store'
import { menuPrompt, menus, menuText, parseMenu, slo, type Menu } from './menu'
import { Icon, Sheet } from './ui'

const View = ({ m }: { m: Menu }) => <>{m.note && <p className="muted note">{m.note}</p>}{m.meals.map((x, i) => <section className="card meal" key={i}><h2>{x.title}</h2><ul>{x.foods.map((f, k) => <li key={k}><span><b>{f.name}</b>{f.note && <small>{f.note}</small>}</span><strong>{f.qty}</strong></li>)}</ul></section>)}</>

export function MenuTab({ recs, say }: { recs: Rec[]; say: (s: string) => void }) {
  const { now, next, old } = menus(recs)
  const [edit, setEdit] = useState<{ r?: Rec; text: string }>(), [show, setShow] = useState<Rec>(), [prompt, setPrompt] = useState('')
  const copy = async () => {
    const t = menuPrompt(now?.data, now?.date)
    try { await navigator.clipboard.writeText(t); say('Navodilo je kopirano. Prilepi ga v ChatGPT.') } catch { setPrompt(t) }
  }
  const Other = ({ l, title }: { l: Rec[]; title: string }) => l.length > 0 && <><h2>{title}</h2>{l.map(r => <button key={r.id} className="wrow card" onClick={() => setShow(r)}><span><b>{r.data.title}</b><small>Velja od {slo(r.date)}</small></span><Icon n="next" s={20} /></button>)}</>
  return <><h1>{now ? now.data.title : 'Jedilnik'}</h1>
    {now ? <><p className="muted">Velja od {slo(now.date)}</p><View m={now.data} /></> : <p className="muted">Jedilnika še ni. Prilepi ga iz ChatGPT ali e-pošte.</p>}
    <button className="cta" onClick={() => setEdit({ text: '' })}>Prilepi nov jedilnik</button>
    <div className="row menuacts"><button className="ghost" onClick={() => void copy()}>Kopiraj za ChatGPT</button>{now && <button className="ghost" onClick={() => setEdit({ r: now, text: menuText(now.data, now.date) })}>Uredi</button>}</div>
    <Other l={next} title="Prihodnji" /><Other l={old} title="Prejšnji" />
    {edit && <EditMenu {...edit} onClose={() => setEdit(undefined)} onSave={d => { setEdit(undefined); say(d > dayKey() ? `Jedilnik bo veljal od ${slo(d)}.` : 'Jedilnik je shranjen.') }} />}
    {show && <Sheet title={show.data.title} onClose={() => setShow(undefined)}><p className="muted">Velja od {slo(show.date)}</p><View m={show.data} />
      <button className="ghost" onClick={() => { setEdit({ r: show, text: menuText(show.data, show.date) }); setShow(undefined) }}>Uredi</button>
      <button className="danger" onClick={() => { if (confirm('Izbrišem ta jedilnik?')) { remove(show.id); setShow(undefined) } }}>Izbriši jedilnik</button></Sheet>}
    {prompt && <Sheet title="Navodilo za ChatGPT" onClose={() => setPrompt('')}><p className="muted">Označi in kopiraj besedilo.</p><textarea readOnly rows={12} value={prompt} onFocus={e => e.target.select()} /></Sheet>}</>
}

function EditMenu({ r, text: init, onClose, onSave }: { r?: Rec; text: string; onClose: () => void; onSave: (d: string) => void }) {
  const [text, setText] = useState(init), [ok, setOk] = useState<ReturnType<typeof parseMenu>>(), [err, setErr] = useState('')
  const check = () => {
    try { const p = parseMenu(text); if (!p.menu.meals.length) throw Error('V besedilu ni obrokov. Vsak obrok naj ima naslov, na primer »Obrok 1«, pod njim pa živila.'); setOk(p); setErr('') } catch (e: any) { setErr(e.message) }
  }
  return <Sheet title={ok ? 'Preveri jedilnik' : r ? 'Uredi jedilnik' : 'Nov jedilnik'} onClose={onClose}>
    {ok ? <><h3>{ok.menu.title}</h3><p className="muted">Velja od {slo(ok.date)}</p><View m={ok.menu} />
      <button className="cta" onClick={() => { put('menu', ok.menu, ok.date, r?.id); onSave(ok.date) }}>Shrani</button><button className="ghost" onClick={() => setOk(undefined)}>Popravi besedilo</button></>
      : <><label>Besedilo jedilnika<textarea rows={14} value={text} onChange={e => setText(e.target.value)} placeholder={'Jedilnik 5\nVelja od: 5. 1. 2027\n\n## Obrok 1\n- Jajca | 100 g | 2 kuhani'} /></label>
        {err && <p className="err" role="alert">{err}</p>}<button className="cta" disabled={!text.trim()} onClick={check}>Preglej</button></>}
  </Sheet>
}

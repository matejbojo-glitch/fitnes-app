import { useState } from 'react'
import type { Program, Rec } from './types'
import { dayKey } from './logic'
import { put } from './store'
import { coachText, parseProgram } from './coach'
import { Sheet } from './ui'

export function CoachBox({ recs, program, say }: { recs: Rec[]; program: Program; say: (s: string) => void }) {
  const [raw, setRaw] = useState(''), [open, setOpen] = useState(false), [text, setText] = useState(''), [err, setErr] = useState(''), [ok, setOk] = useState<ReturnType<typeof parseProgram>>()
  const copy = async () => { const t = coachText(recs, program); try { await navigator.clipboard.writeText(t); say('Napredek je kopiran. Prilepi ga v ChatGPT.') } catch { setRaw(t) } }
  const check = () => { try { const p = parseProgram(text, program); if (!p.changes.length) throw Error('V besedilu ni sprememb programa.'); setOk(p); setErr('') } catch (e: any) { setErr(e.message) } }
  const close = () => { setOpen(false); setOk(undefined); setText(''); setErr('') }
  return <><h2>AI-trener</h2><p className="muted">Kopiraj zadnje štiri tedne v ChatGPT in prilepi predlagane spremembe nazaj. Besedilo vsebuje tudi spanec in telesno težo, imena pa ne.</p>
    <button className="ghost wide" onClick={() => void copy()}>Kopiraj moj napredek</button><button className="link wide" onClick={() => setOpen(true)}>Prilepi spremembe programa</button>
    {raw && <Sheet title="Napredek za ChatGPT" onClose={() => setRaw('')}><p className="muted">Označi in kopiraj besedilo.</p><textarea readOnly rows={12} value={raw} onFocus={e => e.target.select()} /></Sheet>}
    {open && <Sheet title={ok ? 'Preveri spremembe' : 'Spremembe programa'} onClose={close}>
      {ok ? <>{ok.changes.map(({ w, notes }) => <section key={w.id}><h3>{w.title}</h3><ul className="steps">{notes.map((n, i) => <li key={i}>{n}</li>)}</ul></section>)}<p className="muted">Drugi treningi ostanejo enaki.</p>
        <button className="cta" onClick={() => { put('program', ok.program, dayKey(), 'program'); close(); say('Program je posodobljen.') }}>Shrani spremembe</button><button className="ghost" onClick={() => setOk(undefined)}>Popravi besedilo</button></>
        : <><label>Odgovor iz ChatGPT<textarea rows={12} value={text} onChange={e => setText(e.target.value)} placeholder={'## A1 | Full Body\n- RDL (BB) | 4 × 10 | 90 s | BB | RIR 1-2'} /></label>{err && <p className="err" role="alert">{err}</p>}<button className="cta" disabled={!text.trim()} onClick={check}>Preglej</button></>}</Sheet>}</>
}

import type { Rec } from './types'
import { useState } from 'react'
import { dayKey, parseDay, plural } from './logic'
import { menuOn, type Menu } from './menu'
import { put } from './store'
import { dept, DEPTS, shopping } from './shop'
import { Share, shareOf } from './two'
import { Sheet } from './ui'

const nDays = (n: number) => plural(n, 'dan', 'dneva', 'dnevi', 'dni')
/** Pri načrtu po dnevih sešteje živila za dejanske dni od izbranega datuma. */
export function ShopSheet({ menu, plan, recs, say, onClose }: { menu: Rec; plan?: Rec[]; recs: Rec[]; say: (s: string) => void; onClose: () => void }) {
  const saved = recs.find(r => r.id === 'nakup')?.data, days: number = saved?.days ?? 7, two: boolean = !!saved?.two, [raw, setRaw] = useState('')
  const first = plan && (plan.find(r => r.date >= dayKey())?.date ?? dayKey()), from: string = plan && saved?.from >= first! ? saved.from : first ?? dayKey(), id = plan ? 'dni' : menu.id
  const dates = Array.from({ length: days }, (_, i) => { const d = parseDay(from); d.setDate(d.getDate() + i); return dayKey(d) })
  const list = shopping(plan ? dates.flatMap(d => { const m = menuOn(recs, d); return m && (m.data.plan || d <= plan.at(-1)!.date) ? [m.data as Menu] : [] }) : Array<Menu>(days).fill(menu.data), two ? shareOf(recs) : 0)
  const done = saved?.menu === id && (!plan || saved.from === from) ? list.filter(x => saved.done.includes(x.key)).map(x => x.key) : []
  const parts = DEPTS.map(n => [n, list.filter(x => dept(x.name) === n)] as const).filter(p => p[1].length)
  const save = (d: number, l: string[], f = from, t = two) => put('shop', { menu: id, days: d, done: l, two: t, ...(plan && { from: f }) }, dayKey(), 'nakup')
  const copy = async () => {
    const t = [`Nakup za ${nDays(days)}${two ? ', dve osebi' : ''}`, ...parts.flatMap(([n, l]) => { const t = l.filter(x => !done.includes(x.key)); return t.length ? ['', n, ...t.map(x => `- ${[x.name, x.qty].filter(Boolean).join(': ')}`)] : [] })].join('\n')
    try { await navigator.clipboard.writeText(t); say('Seznam je kopiran.'); onClose() } catch { setRaw(t) }
  }
  return <Sheet title="Nakupovalni seznam" onClose={onClose}>
    {plan && <label>Od dne<input type="date" min={first} max={plan.at(-1)!.date} value={from} onChange={e => { if (e.target.value >= first! && e.target.value <= plan.at(-1)!.date) save(days, [], e.target.value) }} /></label>}
    <label>Za koliko dni<select value={days} onChange={e => save(+e.target.value, [])}>{Array.from({ length: 14 }, (_, i) => <option key={i} value={i + 1}>{nDays(i + 1)}</option>)}</select></label>
    <div className="row between"><b>Količine za dve osebi</b><button className="pair" aria-pressed={two} aria-label="Količine za dve osebi" onClick={() => save(days, [], from, !two)}>Za 2</button></div>{two && <Share recs={recs} />}
    <p className="muted">V košarici: {done.length} od {list.length}</p>
    {parts.map(([n, l]) => <section key={n}><h3 className="dept">{n}<small>{l.filter(x => done.includes(x.key)).length} od {l.length}</small></h3><ul className="buy">{l.map(x => <li key={x.key}><label><input type="checkbox" checked={done.includes(x.key)} onChange={() => save(days, done.includes(x.key) ? done.filter(k => k !== x.key) : [...done, x.key])} /><span><b>{x.name}</b>{x.note && <small>{x.note}</small>}</span><strong>{x.qty || 'po želji'}</strong></label></li>)}</ul></section>)}
    {raw && <textarea readOnly rows={8} value={raw} onFocus={e => e.target.select()} aria-label="Seznam za kopiranje" />}
    <button className="cta" onClick={() => void copy()}>Kopiraj, kar še manjka</button>
    {done.length > 0 && <button className="ghost" onClick={() => save(days, [])}>Počisti kljukice</button>}</Sheet>
}

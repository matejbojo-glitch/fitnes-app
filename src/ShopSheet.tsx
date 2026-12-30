import type { Rec } from './types'
import { useState } from 'react'
import { dayKey, plural } from './logic'
import { put } from './store'
import { shopping } from './shop'
import { Sheet } from './ui'

const nDays = (n: number) => plural(n, 'dan', 'dneva', 'dnevi', 'dni')
export function ShopSheet({ menu, recs, say, onClose }: { menu: Rec; recs: Rec[]; say: (s: string) => void; onClose: () => void }) {
  const saved = recs.find(r => r.id === 'nakup')?.data, days: number = saved?.days ?? 7, [raw, setRaw] = useState('')
  const list = shopping(menu.data, days), done = saved?.menu === menu.id ? list.filter(x => saved.done.includes(x.key)).map(x => x.key) : []
  const save = (d: number, l: string[]) => put('shop', { menu: menu.id, days: d, done: l }, dayKey(), 'nakup')
  const copy = async () => {
    const t = [`Nakup za ${nDays(days)}`, ...list.filter(x => !done.includes(x.key)).map(x => `- ${[x.name, x.qty].filter(Boolean).join(': ')}`)].join('\n')
    try { await navigator.clipboard.writeText(t); say('Seznam je kopiran.'); onClose() } catch { setRaw(t) }
  }
  return <Sheet title="Nakupovalni seznam" onClose={onClose}>
    <label>Za koliko dni<select value={days} onChange={e => save(+e.target.value, [])}>{Array.from({ length: 14 }, (_, i) => <option key={i} value={i + 1}>{nDays(i + 1)}</option>)}</select></label>
    <p className="muted">V košarici: {done.length} od {list.length}</p>
    <ul className="buy">{list.map(x => <li key={x.key}><label><input type="checkbox" checked={done.includes(x.key)} onChange={() => save(days, done.includes(x.key) ? done.filter(k => k !== x.key) : [...done, x.key])} /><span><b>{x.name}</b>{x.note && <small>{x.note}</small>}</span><strong>{x.qty || 'po želji'}</strong></label></li>)}</ul>
    {raw && <textarea readOnly rows={8} value={raw} onFocus={e => e.target.select()} aria-label="Seznam za kopiranje" />}
    <button className="cta" onClick={() => void copy()}>Kopiraj, kar še manjka</button>
    {done.length > 0 && <button className="ghost" onClick={() => save(days, [])}>Počisti kljukice</button>}</Sheet>
}

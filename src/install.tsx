import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Icon, Sheet } from './ui'
import { native } from './watch'

// Računalnik prepoznamo po miški; telefon z Androidom ima svojo aplikacijo.
const desktop = !native && matchMedia('(hover:hover) and (pointer:fine)').matches
const alone = matchMedia('(display-mode:standalone)').matches
let ask: any
if (desktop) {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e })
  addEventListener('appinstalled', () => { ask = undefined })
}
const ua = navigator.userAgent
const STEPS = /Edg\//.test(ua) ? ['Zgoraj desno odpri meni … (Nastavitve in drugo).', 'Izberi Več orodij, Aplikacije in Namesti to spletno mesto kot aplikacijo.', 'Potrdi z Namesti in označi Ustvari bližnjico na namizju.']
  : /Chrome\//.test(ua) ? ['Zgoraj desno odpri meni ⋮.', 'Izberi Predvajanje, shranjevanje in deljenje, nato Namesti stran kot aplikacijo.', 'Potrdi z Namesti.']
  : /Safari\//.test(ua) ? ['V menijski vrstici izberi Datoteka.', 'Izberi Dodaj v Dock in potrdi.']
  : ['Odpri to stran v brskalniku Chrome ali Edge.', 'Prijavi se in znova izberi Namesti na namizje.']
/** Namestitev na računalnik: vprašanje brskalnika (Chrome, Edge), drugod koraki. */
export function Install({ cls }: { cls: string }) {
  const [done, setDone] = useState(false), [help, setHelp] = useState(false)
  useEffect(() => { const f = () => setDone(true); addEventListener('appinstalled', f); return () => removeEventListener('appinstalled', f) }, [])
  if (!desktop || alone || done) return null
  return <><button className={cls} onClick={() => { const e = ask; ask = undefined; if (e) void e.prompt(); else setHelp(true) }}><Icon n="down" />Namesti na namizje</button>
    {help && createPortal(<Sheet title="Namesti na namizje" onClose={() => setHelp(false)}><p>Aplikacija dobi svojo ikono in okno.</p><ol className="steps">{STEPS.map(x => <li key={x}>{x}</li>)}</ol><p className="muted">Če je že nameščena, jo odpri z namizja ali v meniju Start.</p></Sheet>, document.body)}</>
}

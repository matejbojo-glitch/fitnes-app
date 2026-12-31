import { useEffect, useState } from 'react'
import { native } from './watch'

// Računalnik prepoznamo po miški; telefon z Androidom ima svojo aplikacijo.
const desktop = !native && matchMedia('(hover:hover) and (pointer:fine)').matches
const alone = matchMedia('(display-mode:standalone)').matches
let ask: any
if (desktop) {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; dispatchEvent(new Event('namestitev')) })
  addEventListener('appinstalled', () => { ask = undefined; dispatchEvent(new Event('namestitev')) })
}
/** Namestitev spletne aplikacije na računalnik (Chrome, Edge); drugod pokaže pot v brskalniku. */
export function InstallInfo() {
  const [can, set] = useState(!!ask)
  useEffect(() => { const f = () => set(!!ask); addEventListener('namestitev', f); return () => removeEventListener('namestitev', f) }, [])
  if (!desktop || alone) return null
  return can ? <button className="ghost" onClick={() => { const e = ask; ask = undefined; set(false); void e.prompt() }}>Namesti na računalnik</button>
    : <p className="muted">Aplikacijo lahko namestiš tudi na računalnik: v meniju brskalnika Chrome ali Edge, na Macu pa v Safariju z ukazom Dodaj v Dock.</p>
}

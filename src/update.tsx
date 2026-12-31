import { registerPlugin } from '@capacitor/core'
import { App as Native } from '@capacitor/app'
import { useEffect, useState } from 'react'
import { pick, type State } from './release'
import { APK, native } from './watch'

const Plugin = registerPlugin<{ state(): Promise<State>; ready(): Promise<void>; apply(): Promise<void>; download(x: { version: number; url: string; sha256: string }): Promise<void> }>('Posodobitve')
type Result = 'none' | 'bad' | 'apk' | 'web'
let last = 0, running: Promise<Result> | undefined, result: Result = 'none'

/** Potrdi, da se je vsebina pravilno zagnala; brez potrditve se telefon vrne na prejšnjo. */
export const ready = () => { if (native) void Plugin.ready().catch(() => {}) }
function check(): Promise<Result> {
  return running ??= (async () => {
    const res = await fetch('https://api.github.com/repos/matejbojo-glitch/fitnes-app/releases/latest', { cache: 'no-store' })
    if (!res.ok) throw Error('Preverjanje ni uspelo')
    const s = await Plugin.state(), f = pick(await res.json(), s)
    if (f.t === 'web' && s.next !== f.version) await Plugin.download({ version: f.version, url: f.url, sha256: f.sha256 })
    last = Date.now(); result = f.t; window.dispatchEvent(new Event('posodobitev'))
    return f.t
  })().finally(() => { running = undefined })
}
if (native) void Native.addListener('resume', () => { if (Date.now() - last > 36e5) void check().catch(() => {}) })

export function UpdateCard() {
  const [r, set] = useState(result)
  useEffect(() => { if (!native) return; const f = () => set(result); addEventListener('posodobitev', f); if (!last) void check().catch(() => {}); return () => removeEventListener('posodobitev', f) }, [])
  return r === 'apk' ? <a className="resume" href={APK}><span><small>Moj trening za Android</small><b>Na voljo je nova različica</b></span>Prenesi</a>
    : r === 'web' ? <button className="resume" onClick={() => void Plugin.apply()}><span><small>Začne veljati ob naslednjem zagonu</small><b>Posodobitev je pripravljena</b></span>Uporabi</button> : null
}
const TEXT: Record<Result, string> = { none: 'Imaš zadnjo različico.', web: 'Posodobitev je prenesena. Začne veljati ob naslednjem zagonu.', apk: 'Na voljo je nova različica. Preneseš jo na začetnem zaslonu.', bad: 'Zadnja posodobitev se ni pravilno zagnala, zato ostaja prejšnja.' }
export function VersionInfo() {
  const [v, setV] = useState<number>(), [msg, setMsg] = useState('')
  useEffect(() => { if (native) void Plugin.state().then(s => setV(s.current), () => {}) }, [])
  if (!native) return null
  return <><button className="ghost" onClick={() => { setMsg('Preverjam …'); check().then(r => setMsg(TEXT[r]), () => setMsg('Preverjanje ni uspelo. Poskusi znova pozneje.')) }}>Preveri posodobitve</button><p className="muted" role="status">{v ? `Različica 1.${v}. ` : ''}{msg}</p></>
}

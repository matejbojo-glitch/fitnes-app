import { useEffect, useState } from 'react'
import { APK, connect, disconnect, native, openSettings, pull, watchState } from './watch'
import { Sheet } from './ui'

const when = (t: number) => new Date(t).toLocaleString('sl-SI', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
export function useWatchError() {
  const [err, setErr] = useState('')
  useEffect(() => { const go = () => void pull().then(() => setErr(''), e => setErr(String(e?.message ?? e))); go(); const t = setInterval(go, 300000); return () => clearInterval(t) }, [])
  return err
}
export function WatchSheet({ error, onClose }: { error: string; onClose: () => void }) {
  const [s, setS] = useState(watchState), [busy, setBusy] = useState(false), [msg, setMsg] = useState('')
  useEffect(() => { const f = () => setS(watchState()); window.addEventListener('ura', f); return () => window.removeEventListener('ura', f) }, [])
  const run = async (f: () => Promise<number>) => {
    setBusy(true); setMsg('Prenašam podatke …')
    try { const n = await f(); setMsg(n ? `Preneseno. Novih ali posodobljenih zapisov: ${n}.` : 'Ni novih podatkov.') } catch (e: any) { setMsg(String(e?.message ?? e)) }
    setBusy(false)
  }
  return <Sheet title="Športna ura" onClose={onClose}>
    {native ? <>
      <p>{s.on ? 'Povezano s Health Connectom.' : 'Aplikacija bere podatke, ki jih ura shrani v Health Connect: treninge, utrip, spanec, korake, kalorije in težo. Ničesar ne spreminja.'}</p>
      {s.on && s.last && <p className="muted">Zadnji prenos: {when(s.last)}{s.denied ? `. Brez dovoljenja za ${s.denied} vrst podatkov.` : '.'}</p>}
      <p role="status">{msg || error}</p>
      {s.on ? <><button className="cta" disabled={busy} onClick={() => void run(() => pull(true))}>Prenesi zdaj</button><button className="ghost" disabled={busy} onClick={() => void run(connect)}>Znova izberi dovoljenja</button></>
        : <button className="cta" disabled={busy} onClick={() => void run(connect)}>Poveži s Health Connectom</button>}
      <button className="ghost" onClick={() => void openSettings()}>Nastavitve Health Connecta</button>
      <h3>Garmin</h3><p className="muted">V aplikaciji Garmin Connect vklopi deljenje s Health Connectom. Prenesejo se podatki, ki jih ura zabeleži po vklopu.</p>
      <h3>Druge ure</h3><p className="muted">Samsung, Fitbit, Withings, Oura in drugi: v njihovi aplikaciji vklopi deljenje s Health Connectom.</p>
      {s.on && <button className="danger" onClick={() => { disconnect(); setMsg('Prenos je izklopljen. Že preneseni podatki ostanejo.') }}>Izklopi prenos</button>}</>
      : <><p>Podatke ure prenaša aplikacija za Android. Tu jih vidiš, ko jih telefon shrani v tvoj račun.</p>
        <a className="cta" href={APK}>Prenesi za Android</a>
        <ol className="steps"><li>Prenesi in odpri datoteko na telefonu ter dovoli namestitev iz brskalnika.</li><li>Prijavi se z istim računom kot tukaj.</li><li>Odpri Profil, Športna ura in izberi Poveži s Health Connectom.</li></ol>
        <p className="muted">Potrebuješ Android 9 ali novejši, za Garmin Android 14. Na iPhonu prenos ni na voljo.</p></>}
  </Sheet>
}

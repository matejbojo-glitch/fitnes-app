import { useEffect, useState } from 'react'
import { slo } from './menu'
import { putAll, state } from './store'
import { APK, history, connect, disconnect, native, openSettings, pull, watchState } from './watch'
import { Sheet } from './ui'

const when = (t: number) => new Date(t).toLocaleString('sl-SI', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
export function useWatchError() {
  const [err, setErr] = useState('')
  useEffect(() => { const go = () => void pull().then(() => setErr(''), e => setErr(String(e?.message ?? e))); go(); const t = setInterval(go, 300000); return () => clearInterval(t) }, [])
  return err
}
function Old({ on, busy, run }: { on: boolean; busy: boolean; run: (f: () => Promise<number>) => Promise<void> }) {
  const [msg, setMsg] = useState('')
  const load = async (l: File[]) => {
    if (!l.length) return
    setMsg('Berem datoteke …')
    try {
      const { merge, readFiles } = await import('./import')
      const d = await readFiles(l.map(f => ({ name: f.name, blob: f }))), w = d.filter(x => x.kind === 'watch').map(x => x.date).sort()
      if (!d.length) throw Error('V izbranih datotekah ni treningov. Izberi ZIP iz Garmina ali datoteko com.samsung.shealth.exercise iz Samsung Healtha.')
      const recs = merge(state().recs, d), n = recs.filter(x => x.kind === 'watch').length
      const all = `Najdeni treningi: ${w.length}${w.length ? `, od ${slo(w[0])} do ${slo(w.at(-1)!)}` : ''}.`
      if (!recs.length) return setMsg(all + ' Vsi so že v aplikaciji.')
      if (!confirm(`${all}\nNovi ali dopolnjeni treningi: ${n}${recs.length > n ? `\nDnevi in noči s podatki: ${recs.length - n}` : ''}\n\nUvozim?`)) return setMsg('Uvoz je preklican.')
      putAll(recs); setMsg(`Uvoženo. Novi ali dopolnjeni treningi: ${n}${recs.length > n ? `, dnevi in noči: ${recs.length - n}` : ''}.`)
    } catch (e: any) { setMsg(String(e?.message ?? e)) }
  }
  return <><h2>Stari treningi</h2>
    <details><summary>Garmin</summary><ol className="steps"><li>Odpri <a href="https://www.garmin.com/account/datamanagement/" target="_blank" rel="noreferrer">upravljanje podatkov Garmin</a>, izberi izvoz podatkov in oddaj zahtevo.</li><li>Ko dobiš e-pošto, prenesi datoteko ZIP.</li><li>Izberi jo tukaj. Ni je treba razpakirati.</li></ol></details>
    <details><summary>Samsung Health</summary><ol className="steps"><li>V aplikaciji odpri ⋮, Nastavitve in Prenos osebnih podatkov.</li><li>Datoteke so v mapi Prenosi, Samsung Health.</li><li>Izberi datoteko <b className="any">com.samsung.shealth.exercise.</b> z datumom na koncu, ne tistih z dodatno besedo.</li></ol></details>
    <label className="ghost file">Izberi datoteke<input type="file" multiple onChange={e => { void load([...e.target.files ?? []]); e.target.value = '' }} /></label>
    <p role="status" className="old">{msg}</p>
    {on && <button className="ghost" disabled={busy} onClick={() => void run(history)}>Poišči stare v Health Connectu</button>}</>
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
      <Old on={s.on} busy={busy} run={run} />
      {s.on && <button className="danger" onClick={() => { disconnect(); setMsg('Prenos je izklopljen. Že preneseni podatki ostanejo.') }}>Izklopi prenos</button>}</>
      : <><p>Podatke ure prenaša aplikacija za Android. Tu jih vidiš, ko jih telefon shrani v tvoj račun.</p>
        <a className="cta" href={APK}>Prenesi za Android</a>
        <ol className="steps"><li>Prenesi in odpri datoteko na telefonu ter dovoli namestitev iz brskalnika.</li><li>Prijavi se z istim računom kot tukaj.</li><li>Odpri Profil, Športna ura in izberi Poveži s Health Connectom.</li></ol>
        <p className="muted">Potrebuješ Android 9 ali novejši, za Garmin Android 14. Na iPhonu prenos ni na voljo.</p><Old on={false} busy={busy} run={run} /></>}
  </Sheet>
}

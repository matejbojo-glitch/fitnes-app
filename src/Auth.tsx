import { useState } from 'react'
import { supabase } from './store'
import { Install } from './install'
import { native, WEB } from './watch'

export function Auth({ recovery, onRecovered }: { recovery: boolean; onRecovered: () => void }) {
  const [mode, setMode] = useState<'in' | 'up' | 'reset'>('in')
  const [email, setEmail] = useState(''), [pw, setPw] = useState(''), [msg, setMsg] = useState(''), [busy, setBusy] = useState(false)
  const m = recovery ? 'new' : mode
  const submit = async () => {
    setBusy(true); setMsg('')
    const a = supabase!.auth, back = native ? WEB : location.origin + location.pathname
    try {
      const { data, error }: any = m === 'new' ? await a.updateUser({ password: pw }) : m === 'in' ? await a.signInWithPassword({ email, password: pw })
        : m === 'up' ? await a.signUp({ email, password: pw, options: { emailRedirectTo: back } }) : await a.resetPasswordForEmail(email, { redirectTo: back })
      if (error) setMsg(error.code === 'invalid_credentials' ? 'E-pošta ali geslo ni pravilno.' : error.code === 'email_not_confirmed' ? 'Najprej potrdi e-pošto s povezavo v sporočilu.' : error.code === 'weak_password' ? 'Geslo je prešibko. Izberi daljše.' : 'Ni uspelo: ' + error.message)
      else if (m === 'new') onRecovered()
      else if (m === 'reset') setMsg('Če račun obstaja, smo poslali povezavo za novo geslo.')
      else if (m === 'up' && !data.session) setMsg(native ? 'Potrdi račun s povezavo v e-pošti, nato se prijavi tukaj.' : 'Preveri e-pošto in potrdi račun.')
    } catch { setMsg('Ni povezave. Poskusi znova.') }
    setBusy(false)
  }
  return <main className="auth"><img src="./icon.svg" alt="" width="72" /><h1>{{ in: 'Prijava', up: 'Nov račun', reset: 'Pozabljeno geslo', new: 'Novo geslo' }[m]}</h1>
    <form onSubmit={e => { e.preventDefault(); void submit() }}>
      {m !== 'new' && <label>E-pošta<input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} /></label>}
      {m !== 'reset' && <label>Geslo<input type="password" required minLength={m === 'in' ? 1 : 8} autoComplete={m === 'in' ? 'current-password' : 'new-password'} value={pw} onChange={e => setPw(e.target.value)} /></label>}
      <p role="status">{msg}</p><button className="cta" disabled={busy}>{{ in: 'Prijavi se', up: 'Ustvari račun', reset: 'Pošlji povezavo', new: 'Shrani geslo' }[m]}</button></form>
    {!recovery && <div>{(['in', 'up', 'reset'] as const).filter(x => x !== mode).map(x => <button className="link" key={x} onClick={() => { if (native && x === 'reset') { setMsg('Geslo ponastavi na spletni strani, nato se prijavi tukaj.'); window.open(WEB, '_blank'); return } setMode(x); setMsg('') }}>{{ in: 'Prijava', up: 'Ustvari račun', reset: 'Pozabljeno geslo' }[x]}</button>)}</div>}
    <Install cls="ghost inst" />
  </main>
}

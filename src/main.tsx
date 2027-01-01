import { createRoot } from 'react-dom/client'
import { App } from './App'
import './style.css'
createRoot(document.getElementById('root')!).render(<App />)
import { native } from './watch'
import { live, state } from './store'
import type { Program } from './types'
import { saveSteps } from './Catalog'
if (!native && import.meta.env.PROD && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.register('./sw.js')
  setTimeout(() => void saveSteps(live(state().recs).filter(r => r.kind === 'program').flatMap(r => (r.data as Program).workouts.flatMap(w => w.exercises.map(e => e.name)))).catch(() => { /* poskusi ob naslednjem zagonu */ }), 4000)
}

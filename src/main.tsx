import { createRoot } from 'react-dom/client'
import { App } from './App'
import './style.css'
createRoot(document.getElementById('root')!).render(<App />)
import { native } from './watch'
import { saveSteps } from './Catalog'
if (!native && import.meta.env.PROD && 'serviceWorker' in navigator) {
  void navigator.serviceWorker.register('./sw.js')
  setTimeout(() => void saveSteps().catch(() => { /* poskusi ob naslednjem zagonu */ }), 4000)
}

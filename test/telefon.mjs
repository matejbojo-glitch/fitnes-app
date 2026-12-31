// Upravljanje nameščene aplikacije v emulatorju prek razvojnih orodij WebView.
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
export const ID = 'io.github.matejbojoglitch.trening', adb = (...a) => execFileSync('adb', a, { maxBuffer: 1e8 }), wait = ms => new Promise(r => setTimeout(r, ms))
mkdirSync('slike', { recursive: true })
export const shot = n => writeFileSync(`slike/${n}.png`, adb('exec-out', 'screencap', '-p'))
export const H = `const W=ms=>new Promise(r=>setTimeout(r,ms)),top=()=>[...document.querySelectorAll('dialog[open]')].pop()||document,B=t=>[...top().querySelectorAll('button')].find(b=>(b.getAttribute('aria-label')||b.textContent).trim().startsWith(t)),C=async t=>{const b=B(t);if(!b)throw Error('ni gumba '+t);b.click();await W(400)};`
/** Zapre okna »se ne odziva« drugih programov; če se ne odziva naša aplikacija, preizkus pade. Vrne, ali je bilo kaj zaprto. */
export async function clear() {
  const l = [...new Set([...String(adb('shell', 'dumpsys', 'window', 'windows')).matchAll(/Application Not Responding: ([\w.]+)/g)].map(m => m[1]))]
  if (l.includes(ID)) throw Error('Aplikacija se ne odziva')
  for (const p of l) { console.log('Zapiram okno programa ' + p); adb('shell', 'am', 'force-stop', p) }
  if (l.length) await wait(1500)
  return l.length > 0
}
/** Pritisne sistemski gumb Nazaj; ponovi le, če ga je prestreglo tuje okno. */
export async function back(done) {
  for (let i = 0; i < 4; i++) { await clear(); adb('shell', 'input', 'keyevent', 'BACK'); if (await done()) return true; if (!await clear()) return false }
  return false
}
/** Odpre aplikacijo in vrne funkcijo za izvajanje ukazov na strani. */
export async function open(start = true) {
  if (start) adb('shell', 'am', 'start', '-n', `${ID}/.MainActivity`)
  let page
  for (let i = 0; i < 40 && !page; i++) { await wait(1000); try { const pid = String(adb('shell', 'pidof', ID)).trim(); adb('forward', 'tcp:9222', `localabstract:webview_devtools_remote_${pid}`); page = (await (await fetch('http://127.0.0.1:9222/json')).json()).find(x => x.type === 'page' && x.url.startsWith('https://localhost')) } catch { /* še ni pripravljeno */ } }
  if (!page) throw Error('Aplikacija se ni odprla')
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r, x) => { ws.addEventListener('open', r); ws.addEventListener('error', () => x(Error('Povezava s stranjo ni uspela'))) })
  let n = 0, closed
  ws.addEventListener('close', () => closed?.(Error('Stran se je zaprla')))
  const js = async text => { const id = ++n; ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: `(async()=>{${text}})()`, awaitPromise: true, returnByValue: true } })); const m = await new Promise((r, x) => { closed = x; ws.addEventListener('message', function f(e) { const v = JSON.parse(e.data); if (v.id === id) { ws.removeEventListener('message', f); r(v) } }) }); if (m.error) throw Error('DevTools: ' + m.error.message); if (m.result.exceptionDetails) throw Error(JSON.stringify(m.result.exceptionDetails.exception)); return m.result.result.value }
  // Med nalaganjem se okolje strani zamenja, zato prvi ukazi še ne uspejo.
  const ready = async () => { let e; for (let i = 0; i < 60; i++) { try { if (await js("return document.readyState==='complete'&&!!document.querySelector('nav button')")) return void await wait(500) } catch (x) { e = x } await wait(500) } throw Error('Stran se ni naložila. ' + (e?.message ?? '')) }
  return { js, ready, close: () => ws.close() }
}

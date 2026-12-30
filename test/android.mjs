// Preizkus nameščene aplikacije v emulatorju: poveže Health Connect in preveri prenesene podatke.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
const ID = 'io.github.matejbojoglitch.trening', adb = (...a) => execFileSync('adb', a, { maxBuffer: 1e8 }), wait = ms => new Promise(r => setTimeout(r, ms))
mkdirSync('slike', { recursive: true })
const shot = n => writeFileSync(`slike/${n}.png`, adb('exec-out', 'screencap', '-p'))
adb('shell', 'am', 'start', '-n', `${ID}/.MainActivity`)
let page
for (let i = 0; i < 40 && !page; i++) { await wait(1000); try { const pid = String(adb('shell', 'pidof', ID)).trim(); adb('forward', 'tcp:9222', `localabstract:webview_devtools_remote_${pid}`); page = (await (await fetch('http://127.0.0.1:9222/json')).json()).find(x => x.type === 'page' && x.url.startsWith('https://localhost')) } catch { /* še ni pripravljeno */ } }
assert(page, 'Aplikacija se ni odprla')
const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => ws.addEventListener('open', r))
let n = 0
const js = async text => { const id = ++n; ws.send(JSON.stringify({ id, method: 'Runtime.evaluate', params: { expression: `(async()=>{${text}})()`, awaitPromise: true, returnByValue: true } })); const m = await new Promise(r => ws.addEventListener('message', function f(e) { const x = JSON.parse(e.data); if (x.id === id) { ws.removeEventListener('message', f); r(x) } })); if (m.error) throw Error('DevTools: ' + m.error.message); if (m.result.exceptionDetails) throw Error(JSON.stringify(m.result.exceptionDetails.exception)); return m.result.result.value }
// Med nalaganjem se okolje strani zamenja, zato prvi ukazi še ne uspejo.
const ready = async () => { let e; for (let i = 0; i < 60; i++) { try { if (await js("return document.readyState==='complete'&&!!document.querySelector('nav button')")) return } catch (x) { e = x } await wait(500) } throw Error('Stran se ni naložila. ' + (e?.message ?? '')) }
await ready(); await wait(500)
const H = `const W=ms=>new Promise(r=>setTimeout(r,ms)),top=()=>[...document.querySelectorAll('dialog[open]')].pop()||document,B=t=>[...top().querySelectorAll('button')].find(b=>(b.getAttribute('aria-label')||b.textContent).trim().startsWith(t)),C=async t=>{const b=B(t);if(!b)throw Error('ni gumba '+t);b.click();await W(400)};`
// Trening, vpisan v aplikaciji včeraj 17:05-17:55; ura ga je beležila 17:00-18:00.
await js(`${H} for(let i=0;i<40&&!B('Profil');i++)await W(500); const d=new Date();d.setDate(d.getDate()-1);d.setHours(17,5,0,0);const p=n=>String(n).padStart(2,'0');
localStorage.setItem('trening:local',JSON.stringify({recs:[{id:'t1',kind:'session',date:d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()),updated_at:new Date().toISOString(),deleted:false,data:{workoutId:'A1',title:'A1 Full Body',start:+d,end:+d+50*60000,sets:[{ex:'RDL (BB)',set:1,kg:80,reps:8}]}}],dirty:[]}));setTimeout(()=>location.reload(),50)`)
await wait(1500); await ready()
const text = await js(`${H} await C('Profil'); await C('Športna ura'); await C('Poveži s Health'); for(let i=0;i<60&&!/Preneseno|Ni novih/.test(top().innerText);i++)await W(500); return top().innerText`)
console.log(text); shot('1-povezava')
assert.match(text, /Preneseno/)
const read = () => js(`return JSON.parse(localStorage.getItem('trening:local')).recs`)
const recs = await read(); console.log(JSON.stringify(recs, null, 1))
const w = recs.filter(r => r.kind === 'watch'), by = k => recs.find(r => r.kind === k)?.data
assert.equal(w.length, 2)
const moc = w.find(r => r.data.type !== 'running').data, tek = w.find(r => r.data.type === 'running').data
assert.deepEqual([moc.min, moc.kcal, moc.hrAvg, moc.hrMax], [60, 410, 120, 140]); assert.equal(tek.km, 5.23)
assert.deepEqual([by('sleep').hours, by('sleep').deep, by('body').weight, by('day').steps, by('day').rhr], [6.5, 120, 82.4, 8432, 52])
const again = await js(`${H} await C('Prenesi zdaj'); for(let i=0;i<60&&!/Preneseno|Ni novih/.test(top().innerText);i++)await W(500); return top().innerText`)
assert.match(again, /Ni novih podatkov/); assert.equal((await read()).length, recs.length)
// Starejši treningi iz Health Connecta in uvoz datoteke.
const old = await js(`${H} await C('Poišči stare'); for(let i=0;i<60&&!/Preneseno|Ni novih/.test(top().innerText);i++)await W(500); return top().innerText`)
assert.match(old, /Preneseno/)
const hik = (await read()).filter(r => r.kind === 'watch' && r.data.type === 'hiking'); assert.deepEqual(hik.map(r => [r.data.min, r.data.kcal]), [[60, 333]])
const imp = await js(`${H} window.confirm=()=>true; const j=JSON.stringify([{summarizedActivitiesExport:[{activityType:'running',startTimeGmt:Date.UTC(2022,3,1,8),duration:36e5,distance:1e6,calories:2095}]}]); const t=new DataTransfer(); t.items.add(new File([j],'a_summarizedActivities.json')); const e=top().querySelector('input[type=file]'); e.files=t.files; e.dispatchEvent(new Event('change',{bubbles:true})); for(let i=0;i<40&&!/Uvoženo/.test(top().innerText);i++)await W(250); return top().querySelector('.old').textContent`)
console.log(imp); assert.match(imp, /Uvoženo.*: 1\./); shot('5-uvoz')
// Sistemski gumb Nazaj zapre okno.
adb('shell', 'input', 'keyevent', 'BACK')
assert.equal(await js(`for(let i=0;i<20&&document.querySelector('dialog[open]');i++)await new Promise(r=>setTimeout(r,250)); return document.querySelectorAll('dialog[open]').length`), 0)
const day = await js(`${H} await C('Koledar'); const d=new Date(),y=new Date(d);y.setDate(d.getDate()-1); if(y.getMonth()!==d.getMonth())await C('Prejšnji mesec'); [...document.querySelectorAll('.cal button')].find(b=>parseInt(b.textContent)===y.getDate()).click(); await W(400); document.querySelector('.daylist').scrollIntoView(); return document.querySelector('.daylist').innerText`)
console.log(day); shot('2-koledar')
assert.match(day, /A1 Full Body[\s\S]*Ura: 60 min/); assert.match(day, /Tek/); assert.equal((day.match(/60 min/g) ?? []).length, 1)
await js(`${H} await C('Domov'); [...document.querySelectorAll('h2')].find(x=>x.textContent==='Napredek').scrollIntoView(); await W(300)`); shot('3-domov')
assert.equal(await js(`return document.documentElement.scrollWidth>innerWidth`), false)
const menu = await js(`${H} await C('Jedilnik'); await C('Prilepi'); const e=top().querySelector('textarea'); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(e,'Preizkus\\nObrok 1\\n- Jajca | 100 g | kuhana'); e.dispatchEvent(new Event('input',{bubbles:true})); await W(200); await C('Preglej'); await C('Shrani'); await W(300); scrollTo(0,0); return document.querySelector('main').innerText`); shot('4-jedilnik')
assert.match(menu, /Preizkus[\s\S]*Obrok 1[\s\S]*Jajca[\s\S]*100 g/)
// Odkljukan obrok, nakupovalni seznam in tedenski pregled. Izbran je še včerajšnji dan; pripravljenost se pokaže le pri današnjem.
const buy = await js(`${H} await C('Obrok 1: pojedeno'); await C('Nakupovalni'); return top().innerText`); shot('6-nakup')
assert.match(buy, /Jajca[\s\S]*700 g/); assert.deepEqual((await read()).filter(r => r.kind === 'eaten').map(r => [r.data.done.length, r.data.total]), [[1, 1]])
const wk = await js(`${H} await C('Zapri'); await C('Domov'); if(document.querySelector('.ready'))throw Error('pripravljenost pri včerajšnjem dnevu'); document.querySelector('.week .today').click(); await W(400); document.querySelector('.weekcard').click(); await W(400); if(!/Dvignjeno skupaj/.test(top().innerText))throw Error(top().innerText); return top().innerText+document.querySelector('.ready')?.innerText`); console.log(wk); shot('7-teden')
assert.match(wk, /Pojedeni obroki/); assert.match(wk, /Zbiram podatke/)
ws.close(); console.log('Preizkus v emulatorju je uspel.')

// Preizkus nameščene aplikacije v emulatorju: poveže Health Connect in preveri prenesene podatke.
import assert from 'node:assert/strict'
import { adb, back, H, ID, open, shot, wait } from './telefon.mjs'
const { js, ready, close } = await open()
await ready()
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
assert(await back(async () => await js(`for(let i=0;i<20&&document.querySelector('dialog[open]');i++)await new Promise(r=>setTimeout(r,250)); return document.querySelectorAll('dialog[open]').length`) === 0), 'Gumb Nazaj ni zaprl okna')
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
// Video z YouTuba se odpre v aplikaciji in je ne zamenja z brskalnikom.
await js(`localStorage.setItem('trening-aktiven:local',JSON.stringify({w:{id:'V',title:'Video',section:'program',min:5,focus:'',exercises:[{name:'Plank (BW)',sets:1,reps:'',load:'BW',note:'',rest:0,sec:30},{name:'RDL (BB)',sets:1,reps:'8',load:'BB',note:'',rest:60}]},i:0,start:Date.now(),sets:[],phase:'work',until:null}));setTimeout(()=>location.reload(),50)`)
await wait(1500); await ready()
// Če emulator nima interneta, preverjanje dosegljivosti YouTuba nadomestimo, da se predvajalnik vseeno odpre.
const net = await js(`return fetch('https://www.youtube-nocookie.com/favicon.ico',{mode:'no-cors',cache:'no-store',signal:AbortSignal.timeout(8000)}).then(()=>true,()=>false)`); console.log('Internet v emulatorju: ' + (net ? 'da' : 'ne, predvajanje videa ni preizkušeno'))
assert.match(await js(`${H} ${net ? '' : 'const f=window.__pravi=window.fetch;window.fetch=(u,o)=>String(u).includes("youtube-nocookie")?Promise.resolve(new Response()):f(u,o);'} document.querySelector('.resume').click(); await W(6000); return document.querySelector('.clip iframe')?.src??''`), /youtube-nocookie\.com\/embed\//); shot('8-video')
const top = String(adb('shell', 'dumpsys', 'activity', 'activities')).match(/(?:topResumedActivity|mResumedActivity|ResumedActivity)[=:].*/)?.[0] ?? ''; console.log(top); assert.ok(top.includes(ID), 'V ospredju ni aplikacija: ' + top)
await js(`${H} [...document.querySelectorAll('.pfoot button')].pop().click(); await W(300); if(!document.querySelector('.clip video,.shot img'))throw Error('ni ne videa ne slik')`)
await js(`if(window.__pravi)window.fetch=window.__pravi`)
// Brez povezave se namesto videa same pokažejo slike, ki so del aplikacije.
adb('shell', 'cmd', 'connectivity', 'airplane-mode', 'enable'); await wait(3000)
const off = await js(`${H} const o=[]; for(let k=0;k<2;k++){ for(let i=0;i<20&&!document.querySelector('.shot img');i++)await W(500); const m=document.querySelector('.shot img'); await W(500); o.push([document.querySelector('h1').textContent,m?.naturalWidth??0,document.querySelector('.cap')?.textContent??'']); if(!k){[...document.querySelectorAll('.pfoot button')][0].click(); await W(300)} } return o`)
console.log(off); shot('9-brez-povezave'); adb('shell', 'cmd', 'connectivity', 'airplane-mode', 'disable')
assert.equal(off.length, 2); for (const [, w, cap] of off) { assert.ok(w > 0); assert.ok(cap.length > 20) }
// Preizkusni trening se odstrani, da ne zakrije obvestila o posodobitvi v naslednjem preizkusu.
await js(`setTimeout(()=>{localStorage.removeItem('trening-aktiven:local');location.reload()},50)`); await wait(1500); await ready()
assert.equal(await js(`return document.querySelector('.resume')?.innerText??''`), '')
close(); console.log('Preizkus v emulatorju je uspel.')

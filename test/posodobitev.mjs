// Preizkus samodejne posodobitve v emulatorju: dobra vsebina, napačna datoteka, vsebina, ki se ne zažene, in nova namestitev.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { adb, H, ID, open, shot, wait } from './telefon.mjs'
let hits = 0
const server = createServer((q, r) => { hits++; r.end(readFileSync('paketi' + q.url)) }).listen(8099)
const sha = v => createHash('sha256').update(readFileSync(`paketi/${v}.zip`)).digest('hex')
const restart = async () => { adb('shell', 'am', 'force-stop', ID); await wait(1000); const p = await open(); await p.ready(); return p }
const state = p => p.js('return Capacitor.Plugins.Posodobitve.state()')
const mark = p => p.js("return document.documentElement.dataset.vsebina??''")
// Namesto GitHuba odgovori preizkus; vse drugo gre po običajni poti prek gumba v profilu.
const offer = (p, v, digest = sha(v)) => p.js(`${H} await W(3000); const o=window.__f??=window.fetch; window.fetch=(u,...a)=>String(u).includes('/releases/latest')?Promise.resolve(new Response(JSON.stringify({tag_name:'v${v}',assets:[{name:'splet-razvoj.zip',browser_download_url:'http://localhost:8099/${v}.zip',digest:'sha256:${digest}'}]}))):o(u,...a);
if(!document.querySelector('dialog[open]'))await C('Profil'); await C('Preveri posodobitve'); for(let i=0;i<60&&/Preverjam/.test(top().innerText);i++)await W(250); return top().innerText`)
const data = p => p.js("return JSON.parse(localStorage.getItem('trening:local')).recs.length")

let p = await restart(); const n = await data(p); assert(n > 5)
assert.deepEqual(await state(p), { current: 1, core: 'razvoj', next: 0, bad: 0 })
assert.match(await offer(p, 900, '0'.repeat(64)), /ni uspelo/); assert.equal((await state(p)).next, 0)
assert.match(await offer(p, 900), /Posodobitev je prenesena/); assert.equal((await state(p)).next, 900); assert.equal(await mark(p), '')
await p.js(`${H} await C('Zapri')`); assert.match(await p.js("return document.querySelector('.resume').innerText"), /Posodobitev je pripravljena/); shot('8-posodobitev')
// Gumb Uporabi zamenja vsebino takoj; podatki in povezava z uro ostanejo.
await p.js(`${H} setTimeout(()=>document.querySelector('.resume').click(),50)`); await wait(3000); p = await open(false); await p.ready()
assert.equal(await mark(p), '900'); assert.equal(await data(p), n); await wait(1500)
p = await restart(); assert.equal(await mark(p), '900'); assert.equal((await state(p)).current, 900)
assert.match(await p.js(`${H} await C('Profil'); await C('Športna ura'); await C('Prenesi zdaj'); for(let i=0;i<60&&!/Preneseno|Ni novih/.test(top().innerText);i++)await W(500); return top().innerText`), /Ni novih podatkov/)
await p.js(`${H} await C('Zapri')`)
// Vsebina, ki se ne zažene, se sama umakne in se ne ponudi več.
assert.match(await offer(p, 901), /Posodobitev je prenesena/)
adb('shell', 'am', 'force-stop', ID); await wait(1000); adb('shell', 'am', 'start', '-n', `${ID}/.MainActivity`); await wait(4000)
const broken = await open(false); assert.equal(await broken.js("return document.querySelectorAll('nav button').length"), 0); broken.close(); await wait(32000)
p = await open(false); await p.ready(); assert.equal(await mark(p), '900'); assert.equal(await data(p), n)
assert.deepEqual(await state(p), { current: 900, core: 'razvoj', next: 0, bad: 901 })
const before = hits; assert.match(await offer(p, 901), /ni pravilno zagnala/); assert.equal(hits, before)
// Po namestitvi nove različice velja vsebina iz namestitve.
adb('shell', 'am', 'force-stop', ID)
adb('shell', `run-as ${ID} sed -i 's/name="apk" value="1"/name="apk" value="0"/' shared_prefs/posodobitve.xml`)
p = await restart(); assert.equal(await mark(p), ''); assert.equal(await data(p), n); assert.deepEqual(await state(p), { current: 1, core: 'razvoj', next: 0, bad: 0 })
p.close(); server.close(); console.log('Preizkus posodobitve je uspel.')

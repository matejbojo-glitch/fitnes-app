import assert from 'node:assert/strict'
import { menuPrompt, menus, menuText, parseMenu } from '../src/menu'
import type { Rec } from '../src/types'

const T = `Jedilnik 4
Velja od: 16. 12. 2026
Opomba: Omaka ne sme biti smetanova.

## Obrok 1
- Jajca | 100 g | 2 kuhani
- Ovseni kosmiči | 60 g | čez noč namoči v vodo

## Obrok 2
- Polnozrnate testenine | 60 g
- Omaka po želji |  | samo ne smetanova`
const p = parseMenu(T)
assert.equal(p.date, '2026-12-16'); assert.equal(p.menu.title, 'Jedilnik 4'); assert.equal(p.menu.note, 'Omaka ne sme biti smetanova.')
assert.deepEqual(p.menu.meals.map(m => [m.title, m.foods.length]), [['Obrok 1', 2], ['Obrok 2', 2]])
assert.deepEqual(p.menu.meals[1].foods, [{ name: 'Polnozrnate testenine', qty: '60 g', note: '' }, { name: 'Omaka po želji', qty: '', note: 'samo ne smetanova' }])
// Urejanje ničesar ne izgubi.
assert.deepEqual(parseMenu(menuText(p.menu, p.date)), p)
assert.deepEqual(parseMenu('```\n' + T + '\n```'), p)
// Prost odgovor ChatGPT.
const f = parseMenu(`# Jedilnik za torek\n\n### Zajtrk:\n* **Jajca** – 2 kosa (kuhana)\n* 60 g ovsenih kosmičev\n* Borovnice: 150 g\n\n**Kosilo**\n1. Puran 140 g, lahko piščanec\n2. Solata (sezonska)\n\nPij dovolj vode.`).menu
assert.equal(f.title, 'Jedilnik za torek'); assert.deepEqual(f.meals.map(m => m.title), ['Zajtrk', 'Kosilo'])
assert.deepEqual(f.meals[0].foods, [{ name: 'Jajca', qty: '2 kosa', note: 'kuhana' }, { name: 'ovsenih kosmičev', qty: '60 g', note: '' }, { name: 'Borovnice', qty: '150 g', note: '' }])
assert.deepEqual(f.meals[1].foods, [{ name: 'Puran', qty: '140 g', note: 'lahko piščanec' }, { name: 'Solata', qty: '', note: 'sezonska' }]); assert.equal(f.note, 'Pij dovolj vode.')
// Tabela; število brez enote so grami, vrstica »Skupaj« ni živilo.
const t = parseMenu('Obrok 1\n| Živilo | Količina (g) | Opomba |\n|---|---:|---|\n| JAJCA | 100,0 | 2 kuhana |\n| WHEY | 30,0 | |\nSKUPAJ OBROK 1\nObrok 2\n| TUNA | 120 | |').menu
assert.deepEqual(t.meals, [{ title: 'Obrok 1', foods: [{ name: 'JAJCA', qty: '100 g', note: '2 kuhana' }, { name: 'WHEY', qty: '30 g', note: '' }] }, { title: 'Obrok 2', foods: [{ name: 'TUNA', qty: '120 g', note: '' }] }])
assert.equal(parseMenu('samo besedilo').menu.meals.length, 0)
assert.throws(() => parseMenu('X\nVelja od: 31. 2. 2027\nObrok 1\n- Riž | 60 g'), /Datum/)
assert.throws(() => parseMenu('X\nVelja od: jutri\nObrok 1\n- Riž | 60 g'), /Datum/)
// Navodilo vsebuje trenutni jedilnik.
assert.ok(menuPrompt(p.menu, p.date).endsWith(menuText(p.menu, p.date)))
// Trenutni je zadnji, ki že velja; prihodnji počaka na svoj datum.
const r = (id: string, date: string, updated_at = '1'): Rec => ({ id, kind: 'menu', date, updated_at, deleted: false, data: p.menu })
const m = menus([r('a', '2026-12-01'), r('b', '2026-12-16'), r('b2', '2026-12-16', '2'), r('c', '2027-01-05')], '2026-12-30')
assert.deepEqual([m.now?.id, m.next.map(x => x.id), m.old.map(x => x.id)], ['b2', ['c'], ['b', 'a']])
assert.equal(menus([r('c', '2027-01-05')], '2027-01-05').now?.id, 'c')
console.log('Vsi preizkusi jedilnika so uspeli.')

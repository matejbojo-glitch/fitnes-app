import type { Exercise, Program, Rec, Workout } from './types'
import { dayKey, sessions, show } from './logic'
import { addDays, monday, week } from './insights'
import { slo } from './menu'

const line = (e: Exercise) => [`${e.link ? '+' : '-'} ${e.name}`, `${e.sets} × ${e.sec ? e.sec + ' s' : e.reps}`.trim(), `${e.rest} s`, e.load, e.note].join(' | ').replace(/(?: \| )+$/, '')
export const programText = (l: Workout[]) => l.filter(w => w.exercises.length).map(w => `## ${w.id} | ${w.title}\n${w.exercises.map(line).join('\n')}`).join('\n\n')

/** Povzetek zadnjih štirih tednov in programa. Imena in e-pošte ne vsebuje. */
export function coachText(recs: Rec[], p: Program, today = dayKey()) {
  const from = addDays(monday(today), -21), one = (n?: number) => n == null ? '–' : show(Math.round(n * 10) / 10)
  const weeks = [0, 7, 14, 21].map(n => { const d = addDays(from, n), w = week(recs, d); return { d, w } })
  const ex = new Map<string, string[]>()
  for (const s of sessions(recs).reverse()) if (s.date >= from) for (const n of new Set(s.data.sets.map(x => x.ex))) {
    const l = s.data.sets.filter(x => x.ex === n && x.reps != null).map(x => `${x.kg ? show(x.kg) + ' kg × ' : ''}${x.reps}`)
    if (l.length) ex.set(n, [...(ex.get(n) ?? []), `${slo(s.date)} ${l.join(', ')}`])
  }
  return `Si izkušen trener za moč. Preglej moj napredek in program ter predlagaj spremembe. Najprej na kratko napiši, kaj gre dobro in kaj zaostaja, ter me vprašaj o poškodbah in ciljih. Ko se dogovoriva, izpiši samo spremenjene treninge v enem bloku kode in točno v obliki, kot je zapisan program spodaj.

Pravila zapisa: oznaka treninga za ## ostane enaka, vsaka vaja je v svoji vrstici (vaja | serije × ponovitve | počitek | oprema | opomba). Znak + namesto - pomeni superset s prejšnjo vajo. Pri spremenjenem treningu izpiši vse vaje, ne le spremenjenih. Imena vaj, ki ostanejo, naj bodo enaka.

ZADNJI TEDNI (tekoči teden še ni končan)
${weeks.map(({ d, w }) => `Od ${slo(d)}: aktivnosti ${w.count}, ${w.min} min, dvignjeno ${show(w.kg)} kg, spanec ${one(w.sleep)} h, telesna teža ${one(w.weight)} kg${w.sets.size ? `; serije: ${[...w.sets].map(([g, n]) => `${g} ${n}`).join(', ')}` : ''}`).join('\n')}

REZULTATI PO VAJAH
${[...ex].map(([n, l]) => `${n}: ${l.join('; ')}`).join('\n') || 'V tem obdobju ni vpisanih serij.'}

PROGRAM
${programText(p.workouts)}`
}

/** Prebere spremenjene treninge. Kar ni omenjeno, ostane enako. */
export function parseProgram(text: string, p: Program): { program: Program; changes: { w: Workout; notes: string[] }[] } {
  const got = new Map<string, Exercise[]>(); let list: Exercise[] | undefined
  for (const raw of text.replace(/\r/g, '').split('\n')) {
    const s = raw.replace(/\*\*|`/g, '').trim(); if (!s) continue
    const h = s.match(/^#+\s*([^|]+?)\s*(?:\||$)/)
    if (h) {
      const w = p.workouts.find(x => x.id.toLowerCase() === h[1].toLowerCase())
      if (!w && s.includes('|')) throw Error(`Treninga z oznako ${h[1]} ni v programu.`)
      if (w && got.has(w.id)) throw Error(`Trening ${w.id} je v besedilu dvakrat.`)
      list = w && []; if (w) got.set(w.id, list!); continue
    }
    const m = s.match(/^([-*•+])\s*(.+)$/); if (!m || !list || !m[2].includes('|')) continue
    const [name, dose = '', rest = '', load = '', ...note] = m[2].split('|').map(x => x.trim()), d = dose.match(/^(\d+)\s*[×xX]\s*(.*)$/), r = rest.match(/^(\d+)\s*(s|min)?\b/)
    if (!name || !d || +d[1] < 1 || +d[1] > 20 || !r) throw Error(`Te vrstice ne razumem: ${s}`)
    const sec = d[2].match(/^(\d+)\s*s$/)
    list.push({ name, sets: +d[1], reps: sec ? '' : d[2], load, note: note.filter(Boolean).join(', '), rest: +r[1] * (r[2] === 'min' ? 60 : 1), ...(sec && { sec: +sec[1] }), ...(m[1] === '+' && list.length && { link: true }) })
  }
  const changes: { w: Workout; notes: string[] }[] = []
  for (const [id, ex] of got) {
    const w = p.workouts.find(x => x.id === id)!; if (!ex.length) throw Error(`Pri treningu ${id} ni vaj.`)
    if (ex.map(line).join('\n') === w.exercises.map(line).join('\n')) continue
    const old = new Map(w.exercises.map(e => [e.name, e]))
    for (const e of ex) { const n = old.get(e.name)?.next; if (n != null) e.next = n }
    const names = new Set(ex.map(e => e.name)), t = (e: Exercise) => line(e).replace(/^. [^|]*\| /, '')
    const notes = [...w.exercises.filter(e => !names.has(e.name)).map(e => `Odstrani: ${e.name}`), ...ex.flatMap(e => { const o = old.get(e.name); return !o ? [`Dodaj: ${e.name} (${t(e)})`] : t(o) !== t(e) ? [`${e.name}: ${t(o)} → ${t(e)}`] : [] })]
    changes.push({ w: { ...w, exercises: ex }, notes: notes.length ? notes : ['Spremenjen vrstni red ali superset.'] })
  }
  const by = new Map(changes.map(c => [c.w.id, c.w]))
  return { program: { ...p, workouts: p.workouts.map(w => by.get(w.id) ?? w) }, changes }
}

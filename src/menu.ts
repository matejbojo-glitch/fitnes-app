import type { Rec } from './types'
import { dayKey } from './logic'

export type Food = { name: string; qty: string; note: string }
/** dish je ime jedi, short njeno kratko ime, when kdaj ali kje, how priprava, was prvotni obrok pred zamenjavo. */
export type Meal = { title: string; foods: Food[]; dish?: string; how?: string; short?: string; when?: string; kcal?: number; protein?: number; was?: Meal }
/** plan: jedilnik velja samo za svoj dan in je del daljšega načrta. */
export type Menu = { title: string; note: string; meals: Meal[]; plan?: boolean; act?: string }

const pad = (n: string) => n.padStart(2, '0')
const tidy = (s: string) => s.replace(/\*\*|__|`/g, '').replace(/\s+/g, ' ').trim()
const QTY = String.raw`(?:pribl\.?\s*|ca\.?\s*|~\s*)?\d+(?:[.,/]\d+)?(?:\s*[-–]\s*\d+(?:[.,]\d+)?)?\s*(?:kg|g|dag|ml|dl|l|kos[a-zčšž]*|žlic[a-z]*|žličk[a-z]*|rezin[a-z]*|skodelic[a-z]*|pest[a-z]*)(?![a-zčšž])\.?`
const HEAD = /^(?:(?:skupaj\s+)?obrok\b|zajtrk|(?:dopoldanska |popoldanska |jutranja )?malica|kosilo|večerja|prigrizek|pred treningom|po treningu)/i

const unit = (s: string) => /^\d+(?:[.,]\d+)?$/.test(s) ? s.replace(/[.,]0+$/, '') + ' g' : s
const food = (s: string): Food => {
  const c = s.split('|').map(tidy)
  if (c.length > 1) return { name: c[0], qty: unit(c[1]), note: c.slice(2).filter(Boolean).join(', ') }
  const t = tidy(s), clean = (x: string) => x.replace(/^[\s:,;–—-]+|[\s:,;–—-]+$/g, '').replace(/^\((.*)\)$/, '$1').trim()
  const m = t.match(new RegExp(QTY, 'i'))
  if (m) { const a = clean(t.slice(0, m.index)), b = clean(t.slice(m.index! + m[0].length)); return a ? { name: a, qty: m[0].trim(), note: b } : { name: b, qty: m[0].trim(), note: '' } }
  const p = t.match(/^(.*?)\s*\((.*)\)$/) ?? t.match(/^(.*?)(?::\s+|\s+[–—]\s+)(.*)$/)
  return p ? { name: p[1], qty: '', note: p[2] } : { name: t, qty: '', note: '' }
}

/** Prebere jedilnik iz besedila: zapis aplikacije, tabelo ali običajen odgovor ChatGPT. */
export function parseMenu(text: string): { menu: Menu; date: string } {
  const menu: Menu = { title: '', note: '', meals: [] }, notes: string[] = []
  let date = dayKey()
  for (const raw of text.replace(/\r/g, '').split('\n')) {
    let s = raw.trim()
    if (!s || /^```/.test(s) || /^[-*_=]{3,}$/.test(s) || /^\|?[\s:|-]+\|?$/.test(s)) continue
    const hash = /^#+\s/.test(s), bullet = /^(?:[-*•–]|\d+[.)])\s+/.test(s), bold = /^\*\*[^*]+\*\*:?$/.test(s)
    s = s.replace(/^#+\s*/, '').replace(/^\|/, '').replace(/\|$/, '')
    const t = tidy(s.replace(/^(?:[-*•–]|\d+[.)])\s+/, '')), low = t.toLowerCase()
    const v = low.match(/^velja od:?\s*(.*)$/)
    if (v) {
      const a = v[1].match(/(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})/), b = v[1].match(/(\d{4})-(\d{2})-(\d{2})/)
      const d = a ? `${a[3]}-${pad(a[2])}-${pad(a[1])}` : b ? b[0] : ''
      const p = d ? new Date(d + 'T12:00:00') : null
      if (!p || isNaN(+p) || dayKey(p) !== d) throw Error('Datum za »Velja od« ni pravilen. Primer: 16. 12. 2026.')
      date = d; continue
    }
    const o = t.match(/^opomb[ae]:\s*(.*)$/i)
    if (o) { if (o[1]) notes.push(o[1]); continue }
    const own = t.match(/^(jed|priprava):\s*(.+)$/i), cur = menu.meals.at(-1)
    if (own && cur) { cur[own[1].toLowerCase() === 'jed' ? 'dish' : 'how'] = own[2]; continue }
    if (/^skupaj\b/i.test(t)) continue
    if (/^(?:živilo|sestavina)?\s*\|\s*količina/i.test(t)) continue
    const isHead = (HEAD.test(t) && !t.includes('|') && !new RegExp(QTY, 'i').test(t.replace(/\(.*\)/, ''))) || (!bullet && menu.meals.length > 0 && (hash || bold))
    if (isHead) { menu.meals.push({ title: t.replace(/:$/, ''), foods: [] }); continue }
    const last = menu.meals.at(-1)
    if (!last) { if (!menu.title) menu.title = t.replace(/:$/, ''); else notes.push(t); continue }
    if (bullet || s.includes('|') || new RegExp(QTY, 'i').test(t)) { const f = food(s.replace(/^(?:[-*•–]|\d+[.)])\s+/, '')); if (f.name) last.foods.push(f) }
    else notes.push(t)
  }
  menu.meals = menu.meals.filter(m => m.foods.length)
  menu.title ||= 'Jedilnik'
  menu.note = notes.join('\n')
  return { menu, date }
}
export const slo = (d: string) => { const [y, m, x] = d.split('-').map(Number); return `${x}. ${m}. ${y}` }
/** Zapis, ki ga parseMenu prebere nazaj brez izgub. */
export const menuText = (m: Menu, date: string) => [m.title, `Velja od: ${slo(date)}`, ...m.note.split('\n').filter(Boolean).map(x => 'Opomba: ' + x),
  ...m.meals.flatMap(x => ['', '## ' + x.title, ...(x.dish ? ['Jed: ' + x.dish] : []), ...(x.how ? ['Priprava: ' + x.how] : []), ...x.foods.map(f => '- ' + [f.name, f.qty, f.note].join(' | ').replace(/(?: \| )+$/, ''))])].join('\n')

export const menuPrompt = (m?: Menu, date?: string) => `Pomagaj mi sestaviti ali spremeniti jedilnik. Najprej me vprašaj, kaj želim spremeniti. Ko se dogovoriva, na koncu izpiši celoten jedilnik v enem bloku kode in točno v tej obliki, brez dodatnega besedila v bloku:

Ime jedilnika
Velja od: ${slo(dayKey())}
Opomba: neobvezno

## Obrok 1
- Živilo | količina z enoto | zamenjava ali opomba

Pravila: vsako živilo je v svoji vrstici, količina ima enoto (g, ml, kos), prazna polja pusti prazna.${m ? `\n\nMoj trenutni jedilnik:\n\n${menuText(m, date!)}` : ''}`

const byDate = (a: Rec, b: Rec) => a.date < b.date ? 1 : a.date > b.date ? -1 : a.updated_at < b.updated_at ? 1 : -1
/** Vsota za dan; če katerega obroka ne pozna, je ne pokaže. */
/** Oznaka obroka v zapisu o pojedenem. */
export const mealKey = (x: Meal, i: number) => `${i}:${x.title}`
export const total = (l: Meal[], k: 'kcal' | 'protein') => l.every(x => x[k] != null) ? l.reduce((a, x) => a + x[k]!, 0) : undefined
/** Po urejanju besedila obrokom z istimi živili vrne kalorije, jedem z istim imenom pa kratko ime. */
export const keepInfo = (now: Meal[], old: Meal[] = []): Meal[] => now.map(x => {
  const eat = old.find(o => JSON.stringify(o.foods) === JSON.stringify(x.foods)), dish = old.find(o => o.dish && o.dish === x.dish)
  return { ...x, ...(eat?.kcal != null && { kcal: eat.kcal, protein: eat.protein }), ...(dish?.short && { short: dish.short }), ...(dish?.when && { when: dish.when }) }
})
/** Koraki priprave: vsak stavek je svoj korak. */
export const steps = (how: string) => how.split(/(?<=[.!?])\s+(?=[A-ZČŠŽ])/).filter(Boolean)
/** Druge jedi iz načrta za isti obrok; pri vsaki izbere količine, ki so po kalorijah najbližje, in pokaže le razliko do 100 kcal. */
export function swaps(meal: Meal, all: Meal[]): Meal[] {
  if (meal.kcal == null) return []
  const far = (x: Meal) => Math.abs(x.kcal! - meal.kcal!), best = new Map<string, Meal>()
  for (const x of all) if (x.dish && x.dish !== meal.dish && x.title === meal.title && x.when === meal.when && x.kcal != null && far(x) <= 100 && !(best.has(x.dish) && far(best.get(x.dish)!) <= far(x))) best.set(x.dish, x)
  return [...best.values()].map(({ was: _, ...x }) => x).sort((a, b) => far(a) - far(b)).slice(0, 8)
}
/** Dnevi daljšega načrta po vrsti. */
export const planDays = (recs: Rec[]) => recs.filter(r => r.kind === 'menu' && r.data.plan).sort((a, b) => byDate(b, a))
/** Načrt se prikaže, ko se začne; pred tem le, če običajnega jedilnika še ni. */
export const planOn = (plan: Rec[], base: Rec | undefined, today = dayKey()) => plan.length > 0 && plan.at(-1)!.date >= today && (plan[0].date <= today || !base)
/** Jedilnik za izbrani dan: dan iz načrta ali zadnji običajni, ki že velja. Običajni zamenja načrt le, če začne veljati med njim in je vpisan pozneje. */
export function menuOn(recs: Rec[], day: string) {
  const plan = planDays(recs), own = plan.filter(r => r.date === day).at(-1), base = recs.filter(r => r.kind === 'menu' && !r.data.plan && r.date <= day).sort(byDate)[0]
  return own && base && base.date >= plan[0].date && base.updated_at > own.updated_at ? base : own ?? base
}
/** Običajni jedilniki; trenutni je zadnji, ki že velja. */
export function menus(recs: Rec[], today = dayKey()) {
  const all = recs.filter(r => r.kind === 'menu' && !r.data.plan).sort(byDate), now = all.find(r => r.date <= today)
  return { now, next: all.filter(r => r.date > today).reverse(), old: all.filter(r => r.date <= today && r !== now) }
}

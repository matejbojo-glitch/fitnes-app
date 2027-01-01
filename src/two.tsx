import type { Rec } from './types'
import { dayKey } from './logic'
import { put } from './store'

const ID = 'druga-porcija'
/** Velikost druge porcije glede na mojo; 1 pomeni enako. Zapis je vrste »shop«, zato baza ostane enaka. */
export const shareOf = (recs: Rec[]): number => recs.find(r => r.id === ID)?.data.share ?? 1
export function Share({ recs }: { recs: Rec[] }) {
  const n = Math.round(shareOf(recs) * 100), set = (v: number) => put('shop', { done: [], share: v / 100 }, dayKey(), ID)
  return <div className="share"><span>Druga porcija<small>{n === 100 ? 'enaka tvoji' : `${n} % tvoje`}</small></span><div className="portion"><button className="icon" aria-label="Manjša druga porcija" disabled={n <= 30} onClick={() => set(n - 10)}>−</button><button className="icon" aria-label="Večja druga porcija" disabled={n >= 200} onClick={() => set(n + 10)}>+</button></div></div>
}

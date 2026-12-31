import { createClient } from '@supabase/supabase-js'
import { useSyncExternalStore } from 'react'
import type { Kind, Rec } from './types'
import { dayKey } from './logic'

const url = import.meta.env.VITE_SUPABASE_URL, key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const supabase = url && key ? createClient(url, key, { auth: { flowType: 'pkce' } }) : null

type State = { recs: Rec[]; dirty: string[]; status: string }
let user = 'local'
let st: State = { recs: [], dirty: [], status: '' }
export const state = () => st
export const currentUser = () => user
const subs = new Set<() => void>()
const name = () => 'trening:' + user
export const activeKey = () => 'trening-aktiven:' + user

function set(p: Partial<State>) {
  st = { ...st, ...p }
  try { localStorage.setItem(name(), JSON.stringify({ recs: st.recs, dirty: st.dirty })) }
  catch { st.status = 'Shranjevanje na napravo ni uspelo (ni prostora).' }
  subs.forEach(f => f())
}
/** Podatki vsakega uporabnika so na napravi ločeni. */
export function openUser(id: string) {
  user = id
  let d: any = {}
  try { d = JSON.parse(localStorage.getItem(name()) ?? '{}') } catch { /* pokvarjen zapis */ }
  st = { recs: d.recs ?? [], dirty: d.dirty ?? [], status: '' }
  subs.forEach(f => f())
  void sync()
}
export const useStore = () => useSyncExternalStore(f => (subs.add(f), () => { subs.delete(f) }), () => st)
export const live = (recs: Rec[]) => recs.filter(r => !r.deleted)

export function putAll(list: Rec[]) {
  const m = new Map(st.recs.map(r => [r.id, r]))
  list.forEach(r => m.set(r.id, r))
  set({ recs: [...m.values()], dirty: [...new Set([...st.dirty, ...list.map(r => r.id)])] })
  void sync()
}
export function put(kind: Kind, data: any, date = dayKey(), id: string = crypto.randomUUID()) {
  putAll([{ id, kind, date, data, updated_at: new Date().toISOString(), deleted: false }])
}
export function remove(id: string) {
  const r = st.recs.find(x => x.id === id)
  if (r) putAll([{ ...r, deleted: true, updated_at: new Date().toISOString() }])
}
export const exportAll = () => st.recs

let running = false, again = false
/** Najprej prenese spremembe iz oblaka, nato pošlje lokalne. Velja novejši zapis. */
export async function sync(): Promise<void> {
  if (!supabase || user === 'local') return
  if (running) { again = true; return }
  running = true
  const uid = user
  try {
    const remote: Rec[] = []
    for (let from = 0; ; from += 1000) {
      const { data, error } = await supabase.from('records').select('id,kind,date,data,updated_at,deleted').eq('user_id', uid).order('id').range(from, from + 999)
      if (error) throw error
      remote.push(...(data as Rec[]))
      if (data.length < 1000) break
    }
    if (uid !== user) return
    const m = new Map(st.recs.map(r => [r.id, r])), dirty = new Set(st.dirty)
    for (const r of remote) {
      const l = m.get(r.id)
      if (!l || Date.parse(r.updated_at) > Date.parse(l.updated_at)) { m.set(r.id, r); dirty.delete(r.id) }
    }
    set({ recs: [...m.values()], dirty: [...dirty] })
    const push = st.recs.filter(r => st.dirty.includes(r.id))
    for (let i = 0; i < push.length; i += 200) {
      const part = push.slice(i, i + 200)
      const { error } = await supabase.from('records').upsert(part.map(r => ({ ...r, user_id: uid })), { onConflict: 'user_id,id' })
      if (error) throw error
      if (uid !== user) return
      const sent = new Map(part.map(r => [r.id, r.updated_at]))
      set({ dirty: st.dirty.filter(id => sent.get(id) !== st.recs.find(r => r.id === id)?.updated_at) })
    }
    set({ status: 'Shranjeno v oblak' })
  } catch {
    if (uid === user) set({ status: 'Brez povezave z oblakom. Podatki so na napravi.' })
  } finally {
    running = false
    if (again || uid !== user) { again = false; void sync() }
  }
}
window.addEventListener('online', () => void sync())
document.addEventListener('visibilitychange', () => { if (!document.hidden) void sync() })

const LOCAL = 'trening:local'
/** Zapisi, shranjeni na napravi, preden je bila vklopljena prijava. */
export function localRecs(): Rec[] {
  if (user === 'local') return []
  try { return live(JSON.parse(localStorage.getItem(LOCAL) ?? '{}').recs ?? []) } catch { return [] }
}
/** Prenese jih v prijavljeni račun; izvirnik ostane shranjen pod drugim imenom. */
export function moveLocal() {
  const have = new Map(st.recs.map(r => [r.id, r]))
  putAll(localRecs().filter(r => !have.has(r.id) || Date.parse(r.updated_at) > Date.parse(have.get(r.id)!.updated_at)))
  const saved = JSON.parse(localStorage.getItem(name()) ?? '{}').recs?.length
  if (saved !== st.recs.length) return false
  localStorage.setItem(LOCAL + ':preneseno', localStorage.getItem(LOCAL)!)
  localStorage.removeItem(LOCAL)
  return true
}

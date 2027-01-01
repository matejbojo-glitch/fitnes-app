import { useEffect, useRef, type ReactNode } from 'react'

const P: Record<string, string> = {
  down: 'M12 3v12M7 10l5 5 5-5M4 20h16',
  home: 'M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10', cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', gym: 'M8 12h8M6 7v10M18 7v10M3 9.5v5M21 9.5v5',
  food: 'M7 3v7M4 3v4a3 3 0 0 0 6 0V3M7 10v11M17 21v-7M17 14c-2.500 0-3-3-3-5 0-3 1.500-6 3-6z',
  book: 'M7 14a4 4 0 1 1 .8-7.9 4.5 4.5 0 0 1 8.4 0A4 4 0 1 1 17 14v6H7zM7 17h10',
  heart: 'M12 20C5 15 3 12 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.5C21 12 19 15 12 20Z', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M16 16l5 5',
  plus: 'M12 5v14M5 12h14', x: 'M6 6l12 12M18 6 6 18', user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c1-5 4-6 8-6s7 1 8 6', clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2',
  edit: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', check: 'M5 12l5 5L19 7', del: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13', next: 'M9 5l7 7-7 7', prev: 'M15 5l-7 7 7 7',
  water: 'M6 4h12l-2 16H8zM7 10h10', moon: 'M20 14A8 8 0 1 1 10 4a7 7 0 0 0 10 10', run: 'M3 13h4l3-8 4 14 3-6h4', body: 'M4 20V10M10 20V4M16 20v-7M22 20H2', list: 'M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01',
}
export const Icon = ({ n, s = 24 }: { n: string; s?: number }) =>
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={P[n]} /></svg>

export function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current!; if (!d.open) d.showModal() }, [])
  return <dialog ref={ref} className="sheet" aria-label={title} onCancel={e => { e.preventDefault(); onClose() }} onClick={e => { if (e.target === ref.current) onClose() }}>
    <div className="sheet-in"><header><h2>{title}</h2><button className="icon" aria-label="Zapri" onClick={onClose}><Icon n="x" /></button></header>{children}</div>
  </dialog>
}
export function Line({ v, big }: { v: number[]; big?: boolean }) {
  if (v.length < 2) return <div className="noline">{big ? 'Graf se pokaže po dveh vnosih.' : ''}</div>
  const lo = Math.min(...v), span = Math.max(...v) - lo || 1
  const pts = v.map((y, i) => `${(i / (v.length - 1)) * 200},${54 - ((y - lo) / span) * 46}`)
  return <svg className={big ? 'line big' : 'line'} viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden>
    <polygon points={`0,60 ${pts.join(' ')} 200,60`} /><polyline points={pts.join(' ')} vectorEffect="non-scaling-stroke" /></svg>
}
export const Chips = ({ all, on, set, cls = 'chips', label }: { all: [string, string][]; on: string; set: (v: string) => void; cls?: string; label: string }) =>
  <div className={cls} role="group" aria-label={label}>{all.map(([v, t]) => <button key={v} aria-pressed={v === on} onClick={() => set(v)}>{t}</button>)}</div>

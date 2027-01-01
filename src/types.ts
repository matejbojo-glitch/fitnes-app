export type Exercise = {
  name: string; sets: number; reps: string; load: string; note: string
  rest: number        // počitek med serijami (s)
  next?: number       // počitek po zadnji seriji, pred naslednjo vajo (s); brez vrednosti velja rest
  sec?: number        // trajanje pri intervalnih vajah
  link?: boolean      // superset / krožni trening s prejšnjo vajo
}
export type Section = 'ogrevanje' | 'program' | 'abs'
export type Workout = { id: string; title: string; section: Section; min: number; focus: string; exercises: Exercise[] }
export type Program = { title: string; from: string; to: string; workouts: Workout[] }
export type SetLog = { ex: string; set: number; kg: number | null; reps: number | null; sec?: number; goal?: string }
export type Session = { workoutId: string; title: string; start: number; end: number; sets: SetLog[] }
export type Kind = 'program' | 'session' | 'plan' | 'body' | 'water' | 'sleep' | 'cardio' | 'profile' | 'watch' | 'day' | 'menu' | 'eaten' | 'shop'
export type Rec = { id: string; kind: Kind; date: string; data: any; updated_at: string; deleted: boolean }
export type Step = { ex: Exercise; set: number; total: number; target: string; rest: number; group: string; last: boolean }

// App state: one reducer, saved to the browser so a refresh keeps your work.
// AI-assisted (Claude); see ATTRIBUTION.md.
import { useEffect, useReducer } from 'react'
import { SHAFT_SIZES, byId } from './legacy/adapter'
import { autoFit, defaultSpace, evaluateAll, ranges, type Space } from './legacy/adapter'

export interface State extends Space {
  cut: boolean
  shown: string | null // bearing currently inserted in the 3D view
  compare: string[] // up to three bearing ids
  baseline: string[] | null // bearings that fit before the last housing change, for "New" badges
}

export type Action =
  | { type: 'shaft'; shaft: number }
  | { type: 'set'; patch: Partial<Pick<State, 'bore' | 'width' | 'minC' | 'axial' | 'cut'>> }
  | { type: 'housing'; bore: number; width: number } // a deliberate resize: marks new bearings
  | { type: 'mark' } // remember what fits now (before a slider drag)
  | { type: 'show'; id: string | null }
  | { type: 'autofit'; id: string }
  | { type: 'toggleCompare'; id: string }
  | { type: 'reset' }

export const MAX_COMPARE = 3
const KEY = 'parts-explorer-state-v1'

function initial(shaft = 20): State {
  return { shaft, ...defaultSpace(shaft), minC: 0, axial: false, cut: true, shown: shaft === 20 ? '6204' : null, compare: [], baseline: null }
}

const fitIds = (s: State) => evaluateAll(s).filter((r) => r.fit).map((r) => r.id)
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'shaft':
      return a.shaft === s.shaft ? s : { ...s, shaft: a.shaft, ...defaultSpace(a.shaft), shown: null, compare: [], baseline: null }
    case 'set': {
      const r = ranges(s.shaft), p = { ...a.patch }
      if (p.bore !== undefined) p.bore = clamp(p.bore, r.boreMin, r.boreMax)
      if (p.width !== undefined) p.width = clamp(p.width, r.widthMin, r.widthMax)
      if (p.minC !== undefined) p.minC = clamp(p.minC, 0, 80)
      return { ...s, ...p }
    }
    case 'housing':
      return { ...s, baseline: fitIds(s), bore: a.bore, width: a.width }
    case 'mark':
      return { ...s, baseline: fitIds(s) }
    case 'show':
      return { ...s, shown: a.id }
    case 'autofit': {
      const b = byId(a.id)
      return b ? { ...s, baseline: fitIds(s), shown: b.id, ...autoFit(b, s) } : s
    }
    case 'toggleCompare': {
      if (s.compare.includes(a.id)) return { ...s, compare: s.compare.filter((x) => x !== a.id) }
      return s.compare.length >= MAX_COMPARE ? s : { ...s, compare: [...s.compare, a.id] }
    }
    case 'reset':
      return initial(s.shaft)
  }
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const s = { ...initial(), ...JSON.parse(raw) } as State
      if (SHAFT_SIZES.includes(s.shaft)) return s
    }
  } catch {
    /* storage unavailable: start fresh */
  }
  return initial()
}

export function useAppState() {
  const [state, dispatch] = useReducer(reducer, undefined, load)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* ignore */
    }
  }, [state])
  return [state, dispatch] as const
}

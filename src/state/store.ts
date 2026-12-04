// Workspace state: one reducer, saved to localStorage under a versioned key (G6, S1.18).
// The reducer is pure (tested in tests/store.test.ts); React glue is in useStore.ts.
import { bearingById, bearingsForShaft, DEFAULT_HOUSING_MATERIAL, DEFAULT_SHAFT_MATERIAL, allowedFor, SHAFT_SIZES } from '../lib/catalog'
import { fits, minFix } from '../lib/fit'
import { clampBore, clampWidth } from '../lib/housing'
import { assembly, type Weights } from '../lib/weight'
import { materialByName } from '../lib/catalog'

export const STORAGE_KEY = 'bfe:v2'
export const MAX_COMPARE = 3
export type View = '2d' | '3d'
export type Cam = 'iso' | 'front' | 'right' | 'top' | 'bottom' | 'back' | 'left'

export interface State {
  v: 2
  shaft: number
  bore: number
  width: number
  shaftMat: string
  housingMat: string
  /** Radial load in kN; null = no check (G3). */
  load: number | null
  /** The bearing drawn in the drawing (Try or drop), if any. */
  tried: string | null
  compare: string[]
  view: View
  cam: Cam
  /** Fit ids at the start of the last drag / fix; cards that fit now but not then are "New" (S1.3). */
  baseline: string[] | null
  /** Weights before the last Try (for the deltas in the weights panel). */
  ref: Weights | null
  /** S1.0 hint strip, hidden after the first drag, back after Reset. */
  hint: boolean
}

export const DEFAULTS: State = {
  v: 2, shaft: 12, bore: 28, width: 10, shaftMat: DEFAULT_SHAFT_MATERIAL, housingMat: DEFAULT_HOUSING_MATERIAL,
  load: null, tried: null, compare: [], view: '2d', cam: 'iso', baseline: null, ref: null, hint: true,
}

export type Action =
  | { type: 'shaft'; shaft: number }
  | { type: 'bore'; bore: number }
  | { type: 'width'; width: number }
  | { type: 'changeStart' }
  | { type: 'dragEnd' }
  | { type: 'material'; part: 'shaft' | 'housing'; name: string }
  | { type: 'load'; load: number | null }
  | { type: 'try'; id: string }
  | { type: 'untry' }
  | { type: 'applyFix' }
  | { type: 'view'; view: View }
  | { type: 'cam'; cam: Cam }
  | { type: 'compare'; id: string }
  | { type: 'reset' }

export const fitIds = (s: Pick<State, 'shaft' | 'bore' | 'width'>) => bearingsForShaft(s.shaft).filter((b) => fits(b, s)).map((b) => b.id)

export const weightsOf = (s: State, withBearing = true): Weights =>
  assembly({
    shaft: s.shaft, bore: s.bore, width: s.width,
    shaftDensity: materialByName(s.shaftMat).density, housingDensity: materialByName(s.housingMat).density,
    bearing: withBearing ? bearingById(s.tried) ?? null : null,
  })

const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n)

export function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'shaft': {
      if (!finite(a.shaft) || a.shaft <= 0 || a.shaft === s.shaft) return s
      // Shaft change clears the tried bearing (screen list S1). Keep the bore legal for the new shaft.
      return { ...s, shaft: a.shaft, bore: clampBore(s.bore, a.shaft), tried: null, ref: null, baseline: null }
    }
    case 'bore': {
      if (!finite(a.bore)) return s
      const bore = clampBore(Math.round(a.bore), s.shaft)
      return bore === s.bore ? s : { ...s, bore }
    }
    case 'width': {
      if (!finite(a.width)) return s
      const width = clampWidth(Math.round(a.width))
      return width === s.width ? s : { ...s, width }
    }
    case 'changeStart':
      return { ...s, baseline: fitIds(s) }
    case 'dragEnd':
      return s.hint ? { ...s, hint: false } : s
    case 'material':
      return allowedFor(a.part, a.name) ? { ...s, [a.part === 'shaft' ? 'shaftMat' : 'housingMat']: a.name } : s
    case 'load':
      return { ...s, load: a.load !== null && finite(a.load) && a.load > 0 ? a.load : null }
    case 'try': {
      const b = bearingById(a.id)
      if (!b || b.d !== s.shaft) return s
      return { ...s, tried: b.id, ref: weightsOf(s), baseline: null } // choosing a bearing clears "New" (S1.3)
    }
    case 'untry':
      return { ...s, tried: null, ref: null }
    case 'applyFix': {
      const b = bearingById(s.tried)
      if (!b) return s
      const to = minFix(b, s)
      return { ...s, baseline: fitIds(s), ref: weightsOf(s), bore: clampBore(to.bore, s.shaft), width: clampWidth(to.width) }
    }
    case 'view':
      return { ...s, view: a.view }
    case 'cam':
      return { ...s, cam: a.cam }
    case 'compare': {
      if (s.compare.includes(a.id)) return { ...s, compare: s.compare.filter((x) => x !== a.id) }
      if (s.compare.length >= MAX_COMPARE || !bearingById(a.id)) return s
      return { ...s, compare: [...s.compare, a.id] }
    }
    case 'reset':
      return { ...DEFAULTS, view: s.view === '3d' ? '3d' : '2d', compare: [] }
  }
}

/** Cards that fit now but didn't at the last baseline (S1.3). */
export const newIds = (s: State) => {
  if (!s.baseline) return [] as string[]
  const before = new Set(s.baseline)
  return fitIds(s).filter((id) => !before.has(id))
}

/** Parse saved state. Returns null when the stored value is unreadable or from another version (S1.18). */
export function parseSaved(raw: string | null): State | null | 'empty' {
  if (raw === null) return 'empty'
  try {
    const o = JSON.parse(raw) as Partial<State>
    if (!o || typeof o !== 'object' || o.v !== 2) return null
    const s: State = { ...DEFAULTS, ...o, v: 2 }
    if (!finite(s.shaft) || s.shaft <= 0 || !finite(s.bore) || !finite(s.width)) return null
    s.bore = clampBore(Math.round(s.bore), s.shaft)
    s.width = clampWidth(Math.round(s.width))
    // A saved material that isn't offered for that part any more (e.g. a PLA shaft before D18) falls back to the default.
    if (!allowedFor('shaft', s.shaftMat)) s.shaftMat = DEFAULTS.shaftMat
    if (!allowedFor('housing', s.housingMat)) s.housingMat = DEFAULTS.housingMat
    if (!Array.isArray(s.compare)) s.compare = []
    s.compare = s.compare.filter((id) => typeof id === 'string' && bearingById(id)).slice(0, MAX_COMPARE)
    if (s.tried && bearingById(s.tried)?.d !== s.shaft) s.tried = null
    if (s.view !== '2d' && s.view !== '3d') s.view = '2d'
    if (s.load !== null && !(finite(s.load) && s.load > 0)) s.load = null
    s.baseline = null // "New" marks are about the last change in this visit, not a reload
    return s
  } catch {
    return null
  }
}

export { SHAFT_SIZES }

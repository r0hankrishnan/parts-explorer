// ?debug measurements (G7): cursor-to-handle gap (px), pointermove → next paint (ms), 3D fps.
export interface DebugValues {
  gapPx: number | null
  moveMs: number | null
  maxGapPx: number
  maxMoveMs: number
  fps: number | null
}

export const DEBUG_ON = typeof location !== 'undefined' && new URLSearchParams(location.search).has('debug')

let values: DebugValues = { gapPx: null, moveMs: null, maxGapPx: 0, maxMoveMs: 0, fps: null }
const subs = new Set<(v: DebugValues) => void>()

export function report(p: Partial<DebugValues>) {
  if (!DEBUG_ON) return
  values = { ...values, ...p }
  if (p.gapPx != null) values.maxGapPx = Math.max(values.maxGapPx, p.gapPx)
  if (p.moveMs != null) values.maxMoveMs = Math.max(values.maxMoveMs, p.moveMs)
  subs.forEach((f) => f(values))
}

export function resetMax() {
  values = { ...values, maxGapPx: 0, maxMoveMs: 0 }
  subs.forEach((f) => f(values))
}

export function subscribe(f: (v: DebugValues) => void) {
  subs.add(f)
  f(values)
  return () => {
    subs.delete(f)
  }
}

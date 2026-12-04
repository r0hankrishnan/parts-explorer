// ?debug overlay (G7): live R4/R5/R7 measurements for the click checks.
import { useEffect, useState } from 'react'
import { DEBUG_ON, resetMax, subscribe, type DebugValues } from './debugBus'

const f = (n: number | null, d = 1) => (n == null ? '–' : n.toFixed(d))

export function DebugOverlay() {
  const [v, setV] = useState<DebugValues | null>(null)
  useEffect(() => (DEBUG_ON ? subscribe(setV) : undefined), [])
  if (!DEBUG_ON || !v) return null
  return (
    <div className="debug" data-testid="debug" role="status">
      <span>gap {f(v.gapPx)} px (max {f(v.maxGapPx)})</span>
      <span>move → paint {f(v.moveMs)} ms (max {f(v.maxMoveMs)})</span>
      <span>{f(v.fps, 0)} fps</span>
      <button type="button" className="debug-reset" onClick={resetMax}>Clear max</button>
    </div>
  )
}

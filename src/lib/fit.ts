// Fit engine (R3, R7). Pure functions; no React.
// A bearing fits when its bore d equals the shaft, its outer diameter D ≤ housing bore and its width B ≤ axial width.
import { BEARINGS, bearingsForShaft, type Bearing } from './catalog'
import { boreMin, BORE_MAX } from './housing'

export interface Space {
  shaft: number
  bore: number
  width: number
}

export interface Row {
  bearing: Bearing
  fits: boolean
  /** R3 wording, e.g. "Outer diameter 4 mm too big", "Width 2 mm too wide". */
  reasons: string[]
  /** mm by which D exceeds the bore (0 when it clears). */
  overD: number
  /** mm by which B exceeds the width (0 when it clears). */
  overB: number
}

const r = (n: number) => Math.round(n * 100) / 100

export function fitReasons(b: Bearing, s: Space): string[] {
  const out: string[] = []
  if (b.D > s.bore) out.push(`Outer diameter ${r(b.D - s.bore)} mm too big`)
  if (b.B > s.width) out.push(`Width ${r(b.B - s.width)} mm too wide`)
  return out
}

export const fits = (b: Bearing, s: Space) => b.d === s.shaft && b.D <= s.bore && b.B <= s.width

export function evaluate(b: Bearing, s: Space): Row {
  const overD = Math.max(0, r(b.D - s.bore))
  const overB = Math.max(0, r(b.B - s.width))
  return { bearing: b, fits: fits(b, s), reasons: fitReasons(b, s), overD, overB }
}

export interface List {
  /** Fitting bearings, load rating high to low. */
  fits: Row[]
  /** Bearings for this shaft that don't fit, closest first. */
  near: Row[]
}

const miss = (row: Row) => row.overD + row.overB

/** The tray list (R7): every bearing for the shaft, split into Fits and Near misses. */
export function listFor(s: Space): List {
  const fitsRows: Row[] = []
  const near: Row[] = []
  for (const b of BEARINGS) {
    if (b.d !== s.shaft) continue
    const row = evaluate(b, s)
    if (row.fits) fitsRows.push(row)
    else near.push(row)
  }
  fitsRows.sort((a, b) => b.bearing.Cr - a.bearing.Cr || a.bearing.id.localeCompare(b.bearing.id))
  near.sort((a, b) => miss(a) - miss(b) || b.bearing.Cr - a.bearing.Cr || a.bearing.id.localeCompare(b.bearing.id))
  return { fits: fitsRows, near }
}

export const fitCount = (s: Space) => bearingsForShaft(s.shaft).filter((b) => fits(b, s)).length

/** The smallest bore and width that make bearing b fit, never shrinking the current space (R6 fix). */
export const minFix = (b: Bearing, s: Space) => ({ bore: Math.max(s.bore, b.D), width: Math.max(s.width, b.B) })

export interface Change {
  bore?: number
  width?: number
}

/** S1.9: the smallest single change (bore, width, or both) that makes at least one bearing fit. null if one already fits or none exists. */
export function smallestChangeToFit(s: Space): Change | null {
  const list = bearingsForShaft(s.shaft)
  if (!list.length || list.some((b) => fits(b, s))) return null
  let best: { cost: number; change: Change } | null = null
  for (const b of list) {
    if (b.D > BORE_MAX) continue
    const change: Change = {}
    if (b.D > s.bore) change.bore = b.D
    if (b.B > s.width) change.width = b.B
    const both = change.bore !== undefined && change.width !== undefined ? 1000 : 0
    const cost = both + (change.bore ? change.bore - s.bore : 0) + (change.width ? change.width - s.width : 0)
    if (!best || cost < best.cost) best = { cost, change }
  }
  return best?.change ?? null
}

/** Fit count at every whole-mm bore from shaft + 2 to 80 (the chart, R7). */
export function fitsVsBore(shaft: number, width: number, from = boreMin(shaft), to = BORE_MAX) {
  const list = bearingsForShaft(shaft).filter((b) => b.B <= width)
  const out: { bore: number; count: number }[] = []
  for (let bore = from; bore <= to; bore++) out.push({ bore, count: list.filter((b) => b.D <= bore).length })
  return out
}

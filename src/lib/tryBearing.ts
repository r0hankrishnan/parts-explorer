// R6: the result of trying a bearing (Try button or drop on the drawing). Pure.
import { type Bearing } from './catalog'
import { fitCount, fitReasons, fits, minFix, type Space } from './fit'
import { outsideDiameter } from './housing'
import { assembly, type Weights } from './weight'

export interface TryInput extends Space {
  shaftDensity: number
  housingDensity: number
  /** The bearing currently in the drawing, if any (the "before" of the deltas). */
  current?: Bearing | null
}

export interface Fix {
  bore: number
  width: number
  housingBefore: number
  housingAfter: number
  assemblyAfter: number
  fitsBefore: number
  fitsAfter: number
  odBefore: number
  odAfter: number
  odGrows: boolean
}

export interface TryResult {
  bearing: Bearing
  fits: boolean
  reasons: string[]
  before: Weights
  after: Weights
  /** after − before, per row. */
  delta: { shaft: number; housing: number; bearing: number; assembly: number }
  fix: Fix | null
}

export function tryBearing(input: TryInput, bearing: Bearing): TryResult {
  const space: Space = { shaft: input.shaft, bore: input.bore, width: input.width }
  const w = { ...space, shaftDensity: input.shaftDensity, housingDensity: input.housingDensity }
  const before = assembly({ ...w, bearing: input.current ?? null })
  const after = assembly({ ...w, bearing })
  const ok = fits(bearing, space)
  let fix: Fix | null = null
  if (!ok) {
    const to = minFix(bearing, space)
    const fixed = assembly({ ...w, ...to, bearing })
    fix = {
      bore: to.bore,
      width: to.width,
      housingBefore: after.housing,
      housingAfter: fixed.housing,
      assemblyAfter: fixed.assembly,
      fitsBefore: fitCount(space),
      fitsAfter: fitCount({ ...space, ...to }),
      odBefore: outsideDiameter(space.bore),
      odAfter: outsideDiameter(to.bore),
      odGrows: outsideDiameter(to.bore) > outsideDiameter(space.bore),
    }
  }
  return {
    bearing,
    fits: ok,
    reasons: fitReasons(bearing, space),
    before,
    after,
    delta: {
      shaft: after.shaft - before.shaft,
      housing: after.housing - before.housing,
      bearing: after.bearing - before.bearing,
      assembly: after.assembly - before.assembly,
    },
    fix,
  }
}

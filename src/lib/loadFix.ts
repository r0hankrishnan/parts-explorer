// Load check (style guide §8.8b, D14): when the chosen bearing's rating is below the load, list the bearings for
// this shaft that are rated high enough and the smallest housing space each needs. Pure, no React.
import { bearingsForShaft, type Bearing } from './catalog'
import { fits, minFix, type Space } from './fit'

export interface StrongerOption {
  bearing: Bearing
  /** Housing space it needs: the current values, grown only where it has to. */
  bore: number
  width: number
  fitsNow: boolean
}

/** Bearings rated at least `load` kN for this shaft: ones that fit now first, then the smallest space change. */
export function strongerOptions(space: Space, load: number, limit = 3): StrongerOption[] {
  return bearingsForShaft(space.shaft)
    .filter((b) => b.Cr >= load)
    .map((b) => ({ bearing: b, ...minFix(b, space), fitsNow: fits(b, space) }))
    .sort(
      (a, b) =>
        Number(b.fitsNow) - Number(a.fitsNow) ||
        a.bore - space.bore + (a.width - space.width) - (b.bore - space.bore + (b.width - space.width)) ||
        b.bearing.Cr - a.bearing.Cr,
    )
    .slice(0, limit)
}

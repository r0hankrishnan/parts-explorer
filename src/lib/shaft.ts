// R8: shaft size accepts any number; explain sizes with no standard bearing bore in our catalog.
import { SHAFT_SIZES } from './catalog'

/** The shaft field's range (D3: any number, explained when it isn't a standard bore). */
export const SHAFT_MIN = 1
export const SHAFT_MAX = 78

export type ShaftStatus =
  | { kind: 'standard' }
  | { kind: 'nonStandard'; suggestions: number[] }
  | { kind: 'outOfRange'; suggestions: number[] }

export function shaftStatus(n: number, sizes: readonly number[] = SHAFT_SIZES): ShaftStatus {
  const lo = sizes[0]
  const hi = sizes[sizes.length - 1]
  if (n < lo) return { kind: 'outOfRange', suggestions: [lo] }
  if (n > hi) return { kind: 'outOfRange', suggestions: [hi] }
  if (sizes.includes(n)) return { kind: 'standard' }
  const below = [...sizes].reverse().find((s) => s < n)!
  const above = sizes.find((s) => s > n)!
  return { kind: 'nonStandard', suggestions: [below, above] }
}

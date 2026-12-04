// Weights in grams (R3, R6). Pure; densities in g/cm³, sizes in mm.
import { type Bearing } from './catalog'
import { outsideDiameter } from './housing'

export const SHAFT_LENGTH_MM = 60
export const STEEL_DENSITY = 7.85
/** A ball bearing weighs about 65% of a solid steel ring of the same size (used when NSK lists no mass). */
export const BEARING_FILL = 0.65

const ringVolumeCm3 = (outerMm: number, innerMm: number, lengthMm: number) =>
  (Math.PI / 4) * ((outerMm / 10) ** 2 - (innerMm / 10) ** 2) * (lengthMm / 10)

export const shaftMass = (d: number, density: number, lengthMm = SHAFT_LENGTH_MM) => ringVolumeCm3(d, 0, lengthMm) * density

/** Ring housing: outside Ø (grows with the bore) minus bore, as wide as the axial space (G9). */
export const housingMass = (bore: number, width: number, density: number) =>
  ringVolumeCm3(outsideDiameter(bore), bore, width) * density

export interface BearingMass {
  g: number
  estimate: boolean
}

export function bearingMass(b: Bearing): BearingMass {
  if (typeof b.mass === 'number') return { g: b.mass, estimate: false }
  return { g: BEARING_FILL * ringVolumeCm3(b.D, b.d, b.B) * STEEL_DENSITY, estimate: true }
}

export interface Weights {
  shaft: number
  housing: number
  bearing: number
  bearingEstimate: boolean
  assembly: number
}

export interface WeightInput {
  shaft: number
  bore: number
  width: number
  shaftDensity: number
  housingDensity: number
  bearing?: Bearing | null
}

export function assembly(w: WeightInput): Weights {
  const s = shaftMass(w.shaft, w.shaftDensity)
  const h = housingMass(w.bore, w.width, w.housingDensity)
  const bm = w.bearing ? bearingMass(w.bearing) : { g: 0, estimate: false }
  return { shaft: s, housing: h, bearing: bm.g, bearingEstimate: bm.estimate, assembly: s + h + bm.g }
}

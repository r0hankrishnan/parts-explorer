import { describe, expect, it } from 'vitest'
import { bearingById, materialByName } from '../catalog'
import { assembly, bearingMass, housingMass, shaftMass } from '../weight'

const steel = materialByName('Carbon steel').density
const al = materialByName('Aluminum 6061').density
const near = (got: number, want: number) => expect(Math.abs(got - want)).toBeLessThanOrEqual(0.1)
const base = { shaft: 12, width: 10, shaftDensity: steel, housingDensity: al }

describe('weight', () => {
  it('R3 steel shaft 12 × 60 = 53.3 g', () => near(shaftMass(12, steel), 53.3))
  it('R3 Al 6061 housing width 10: bore 28 = 36.4 g, bore 34 = 28.5 g, bore 32 = 31.3 g', () => {
    near(housingMass(28, 10, al), 36.4)
    near(housingMass(34, 10, al), 28.5)
    near(housingMass(32, 10, al), 31.3)
  })
  it('R3 housing uses grown outside Ø: bore 46 = 12.5 g', () => near(housingMass(46, 10, al), 12.47))
  it('R3 6001 ≈ 20.5 g (estimate flagged); 6201 = 37.0 g (catalog)', () => {
    const a = bearingMass(bearingById('6001')!)
    near(a.g, 20.5)
    expect(a.estimate).toBe(true)
    const b = bearingMass(bearingById('6201')!)
    near(b.g, 37.0)
    expect(b.estimate).toBe(false)
  })
  it('R6 assembly: none 89.7 g, with 6001 110.2 g, 6201 at bore 32 121.6 g', () => {
    near(assembly({ ...base, bore: 28 }).assembly, 89.7)
    near(assembly({ ...base, bore: 28, bearing: bearingById('6001') }).assembly, 110.2)
    near(assembly({ ...base, bore: 32, bearing: bearingById('6201') }).assembly, 121.6)
  })
})

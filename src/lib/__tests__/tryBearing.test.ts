import { describe, expect, it } from 'vitest'
import { bearingById, materialByName } from '../catalog'
import { tryBearing } from '../tryBearing'

const steel = materialByName('Carbon steel').density
const al = materialByName('Aluminum 6061').density
const near = (got: number, want: number) => expect(Math.abs(got - want)).toBeLessThanOrEqual(0.1)
const at = (shaft: number, bore: number, width: number) => ({ shaft, bore, width, shaftDensity: steel, housingDensity: al })

describe('tryBearing', () => {
  it('R6 try 6001 at 28/10: fits, assembly 89.7 → 110.2 (+20.5 g)', () => {
    const t = tryBearing(at(12, 28, 10), bearingById('6001')!)
    expect(t.fits).toBe(true)
    expect(t.fix).toBeNull()
    near(t.before.assembly, 89.7)
    near(t.after.assembly, 110.2)
    near(t.delta.assembly, 20.5)
  })
  it('R6 try 6201 at 28/10: fix bore 32, housing 36.4 → 31.3 g, assembly 121.6 g, fits 2 → 4, outside Ø stays 50', () => {
    const t = tryBearing(at(12, 28, 10), bearingById('6201')!)
    expect(t.fits).toBe(false)
    expect(t.reasons).toEqual(['Outer diameter 4 mm too big'])
    const f = t.fix!
    expect(f.bore).toBe(32)
    expect(f.width).toBe(10)
    near(f.housingBefore, 36.4)
    near(f.housingAfter, 31.3)
    near(f.assemblyAfter, 121.6)
    expect([f.fitsBefore, f.fitsAfter]).toEqual([2, 4])
    expect([f.odBefore, f.odAfter, f.odGrows]).toEqual([50, 50, false])
  })
  it('R6 fix that grows outside Ø: shaft 30 width 16 bore 60, try 6206 → bore 62, Ø 66 → 68, fits 4 → 6', () => {
    const f = tryBearing(at(30, 60, 16), bearingById('6206')!).fix!
    expect(f.bore).toBe(62)
    expect([f.odBefore, f.odAfter, f.odGrows]).toEqual([66, 68, true])
    expect([f.fitsBefore, f.fitsAfter]).toEqual([4, 6])
  })
})

// Named tests for R3 and R7 (build-plan Phase 1). Never change an expected number.
import { describe, expect, it } from 'vitest'
import { bearingById, bearingsForShaft, BEARINGS, SHAFT_SIZES } from '../catalog'
import { fitReasons, fitsVsBore, listFor, smallestChangeToFit } from '../fit'

const ids = (rows: { bearing: { id: string } }[]) => rows.map((r) => r.bearing.id)
const b = (id: string) => bearingById(id)!

describe('fit', () => {
  it('R3 shaft 12 bore 28 width 10: 6001 and 7001AW fit', () => {
    expect(ids(listFor({ shaft: 12, bore: 28, width: 10 }).fits).sort()).toEqual(['6001', '7001AW'])
  })
  it('R3 6201 reason: Outer diameter 4 mm too big', () => {
    expect(fitReasons(b('6201'), { shaft: 12, bore: 28, width: 10 })).toEqual(['Outer diameter 4 mm too big'])
  })
  it('R3 6301 reasons: Outer diameter 9 mm too big, Width 2 mm too wide', () => {
    expect(fitReasons(b('6301'), { shaft: 12, bore: 28, width: 10 })).toEqual(['Outer diameter 9 mm too big', 'Width 2 mm too wide'])
  })
  it('R3 R7 bore 34 width 10: 4 fit', () => {
    expect(ids(listFor({ shaft: 12, bore: 34, width: 10 }).fits).sort()).toEqual(['6001', '6201', '7001AW', '7201AW'])
  })
  it('R3 shaft 10 bore 24 width 9: 6800 and 6900 fit', () => {
    expect(ids(listFor({ shaft: 10, bore: 24, width: 9 }).fits).sort()).toEqual(['6800', '6900'])
  })
  it('R3 catalog: 50 bearings, every shaft size has at least 6', () => {
    expect(BEARINGS).toHaveLength(50)
    expect(SHAFT_SIZES).toEqual([10, 12, 15, 17, 20, 25, 30])
    expect(SHAFT_SIZES.map((s) => bearingsForShaft(s).length)).toEqual([6, 6, 8, 8, 8, 6, 8])
    for (const s of SHAFT_SIZES) expect(bearingsForShaft(s).length).toBeGreaterThanOrEqual(6)
  })
  it('R7 list at three bores (28, 32, 34): fits 2, 4, 4; near misses keep reasons', () => {
    for (const [bore, n] of [[28, 2], [32, 4], [34, 4]]) {
      const l = listFor({ shaft: 12, bore, width: 10 })
      expect(l.fits).toHaveLength(n)
      expect(l.fits.length + l.near.length).toBe(6)
      for (const row of l.near) expect(row.reasons.length).toBeGreaterThan(0)
    }
    const near28 = listFor({ shaft: 12, bore: 28, width: 10 }).near
    expect(near28.find((r) => r.bearing.id === '6201')!.reasons).toEqual(['Outer diameter 4 mm too big'])
  })
  it('R7 near misses sorted closest first; fits sorted by load rating', () => {
    const l = listFor({ shaft: 12, bore: 28, width: 10 })
    expect(ids(l.fits)).toEqual(['7001AW', '6001']) // Cr 6.35 > 5.6
    const miss = l.near.map((r) => r.overD + r.overB)
    expect(miss).toEqual([...miss].sort((x, y) => x - y))
    expect(ids(l.near).slice(0, 2).sort()).toEqual(['6201', '7201AW'])
    const cr = l.fits.map((r) => r.bearing.Cr)
    expect(cr).toEqual([...cr].sort((x, y) => y - x))
  })
  it('fitsVsBore shaft 12 width 10: 27→0, 28→2, 31→2, 32→4, 37→4', () => {
    const m = new Map(fitsVsBore(12, 10).map((p) => [p.bore, p.count]))
    expect([27, 28, 31, 32, 37].map((x) => m.get(x))).toEqual([0, 2, 2, 4, 4])
    expect(fitsVsBore(12, 10)[0].bore).toBe(14)
    expect(fitsVsBore(12, 10).slice(-1)[0].bore).toBe(80)
  })
  it('smallestChangeToFit shaft 12 width 10 bore 20 → bore 28', () => {
    expect(smallestChangeToFit({ shaft: 12, bore: 20, width: 10 })).toEqual({ bore: 28 })
    expect(smallestChangeToFit({ shaft: 12, bore: 28, width: 10 })).toBeNull()
  })
  it('speed: list for every bore 14–80 computes in under 5 ms', () => {
    listFor({ shaft: 12, bore: 28, width: 10 }) // warm up
    const t0 = performance.now()
    for (let bore = 14; bore <= 80; bore++) listFor({ shaft: 12, bore, width: 10 })
    expect(performance.now() - t0).toBeLessThan(5)
  })
})

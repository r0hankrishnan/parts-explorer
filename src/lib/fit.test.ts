// Unit tests for the fit engine. Run with `npm test`. AI-assisted (Claude); see ATTRIBUTION.md.
import { describe, expect, it } from 'vitest'
import { CATALOG, SHAFT_SIZES, byId } from '../data/catalog'
import { autoFit, evaluate, evaluateAll, forShaft, ranges, upgrades, type Space } from './fit'

const base: Space = { shaft: 20, bore: 44, width: 14, minC: 0, axial: false }

describe('catalog', () => {
  it('covers every shaft size with several bearings', () => {
    for (const d of SHAFT_SIZES) expect(forShaft(d).length).toBeGreaterThanOrEqual(8)
  })
  it('has unique ids and sane dimensions', () => {
    expect(new Set(CATALOG.map((b) => b.id)).size).toBe(CATALOG.length)
    for (const b of CATALOG) {
      expect(b.D).toBeGreaterThan(b.d)
      expect(b.B).toBeGreaterThan(0)
      expect(b.C).toBeGreaterThan(0)
    }
  })
})

describe('evaluate', () => {
  it('fits a 6004 (42 x 12) in a 44 x 14 housing with spare room', () => {
    const r = evaluate(byId('6004')!, base)
    expect(r.fit).toBe(true)
    expect(r.overD).toBe(-2)
    expect(r.overB).toBe(-2)
  })
  it('treats an exact match as a fit', () => {
    expect(evaluate(byId('6204')!, { ...base, bore: 47 }).fit).toBe(true)
  })
  it('reports the 6204 as 3 mm too large for a 44 mm bore, and fixable', () => {
    const r = evaluate(byId('6204')!, base)
    expect(r.fit).toBe(false)
    expect(r.overD).toBe(3)
    expect(r.fixable).toBe(true)
    expect(r.long[0]).toContain('3 mm larger')
  })
  it('blocks low load ratings, which resizing cannot fix', () => {
    const r = evaluate(byId('6004')!, { ...base, minC: 20 })
    expect(r.fit).toBe(false)
    expect(r.fixable).toBe(false)
  })
  it('blocks cylindrical and needle bearings when there is axial load', () => {
    const s = { ...base, bore: 60, width: 24, axial: true }
    expect(evaluate(byId('NU 204 ECP')!, s).fit).toBe(false)
    expect(evaluate(byId('NK 20/16')!, s).fit).toBe(false)
    expect(evaluate(byId('30204')!, s).fit).toBe(true)
  })
})

describe('housing changes', () => {
  it('auto-fit grows the housing just enough and never shrinks it', () => {
    expect(autoFit(byId('NU 2204 ECP')!, base)).toEqual({ bore: 47, width: 18 })
    expect(autoFit(byId('61804')!, base)).toEqual({ bore: 44, width: 14 })
  })
  it('after auto-fit the bearing fits', () => {
    for (const b of forShaft(20)) {
      const s = { ...base, ...autoFit(b, base) }
      expect(evaluate(b, s).fit).toBe(true)
    }
  })
  it('suggests growing the bore to 47 mm from 44 mm, raising the best rating', () => {
    const u = upgrades(base)
    expect(u.bore?.to).toBe(47)
    expect(u.bore?.unlocks).toContain('6204')
    expect(u.bore!.bestAfter).toBeGreaterThan(u.bore!.bestBefore)
  })
  it('slider ranges reach every bearing for each shaft size', () => {
    for (const d of SHAFT_SIZES) {
      const r = ranges(d)
      const s = { shaft: d, bore: r.boreMax, width: r.widthMax, minC: 0, axial: false }
      expect(evaluateAll(s).every((x) => x.fit)).toBe(true)
      expect(r.boreMin).toBeGreaterThan(d)
    }
  })
})

// D14 load check: stronger bearings for the shaft and the space each needs.
import { describe, expect, it } from 'vitest'
import { strongerOptions } from '../loadFix'

const alex = { shaft: 12, bore: 28, width: 10 }

describe('strongerOptions (D14)', () => {
  it('8 kN on a 12 mm shaft: 7201AW at bore 32 first, then the 37 × 12 bearings', () => {
    expect(strongerOptions(alex, 8).map((o) => [o.bearing.id, o.bore, o.width, o.fitsNow])).toEqual([
      ['7201AW', 32, 10, false],
      ['6301', 37, 12, false],
      ['7301AW', 37, 12, false],
    ])
  })
  it('6 kN: 7001AW already fits the current space and comes first', () => {
    const o = strongerOptions(alex, 6)
    expect(o[0].bearing.id).toBe('7001AW')
    expect(o[0].fitsNow).toBe(true)
    expect([o[0].bore, o[0].width]).toEqual([28, 10])
  })
  it('never shrinks the space and returns nothing when no bearing is rated high enough', () => {
    expect(strongerOptions({ shaft: 12, bore: 40, width: 15 }, 8).every((o) => o.bore === 40 && o.width === 15)).toBe(true)
    expect(strongerOptions(alex, 100)).toEqual([])
  })
})

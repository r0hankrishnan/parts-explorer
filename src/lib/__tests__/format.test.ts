import { describe, expect, it } from 'vitest'
import { delta, dims, grams, mm } from '../format'

describe('format', () => {
  it('units and signs: "28 mm", "110.2 g", "+20.5 g", "−5.1 g" (U+2212), "no change", "12 × 28 × 8 mm"', () => {
    expect(mm(28)).toBe('28 mm')
    expect(grams(110.2)).toBe('110.2 g')
    expect(delta(20.5)).toBe('+20.5 g')
    expect(delta(-5.1)).toBe('−5.1 g')
    expect(delta(0.01)).toBe('no change')
    expect(dims({ d: 12, D: 28, B: 8 })).toBe('12 × 28 × 8 mm')
  })
})

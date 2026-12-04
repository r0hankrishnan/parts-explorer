import { describe, expect, it } from 'vitest'
import { shaftStatus } from '../shaft'

describe('shaft', () => {
  it('R8 12 is standard; 11 → suggest [10, 12]; 12.5 → [12, 15]; 8 → out of range [10]; 31 → out of range [30]', () => {
    expect(shaftStatus(12)).toEqual({ kind: 'standard' })
    expect(shaftStatus(11)).toEqual({ kind: 'nonStandard', suggestions: [10, 12] })
    expect(shaftStatus(12.5)).toEqual({ kind: 'nonStandard', suggestions: [12, 15] })
    expect(shaftStatus(8)).toEqual({ kind: 'outOfRange', suggestions: [10] })
    expect(shaftStatus(31)).toEqual({ kind: 'outOfRange', suggestions: [30] })
  })
})

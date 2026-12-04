import { describe, expect, it } from 'vitest'
import { outsideDiameter } from '../housing'

describe('housing', () => {
  it('R3 outside Ø: bore 34 → 50, 44 → 50, 45 → 51, 46 → 52, 62 → 68', () => {
    expect([34, 44, 45, 46, 62].map(outsideDiameter)).toEqual([50, 50, 51, 52, 68])
  })
})

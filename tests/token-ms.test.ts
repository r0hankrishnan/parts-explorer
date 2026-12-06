// The production build minifies "3000ms" to "3s"; reading it with parseFloat made the 3D overlap pulse every 3 ms (flashing).
import { describe, expect, it } from 'vitest'
import { parseMs } from '../src/styles/token'

describe('duration tokens', () => {
  it('reads ms and s the same way', () => {
    expect([parseMs('3000ms'), parseMs('3s'), parseMs('1.2s'), parseMs(' 400ms '), parseMs('0ms'), parseMs('0s')]).toEqual([3000, 3000, 1200, 400, 0, 0])
  })
  it('returns NaN for an unset token', () => {
    expect(parseMs('')).toBeNaN()
  })
})

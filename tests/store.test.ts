// Workspace store: S1.0 defaults, S1.18 corrupt storage, R6 Try / Apply fix, S1.3 New, S1.20 compare limit.
import { describe, expect, it } from 'vitest'
import { DEFAULTS, newIds, parseSaved, reducer, weightsOf, type State } from '../src/state/store'

const run = (s: State, ...as: Parameters<typeof reducer>[1][]) => as.reduce(reducer, s)

describe('store', () => {
  it('S1.0 first run is Alex’s 12 / 28 / 10 joint: 2 fit, 89.7 g, hint on', () => {
    expect([DEFAULTS.shaft, DEFAULTS.bore, DEFAULTS.width, DEFAULTS.shaftMat, DEFAULTS.housingMat]).toEqual([12, 28, 10, 'Carbon steel', 'Aluminum 6061'])
    expect(Math.abs(weightsOf(DEFAULTS).assembly - 89.7)).toBeLessThanOrEqual(0.1)
    expect(DEFAULTS.hint).toBe(true)
  })
  it('S1.18 corrupt or old saved state gives defaults (null) and empty storage is a first run', () => {
    expect(parseSaved('{{{')).toBeNull()
    expect(parseSaved('{"v":1,"shaft":12}')).toBeNull()
    expect(parseSaved('"hello"')).toBeNull()
    expect(parseSaved(null)).toBe('empty')
    const ok = parseSaved(JSON.stringify({ ...DEFAULTS, bore: 999, width: -3, shaftMat: 'Unobtainium', compare: ['6001', 'nope', 7] }))
    expect(ok && ok !== 'empty' && [ok.bore, ok.width, ok.shaftMat, ok.compare]).toEqual([80, 4, 'Carbon steel', ['6001']])
  })
  it('R6 Try 6201 then Apply fix: bore 32, assembly 121.6 g, 6201 and 7201AW are New', () => {
    const s = run(DEFAULTS, { type: 'try', id: '6201' }, { type: 'applyFix' })
    expect(s.bore).toBe(32)
    expect(Math.abs(weightsOf(s).assembly - 121.6)).toBeLessThanOrEqual(0.1)
    expect(newIds(s).sort()).toEqual(['6201', '7201AW'])
    expect(newIds(run(s, { type: 'changeStart' }))).toEqual([])
  })
  it('clamps the bore to shaft + 2 … 80 and the width to 4 … 25; shaft change clears the tried bearing', () => {
    expect(run(DEFAULTS, { type: 'bore', bore: 3 }).bore).toBe(14)
    expect(run(DEFAULTS, { type: 'bore', bore: 300 }).bore).toBe(80)
    expect(run(DEFAULTS, { type: 'width', width: 99 }).width).toBe(25)
    expect(run(DEFAULTS, { type: 'try', id: '6001' }, { type: 'shaft', shaft: 10 }).tried).toBeNull()
  })
  it('S1.20 compare holds 3', () => {
    const s = run(DEFAULTS, ...['6001', '6201', '6301', '7001AW'].map((id) => ({ type: 'compare' as const, id })))
    expect(s.compare).toEqual(['6001', '6201', '6301'])
  })
  it('Reset returns to the first run (hint back)', () => {
    const s = run(DEFAULTS, { type: 'dragEnd' }, { type: 'bore', bore: 40 }, { type: 'reset' })
    expect([s.bore, s.hint]).toEqual([28, true])
  })
})

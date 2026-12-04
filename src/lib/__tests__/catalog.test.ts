import { describe, expect, it } from 'vitest'
import { BEARINGS } from '../catalog'

describe('catalog', () => {
  it('R7 links: 8 series pages (7001AW, 7201AW, 7301AW, 6800, 6000, 7000AW, 6200, 7300BW), all https', () => {
    const series = BEARINGS.filter((b) => b.linkKind === 'series').map((b) => b.id)
    expect(series.sort()).toEqual(['7001AW', '7201AW', '7301AW', '6800', '6000', '7000AW', '6200', '7300BW'].sort())
    for (const b of BEARINGS) expect(b.link.startsWith('https://')).toBe(true)
  })
})

// The favicon is a static file (browsers can't read CSS variables there), so its color must equal --color-primary.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { COLORS } from '../src/styles/tokens.manifest'

describe('app mark (style guide §7.1)', () => {
  it('public/favicon.svg uses exactly --color-primary', () => {
    const svg = readFileSync('public/favicon.svg', 'utf8')
    const hexes = [...new Set(svg.match(/#[0-9A-Fa-f]{6}/g))]
    expect(hexes).toEqual([COLORS['color-primary']])
  })
  it('index.html links it as the browser icon, relative to the Pages base path', () => {
    expect(readFileSync('index.html', 'utf8')).toContain('<link rel="icon" type="image/svg+xml" href="%BASE_URL%favicon.svg" />')
  })
})

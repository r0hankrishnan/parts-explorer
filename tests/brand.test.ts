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
  it('public/favicon.svg is well-formed XML (Firefox shows no icon otherwise; e.g. "--" inside a comment)', () => {
    const svg = readFileSync('public/favicon.svg', 'utf8')
    for (const c of svg.match(/<!--([\s\S]*?)-->/g) ?? []) expect(c.slice(4, -3)).not.toContain('--')
    expect(svg.trim()).toMatch(/^<svg [^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"[\s\S]*<\/svg>$/)
    const opens = (svg.match(/<(g|svg)\b/g) ?? []).length
    const closes = (svg.match(/<\/(g|svg)>/g) ?? []).length
    expect(opens).toBe(closes)
  })
  it('index.html links it as the browser icon (SVG, plus PNG for browsers without SVG icons), relative to the Pages base path', () => {
    const html = readFileSync('index.html', 'utf8')
    expect(html).toContain('<link rel="icon" type="image/svg+xml" href="%BASE_URL%favicon.svg" />')
    expect(html).toContain('<link rel="icon" type="image/png" sizes="32x32" href="%BASE_URL%favicon-32.png" />')
    expect(html).toContain('<link rel="apple-touch-icon" href="%BASE_URL%apple-touch-icon.png" />')
  })
  it('the PNG icons exist at the sizes linked (32 and 180 px)', () => {
    const size = (f: string) => {
      const b = readFileSync(f)
      return [b.readUInt32BE(16), b.readUInt32BE(20)]
    }
    expect(size('public/favicon-32.png')).toEqual([32, 32])
    expect(size('public/apple-touch-icon.png')).toEqual([180, 180])
  })
})

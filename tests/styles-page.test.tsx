// R2: the Styles page shows one of everything: every manifest token name and every icon name appears.
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { StyleGuide } from '../src/pages/StyleGuide'
import { COLORS, ICONS, SIZES } from '../src/styles/tokens.manifest'
import { MATERIALS } from '../src/lib/catalog'

const html = renderToString(<StyleGuide />)

describe('Styles page (R2)', () => {
  it.each(Object.keys({ ...COLORS, ...SIZES }))('shows token --%s', (name) => {
    expect(html).toContain(`--${name}`)
  })
  it.each([...ICONS])('shows icon %s', (name) => {
    expect(html).toContain(`>${name}<`)
  })
  it('shows every material swatch labeled data', () => {
    for (const m of MATERIALS) expect(html).toContain(m.name)
    expect(html.match(/\(catalog data\)/g)).toHaveLength(MATERIALS.length) // 12 since D18 (was 9)
  })
  it('shows all 4 button variants, 4 pills, a number field (normal and invalid), a select and a segmented control', () => {
    for (const v of ['btn-primary', 'btn-secondary', 'btn-tonal', 'btn-ghost', 'pill-fits', 'pill-conflict', 'pill-new', 'pill-type', 'is-invalid', '<select', 'role="radiogroup"']) expect(html).toContain(v)
  })
})

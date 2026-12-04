// Copy helpers (style guide §10–§11): one line, sentence case, "28 mm".
import { type Bearing, type Material } from '../lib/catalog'
import { type Change } from '../lib/fit'
import { num } from '../lib/format'
import { type TryResult } from '../lib/tryBearing'

export function shoulderLine(b: Bearing) {
  if (b.da_min === undefined || b.Da_max === undefined || b.r_min === undefined) return null
  return `Shaft shoulder ≥ ${num(b.da_min)} mm, housing shoulder ≤ ${num(b.Da_max)} mm, corner radius ≤ ${num(b.r_min)} mm`
}

/** First word of a material name, for notes: "Aluminum 6061" → "Aluminum". */
const family = (m: Material) => m.name.split(' ')[0]

/**
 * Mounting notes for one bearing, given the shaft and housing materials (D18, style guide §8.6).
 * The first line says how to size the housing bore; the rest are what the materials change.
 */
export function mountingNotes(b: Bearing, shaft: Material, housing: Material): string[] {
  const D = num(b.D)
  const notes: string[] = []
  switch (housing.housingFit) {
    case 'printed':
      notes.push(`Print the bore at ${D} mm, then test the fit`)
      notes.push('Printed plastic creeps and loosens over time: add a retaining lip or adhesive')
      break
    case 'creeps':
      notes.push(`Bore housing to ${D} mm for a light press fit`)
      notes.push('Plastic creeps and loosens over time: add a retaining lip or adhesive')
      break
    case 'expands':
      notes.push(`Bore housing to ${D} mm for a light press fit`)
      notes.push(`${family(housing)} expands more than the bearing when warm: fit slightly tighter or add a retaining ring`)
      break
    default:
      notes.push(`Bore housing to ${D} mm for a light press fit`)
  }
  if (shaft.shaftNote === 'soft') notes.push(`${family(shaft)} shaft: the bearing seat wears, so keep loads light or add a steel sleeve`)
  if (shaft.shaftNote === 'galls') notes.push(`${family(shaft)} shaft: grease the seat before pressing to stop galling`)
  return notes
}

export function fixLine(t: TryResult) {
  const f = t.fix
  if (!f) return ''
  const parts: string[] = []
  if (t.reasons.some((r) => r.startsWith('Outer'))) parts.push(`bore at least ${f.bore} mm`)
  if (t.reasons.some((r) => r.startsWith('Width'))) parts.push(`width at least ${f.width} mm`)
  return `Fix: ${parts.join(' and ')}`
}

export function changeLabel(c: Change) {
  if (c.bore !== undefined && c.width !== undefined) return `Set bore to ${c.bore} mm and width to ${c.width} mm`
  if (c.bore !== undefined) return `Set bore to ${c.bore} mm`
  return `Set width to ${c.width} mm`
}

export const countText = (fit: number, near: number) => `${fit} fit, ${near} near ${near === 1 ? 'miss' : 'misses'}`

/** Chart text alternative (WCAG 1.1.1): "At 28 mm, 2 fit. Next step: 32 mm, 4 fit." */
export function chartSummary(points: { bore: number; count: number }[], bore: number) {
  const now = points.find((p) => p.bore === bore)?.count ?? 0
  const next = points.find((p) => p.bore > bore && p.count > now)
  return `At ${bore} mm, ${now} fit.${next ? ` Next step: ${next.bore} mm, ${next.count} fit.` : ''}`
}

/** "a" or "an" before a spoken number: an 8, an 11, an 18, an 80…; a 12, a 12.5. */
export function article(n: number) {
  const whole = String(Math.trunc(Math.abs(n)))
  return whole.startsWith('8') || whole === '11' || whole === '18' ? 'an' : 'a'
}

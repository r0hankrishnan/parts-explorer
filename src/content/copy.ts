// Copy helpers (style guide §10–§11): one line, sentence case, "28 mm".
import { type Bearing } from '../lib/catalog'
import { type Change } from '../lib/fit'
import { num } from '../lib/format'
import { type TryResult } from '../lib/tryBearing'

export function shoulderLine(b: Bearing) {
  if (b.da_min === undefined || b.Da_max === undefined || b.r_min === undefined) return null
  return `Shaft shoulder ≥ ${num(b.da_min)} mm · Housing shoulder ≤ ${num(b.Da_max)} mm · Corner radius ≤ ${num(b.r_min)} mm`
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

export const countText = (fit: number, near: number) => `${fit} fit · ${near} near ${near === 1 ? 'miss' : 'misses'}`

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

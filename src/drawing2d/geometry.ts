// 2D drawing geometry (style guide §9). Everything in millimetres; the SVG viewBox is in mm, so
// getScreenCTM() turns the pointer straight into mm. Pure (no React, no DOM).
import { SHAFT_LENGTH_MM } from '../lib/weight'

/** Drafting constants from style guide §9, in screen px (converted with pxPerMm at render time). */
export const CENTERLINE_DASH_PX = [12, 3, 2, 3] // ISO 128 chain line
export const HIDDEN_DASH_PX = [4, 3]
export const ARROW_PX = 6
export const MARGIN_MM = 10 // view fits the outside Ø plus 10 mm margin

export interface Box {
  x: number
  y: number
  w: number
  h: number
}

/** View box that fits the housing outside Ø (+ margin) and the 60 mm shaft, matched to the canvas aspect. */
export function viewBoxFor(outsideD: number, width: number, aspect: number): Box {
  const a = aspect > 0 && Number.isFinite(aspect) ? aspect : 1.6
  let h = outsideD + 2 * MARGIN_MM + 8 // + room for the width dimension above
  const w = Math.max(SHAFT_LENGTH_MM + 2 * MARGIN_MM + 40, width + 80, h * a) // room for dimension labels on the right
  h = w / a
  return { x: -w / 2 + 15, y: -h / 2 - 4, w, h }
}

/** Pointer (client px) → drawing mm, using the SVG's current screen transform (R4: no drift on resize). */
export function clientToMm(svg: SVGSVGElement, clientX: number, clientY: number) {
  const m = svg.getScreenCTM()
  if (!m) return null
  const p = new DOMPoint(clientX, clientY).matrixTransform(m.inverse())
  return { x: p.x, y: p.y }
}

/** Bore handle sits on the housing bore (upper half, y = −bore/2); dragging it up grows the bore. */
export const boreFromMm = (y: number) => -2 * y
/** Width handle sits on the right side face (x = width/2); the housing is symmetric about x = 0. */
export const widthFromMm = (x: number) => 2 * x

export interface BearingShape {
  /** Ring thickness (radial), ball pitch radius, ball radius. */
  t: number
  pitch: number
  ball: number
}

export function bearingShape(d: number, D: number): BearingShape {
  const s = (D - d) / 2
  return { t: s * 0.28, pitch: (d + D) / 4, ball: s * 0.32 }
}

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

/** Upper-half overlap of a bearing (d, D, B) with the housing at (bore, width): the part that doesn't fit. */
export function overlapRects(b: { d: number; D: number; B: number }, bore: number, width: number): Rect[] {
  const out: Rect[] = []
  if (b.D > bore) {
    const w = Math.min(b.B, width)
    out.push({ x: -w / 2, y: -b.D / 2, w, h: (b.D - bore) / 2 })
  }
  if (b.B > width) {
    const e = (b.B - width) / 2
    out.push({ x: -b.B / 2, y: -b.D / 2, w: e, h: (b.D - b.d) / 2 })
    out.push({ x: width / 2, y: -b.D / 2, w: e, h: (b.D - b.d) / 2 })
  }
  return out
}

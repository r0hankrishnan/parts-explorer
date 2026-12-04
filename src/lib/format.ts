// Display formatting (style guide §11). Number, space, unit; true minus U+2212.
export const MINUS = '−'
export const TIMES = '×'

/** Whole mm unless the value has a .5 (catalog precision). */
export const num = (n: number) => String(Math.round(n * 10) / 10).replace('-', MINUS)
export const mm = (n: number) => `${num(n)} mm`
export const grams = (g: number) => `${(Math.round(g * 10) / 10).toFixed(1)} g`
export const kN = (n: number) => `${n} kN`

/** "+20.5 g", "−5.1 g" or "no change" (rounded to 0.1 g). */
export function delta(g: number) {
  const r = Math.round(g * 10) / 10
  if (r === 0) return 'no change'
  return `${r > 0 ? '+' : MINUS}${Math.abs(r).toFixed(1)} g`
}

/** d × D × B: "12 × 28 × 8 mm". */
export const dims = (b: { d: number; D: number; B: number }) => `${num(b.d)} ${TIMES} ${num(b.D)} ${TIMES} ${num(b.B)} mm`

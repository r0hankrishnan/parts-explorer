// Read a token at runtime (for canvas and three.js, which can't use CSS vars directly).
import type { COLORS } from './tokens.manifest';
export function token(name: keyof typeof COLORS | string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();
}
/** A px-valued token as a number (for SVG geometry that must be converted to mm), e.g. tokenPx('size-13') → 13. */
export function tokenPx(name: string, fallback = 0): number {
  if (typeof document === 'undefined') return fallback
  const v = parseFloat(token(name))
  return Number.isFinite(v) ? v : fallback
}
/** A CSS time as milliseconds. The production CSS minifier rewrites "3000ms" as "3s", so both units must be read. */
export function parseMs(v: string): number {
  const n = parseFloat(v)
  if (!Number.isFinite(n)) return NaN
  return /\d\s*s$/i.test(v.trim()) && !/ms$/i.test(v.trim()) ? n * 1000 : n
}
/** A duration token in ms, e.g. tokenMs('dur-pulse') → 3000 whether the CSS says "3000ms" or "3s". */
export function tokenMs(name: string, fallback = 0): number {
  if (typeof document === 'undefined') return fallback
  const v = parseMs(token(name))
  return Number.isFinite(v) ? v : fallback
}

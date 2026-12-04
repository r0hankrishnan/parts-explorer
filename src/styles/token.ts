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

// Read a token at runtime (for canvas and three.js, which can't use CSS vars directly).
import type { COLORS } from './tokens.manifest';
export function token(name: keyof typeof COLORS | string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(`--${name}`).trim();
}

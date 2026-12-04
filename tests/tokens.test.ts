import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { COLORS, SIZES, CONTRAST, ICONS } from '../src/styles/tokens.manifest';

// Old prototype files that still use old token names. Phase 3 migrates them and must EMPTY this list
// (and delete src/styles/legacy/). Never add a new file here.
export const LEGACY_FILES: string[] = [
  'src/pages/Compare.tsx',
  'src/pages/StyleGuide.tsx',
];

const css = readFileSync('src/styles/tokens.css', 'utf8');
const defined = Object.fromEntries([...css.matchAll(/--([\w-]+):\s*([^;]+);/g)].filter(m => !css.slice(0, m.index).includes('@media')).map(m => [m[1], m[2].trim()]));
const walk = (d: string): string[] => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const lum = (h: string) => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

describe('style guide tokens', () => {
  it('tokens.css defines exactly the style guide tokens, with the same values', () => {
    expect(defined).toEqual({ ...COLORS, ...SIZES });
  });
  it.each(CONTRAST)('%s on %s meets %s:1', (fg, bg, min) => {
    expect(ratio(COLORS[fg], COLORS[bg])).toBeGreaterThanOrEqual(min);
  });
  // src/styles/legacy/ is skipped until Phase 3 deletes it (build-plan.md).
  it('every var(--x) used in src exists in tokens.css', () => {
    const missing: string[] = [];
    for (const f of walk('src').filter(f => /\.(css|tsx?)$/.test(f) && !f.endsWith('tokens.css') && !f.includes('styles/legacy') && !LEGACY_FILES.includes(f)))
      for (const m of readFileSync(f, 'utf8').matchAll(/var\(--([\w-]+)/g)) if (!(m[1] in defined)) missing.push(`${f}: --${m[1]}`);
    expect(missing).toEqual([]);
  });
  it('the icon registry exports exactly the 17 style-guide icons', () => {
    const src = readFileSync('src/ui/icons.ts', 'utf8');
    const names = src.match(/\{([^}]+)\}/)![1].split(',').map(s => s.trim()).filter(Boolean);
    expect([...names].sort()).toEqual([...ICONS].sort());
  });
});

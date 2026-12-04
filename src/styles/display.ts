// Drawing settings (style guide §16, D9). The only place display numbers live; defaults = style guide.
type Range = { kind: 'range'; def: number; min: number; max: number; step: number };
type Choice<T extends string> = { kind: 'choice'; def: T; options: readonly T[] };
export const DISPLAY = {
  outlinePx: { kind: 'range', def: 1.5, min: 1, max: 2.5, step: 0.25 },
  hatchPx: { kind: 'range', def: 1, min: 0.5, max: 1.5, step: 0.25 },
  hatchSpacingMm: { kind: 'range', def: 2, min: 1, max: 4, step: 0.5 },
  sectionHatchDeg: { kind: 'choice', def: '45', options: ['30', '45', '60'] },
  conflictHatch: { kind: 'choice', def: '-45', options: ['-45', '0', 'cross'] },
  handlePx: { kind: 'range', def: 12, min: 8, max: 16, step: 1 },
  showBalls: { kind: 'choice', def: 'yes', options: ['yes', 'no'] },
  lowerHalf: { kind: 'choice', def: 'exterior', options: ['exterior', 'section'] },
  dimensions: { kind: 'choice', def: 'show', options: ['show', 'hide'] },
  cutaway: { kind: 'choice', def: 'quarter', options: ['quarter', 'half', 'none'] },
  closeCutawayEndViews: { kind: 'choice', def: 'yes', options: ['yes', 'no'] },
  bearingColor: { kind: 'choice', def: 'status', options: ['status', 'tint'] },
  metalness: { kind: 'range', def: 0.6, min: 0, max: 1, step: 0.05 },
  roughness: { kind: 'range', def: 0.4, min: 0, max: 1, step: 0.05 },
  interferenceOpacity: { kind: 'range', def: 0.55, min: 0.2, max: 0.9, step: 0.05 },
  axisWidget: { kind: 'choice', def: 'mono', options: ['mono', 'rgb'] },
  cameraMs: { kind: 'range', def: 400, min: 0, max: 800, step: 50 },
} as const satisfies Record<string, Range | Choice<string>>;
// CAD-convention axis colors, used only when axisWidget = 'rgb' (style guide §16).
// eslint-disable-next-line style/no-raw-visual-values -- the one documented exception
export const AXIS_RGB = ['#C0392B', '#2E8B57', '#1F5FA8'] as const;
export type DisplayKey = keyof typeof DISPLAY;
export type Display = { [K in DisplayKey]: (typeof DISPLAY)[K] extends Range ? number : (typeof DISPLAY)[K]['def'] | string };
export const defaults = (): Display => Object.fromEntries(Object.entries(DISPLAY).map(([k, v]) => [k, v.def])) as Display;
export function clampDisplay(raw: unknown): Display {
  const out = defaults(); if (!raw || typeof raw !== 'object') return out;
  for (const [k, spec] of Object.entries(DISPLAY)) {
    const v = (raw as Record<string, unknown>)[k];
    if (spec.kind === 'range' && typeof v === 'number' && Number.isFinite(v)) (out as Record<string, unknown>)[k] = Math.min(spec.max, Math.max(spec.min, v));
    if (spec.kind === 'choice' && typeof v === 'string' && (spec.options as readonly string[]).includes(v)) (out as Record<string, unknown>)[k] = v;
  }
  return out;
}
const KEY = 'bfe:display:v1';
export const loadDisplay = (): Display => { try { return clampDisplay(JSON.parse(localStorage.getItem(KEY) ?? 'null')); } catch { return defaults(); } };
export const saveDisplay = (d: Display) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* private mode: keep in memory */ } };

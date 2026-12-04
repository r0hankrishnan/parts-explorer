import { describe, it, expect } from 'vitest';
import { DISPLAY, defaults, clampDisplay } from '../src/styles/display';
describe('Drawing settings (style guide §16)', () => {
  it('defaults match the style guide', () => {
    expect(defaults()).toMatchObject({ outlinePx: 1.5, hatchPx: 1, hatchSpacingMm: 2, sectionHatchDeg: '45', conflictHatch: '-45', handlePx: 12, cutaway: 'quarter', closeCutawayEndViews: 'yes', metalness: 0.6, roughness: 0.4, interferenceOpacity: 0.55, axisWidget: 'mono', cameraMs: 400 });
  });
  it('clamps out-of-range numbers', () => { expect(clampDisplay({ outlinePx: 99, handlePx: -3 })).toMatchObject({ outlinePx: 2.5, handlePx: 8 }); });
  it('ignores unknown options and junk', () => { expect(clampDisplay({ cutaway: 'exploded', metalness: 'shiny' })).toMatchObject({ cutaway: 'quarter', metalness: 0.6 }); });
  it('corrupt input gives defaults', () => { expect(clampDisplay('{{{')).toEqual(defaults()); expect(clampDisplay(null)).toEqual(defaults()); });
  it('handle hit area never drops below 24 px', () => { expect(DISPLAY.handlePx.max).toBeLessThanOrEqual(24); });
});

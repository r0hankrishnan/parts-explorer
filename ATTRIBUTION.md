# Attribution

## AI-generated code

All source files in this repository were generated with Claude (Anthropic), working from our team's design, prototypes and direction. Each file carries an "AI-assisted (Claude)" header comment. The team reviewed the code and is responsible for it.

Prompts used (in order):

1. "Mockup this product. Make it a working prototype" (with the project description and assignment)
2. "Instead, can the viewfinder be a nice 3D mockup that allows for 3D manipulation (rotation) with an axis in the lower right of the viewfinder that lets you snap to XYZ axes and also follows the rotations applied to the object? The 3D object should look like it does in real life and when we hover on a particular bearing, we should see a realistic 3D render inserted into the space. If we're hovering on one that doesn't fit, we should see it inserted in a different color with the specific section that intersections with the housing highlighted and an option to auto-adjust the housing to fit that bearing. Also get rid of the weird symbols, are they there for a reason? Like the Ø."
3. A request to fix the 3D view not loading in the Claude viewer.
4. Planning questions about turning the prototype into a working web app, followed by a request to build it in Vite + React with a repo named parts-explorer.

<!-- Team: replace items 3 and 4 with the exact prompt text from the chat, as the course requires exact prompts for non-code AI use. -->

## Libraries

- [three.js](https://threejs.org) (MIT), including OrbitControls and RoomEnvironment from its examples
- [React](https://react.dev) (MIT), [Vite](https://vitejs.dev) (MIT), [Vitest](https://vitest.dev) (MIT), vite-plugin-singlefile (MIT)
- [Hanken Grotesk](https://fonts.google.com/specimen/Hanken+Grotesk) via Google Fonts (SIL Open Font License)

## Data

Bearing dimensions follow standard ISO dimension series. Load ratings are approximate values in the style of manufacturer catalogs and are not copied from or certified by any manufacturer.

## Dec 4 planning and enforcement kit (AI-assisted)
- Style-guide enforcement (eslint-rules/style-tokens.js, .stylelintrc.json, src/styles/tokens.css, tokens.manifest.ts, token.ts, display.ts, src/ui/icons.ts, tests/*.test.ts) was written with Claude (claude.ai) and tested before handoff.
- docs/ (style guide, screen list, requirements review, build plan, repo setup, decision log) was drafted with Claude from the team's research and requirements; every design decision was made by the team (docs/decision-log-and-ai-use.md, D1–D10, with the exact prompts).
- docs/look-reference.html is a Claude-written reference page for the 2D drawing, drag and 3D cutaway.

## AI-generated code (Claude Code build sessions)
Per-phase log (fill in as you go):
- Phase 1 (2026-12-04): numbers engine in src/lib (catalog.ts, fit.ts, housing.ts, weight.ts, shaft.ts, tryBearing.ts, format.ts) with 23 named Vitest tests in src/lib/__tests__/; old catalog.ts and its tests deleted; temporary src/legacy/adapter.ts so the old UI compiles; .stylelintrc.json and the Pages workflow recreated from docs/repo-setup.md.
- Phase 2 (2026-12-04): 2D half-section drawing in SVG mm units (src/drawing2d: Drawing2D.tsx, useSvgDrag.ts, geometry.ts) with getScreenCTM drag, pointer capture on the svg and keyboard sliders; new store (src/state, key bfe:v2); new Workspace shell and app.css on tokens; ?debug overlay (src/debug); Playwright tracking test e2e/drag.spec.ts (3 tests).
- Phase 3 (2026-12-04): components on tokens and Carbon icons (Button, NumberField, Select, Segmented, Pill, Tooltip, Help, Banner, BearingCard, Tray, FixPanel, WeightsPanel), Try and card drag-and-drop (useCardDrag), Apply fix with "New" cards, catalog/series links, Copy ID, load and shoulder lines, top bar with Compare and Reset; deleted the Setup screen, hover preview, old 3D viewer and src/styles/legacy; CI runs npm run check. e2e/workspace.spec.ts (5 tests).
- Phase 4 (2026-12-04): new three.js viewer ported from docs/look-reference.html (src/three/viewer.ts, lazy Viewer3D.tsx): token colors, catalog material colors, outside Ø grows, tried bearing with interference volume, hatched cutaway caps that close in end views (D8), eased presets with overflow, mono/RGB axis widget, fps in ?debug, WebGL-unavailable banner; Drawing settings panel (src/components/DrawingSettings.tsx, D9). e2e/view3d.spec.ts (2 tests).
- Phase 5 (2026-12-04): Fits-vs-bore chart, Compare page (same-scale sections, max 3, other-shaft pill, empty state), Hello styles page (all tokens, swatches, type, 17 icons, component states, drawing legend), crash fallback (S4), corrupt-storage banner, reset confirm, glossary tooltips, Tab order; tests/styles-page.test.tsx and tests/store.test.ts; e2e/ta.spec.ts (7 tests).

## Data
Bearing dimensions, load ratings, masses and links: NSK online catalog (nsk.com), collected by the team (src/data/catalog.json). Fonts: IBM Plex (SIL OFL). Icons: IBM Carbon (Apache 2.0). 3D: three.js (MIT).

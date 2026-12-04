# Attribution

## AI-generated code
Large parts of this code were written with Claude Code (Anthropic) from prompts written by the team (the phase prompts in docs/build-plan.md). The team reviewed, tested and can explain every file. Per-session log:
- Phase 1 (2026-12-04): numbers engine in src/lib (catalog.ts, fit.ts, housing.ts, weight.ts, shaft.ts, tryBearing.ts, format.ts) with 23 named Vitest tests in src/lib/__tests__/; old catalog.ts and its tests deleted; temporary src/legacy/adapter.ts so the old UI compiles; .stylelintrc.json and the Pages workflow recreated from docs/repo-setup.md.
- Phase 2 (2026-12-04): 2D half-section drawing in SVG mm units (src/drawing2d: Drawing2D.tsx, useSvgDrag.ts, geometry.ts) with getScreenCTM drag, pointer capture on the svg and keyboard sliders; new store (src/state, key bfe:v2); new Workspace shell and app.css on tokens; ?debug overlay (src/debug); Playwright tracking test e2e/drag.spec.ts (3 tests).
- Phase 3 (2026-12-04): components on tokens and Carbon icons (Button, NumberField, Select, Segmented, Pill, Tooltip, Help, Banner, BearingCard, Tray, FixPanel, WeightsPanel), Try and card drag-and-drop (useCardDrag), Apply fix with "New" cards, catalog/series links, Copy ID, load and shoulder lines, top bar with Compare and Reset; deleted the Setup screen, hover preview, old 3D viewer and src/styles/legacy; CI runs npm run check. e2e/workspace.spec.ts (5 tests).
- Phase 4 (2026-12-04): new three.js viewer ported from docs/look-reference.html (src/three/viewer.ts, lazy Viewer3D.tsx): token colors, catalog material colors, outside Ø grows, tried bearing with interference volume, hatched cutaway caps that close in end views (D8), eased presets with overflow, mono/RGB axis widget, fps in ?debug, WebGL-unavailable banner; Drawing settings panel (src/components/DrawingSettings.tsx, D9). e2e/view3d.spec.ts (2 tests).
- Phase 5 (2026-12-04): Fits-vs-bore chart, Compare page (same-scale sections, max 3, other-shaft pill, empty state), Hello styles page (all tokens, swatches, type, 17 icons, component states, drawing legend), crash fallback (S4), corrupt-storage banner, reset confirm, glossary tooltips, Tab order; tests/styles-page.test.tsx and tests/store.test.ts; e2e/ta.spec.ts (7 tests).
- Phase 6 (2026-12-04): hardening only (no features): production build checked with `npm run preview` for console errors on #/ (2D and 3D), #compare and #styles; README and this file updated. GitHub Pages deploy not set up yet (demo runs on localhost).
- Copy reduction (2026-12-04): bearing cards compacted (notes behind an Information tooltip, icon-only Compare button, "Load rating" in a tooltip), weights rows without "no change"; tooltips now describe their control (aria-describedby); style guide v1.2 and screen list updated to match.
- Hover preview and settings state (2026-12-04): hovering a bearing card previews it as a dashed ghost in 2D and 3D (D11); Settings button pressed state "Editing drawing" with explicit tooltips; toolbar tooltips no longer clipped by the top bar; style guide v1.3, screen list S1.22; e2e/preview.spec.ts (3 tests).
- 3D overlap (2026-12-04): fixed the flickering interference volume (polygon offset, solid with plain caps); rings steel by default; hover pulse on the overlap with a new `--dur-pulse` token; removed the opacity setting (D12, style guide v1.4).

### Earlier prototype (before Dec 4)
The first prototype (replaced during the Dec 4 build) was generated with Claude (Anthropic) from these prompts:
1. "Mockup this product. Make it a working prototype" (with the project description and assignment)
2. "Instead, can the viewfinder be a nice 3D mockup that allows for 3D manipulation (rotation) with an axis in the lower right of the viewfinder that lets you snap to XYZ axes and also follows the rotations applied to the object? The 3D object should look like it does in real life and when we hover on a particular bearing, we should see a realistic 3D render inserted into the space. If we're hovering on one that doesn't fit, we should see it inserted in a different color with the specific section that intersections with the housing highlighted and an option to auto-adjust the housing to fit that bearing. Also get rid of the weird symbols, are they there for a reason? Like the Ø."
3. A request to fix the 3D view not loading in the Claude viewer.
4. Planning questions about turning the prototype into a working web app, followed by a request to build it in Vite + React with a repo named parts-explorer.

<!-- Team: replace items 3 and 4 with the exact prompt text from the chat, as the course requires exact prompts for non-code AI use. -->

## AI use outside code
Planning (requirements review, style guide, screen list, build plan) used Claude (claude.ai) with the prompts recorded in docs/decision-log-and-ai-use.md. All design decisions were made by the team (decision log D1–D12).
- Style-guide enforcement (eslint-rules/style-tokens.js, .stylelintrc.json, src/styles/tokens.css, tokens.manifest.ts, token.ts, display.ts, src/ui/icons.ts, tests/tokens.test.ts, tests/lint-rules.test.ts, tests/display.test.ts) was written with Claude (claude.ai) and tested before handoff. `.stylelintrc.json` was missing from the starter zip and was recreated by Claude Code from docs/repo-setup.md §4.
- docs/ (style guide, screen list, requirements review, build plan, repo setup, decision log) was drafted with Claude from the team's research and requirements.
- docs/look-reference.html is a Claude-written reference page for the 2D drawing, drag and 3D cutaway; src/three/viewer.ts and src/drawing2d/ port its logic.

## Data
Bearing dimensions, load ratings, masses and links: NSK online catalog (nsk.com), collected by the team (src/data/catalog.json). Masses marked "(est.)" are estimated as 0.65 × a solid steel ring of the same size. Fonts: IBM Plex (SIL OFL), self-hosted via @fontsource. Icons: IBM Carbon (Apache 2.0). 3D: three.js (MIT), including OrbitControls and RoomEnvironment from its examples. React, Vite, Vitest, Playwright (MIT / Apache 2.0).

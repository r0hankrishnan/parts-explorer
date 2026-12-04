# Bearing Fit Explorer (parts-explorer)

Front-end only (Vite + React 18 + TypeScript + three.js + Vitest). Deployed to GitHub Pages at /parts-explorer/ with hash routes (#/, #compare, #styles). No server: data is src/data/catalog.json.

## Sources of truth (read before changing anything)
- docs/requirements.md: R1–R8, hand calculations, gaps G1–G9
- docs/requirements-trace.md: the test that proves each requirement
- docs/style-guide.md: every visual value, component state and line of copy
- docs/screen-list.md: screens S1–S4, every state, data-testid names
- docs/glossary.md: bearing terms (tooltips come from here)
- docs/decision-log-and-ai-use.md: why things are the way they are (D1–D18), and the AI prompts
- docs/click-checks.md: the by-hand demo checklist
If a request conflicts with these docs, stop and say so. Don't silently pick one.

## Hard rules
1. No raw visual values. Colors, fonts, sizes, spacing, radius, shadows, z-index and durations come from src/styles/tokens.css via var(--…). three.js and canvas read colors with token('name') from src/styles/token.ts. Material colors come only from catalog.json.
2. Icons only from src/ui/icons.ts (18 Carbon icons). Never import lucide-react or @carbon/icons-react directly.
3. To add or change a token: update docs/style-guide.md, tokens.manifest.ts, tokens.css and the #styles page together. Ask the user first; it's a design decision.
4. Don't edit catalog.json rows for 10 or 12 mm shafts; the requirement numbers depend on them.
5. Every number in the requirements has a named Vitest test (see docs/requirements-trace.md). Don't change a test's expected number to make it pass; fix the code or stop and ask.
6. 2D drawing: SVG in millimetres; pointer → mm with getScreenCTM().inverse(); pointer capture on the <svg> element, not the handle; while dragging, the handle follows the cursor exactly and the values use Math.round(mm); snap the handle on release; no animation during a drag; refit the view only on drag end.
7. Copy: one line per message, sentence case, units as "28 mm", minus sign "−", reason format "Outer diameter 4 mm too big". Exact strings are in docs/style-guide.md §10–11.
8. Every interactive element gets the data-testid listed in docs/screen-list.md, a visible focus ring and keyboard support.
9. No new dependencies without asking.
10. Keep fit/weight logic pure (src/lib) and free of React so it stays testable.

## After every change
- Run `npm run check`. It must pass with 0 warnings before you say you're done.
- For visible changes, also run `npm run check:ui` (layout containment, tooltips, screen-reader checks; e2e/layout.spec.ts fails if any text spills out of its control or its container's 16 px inset) and `npm run build`, and add or update the matching line in docs/click-checks.md. Add any new UI state to the states e2e/layout.spec.ts visits.
- End each session with: what changed, which tests were added, and the commit message you suggest (with the AI credit line).

## AI attribution
Code is written with Claude Code. Every commit message ends with: "Co-authored with Claude Code (Anthropic)". Add each session's summary to ATTRIBUTION.md under "AI-generated code".

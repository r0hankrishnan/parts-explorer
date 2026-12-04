# Repo setup and style enforcement (Step 3, Dec 4 2026)

**Starting point:** `parts-explorer.zip`, the existing code with 2 commits. We keep it and change it; we don't start over.
**Look reference** (live 2D and 3D with knobs): https://claude.ai/artifact/RgoxfpMXz693kbmnUDAEU7
**Enforcement kit** (tested): `style-enforcement-kit.zip`. Copy its contents into the repo root as-is.

---

## 1. One-time setup (about 10 min, done by you, not Claude Code)
> **Update:** `parts-explorer-start.zip` already contains steps 4–7: the old code merged with the kit, docs/, catalog.json, CLAUDE.md, ATTRIBUTION.md and the scripts. Unzip it into your empty repo, run `npm ci`, then do steps 2, 3 and 8.
1. Unzip `parts-explorer.zip` and `cd` into it. Run `git log --oneline` and check that the 2 commits are there.
2. Make a **public** GitHub repo named `parts-explorer`. Then run `git remote add origin …` and `git push -u origin main`.
3. On GitHub: Settings → Pages → Source → **GitHub Actions**.
4. Make a folder `docs/` and copy into it, from this project: `style-guide.md`, `screen-list.md`, `requirements-review.md`, `decision-log-and-ai-use.md`, `glossary.md`, plus the Technical Requirements Draft as `requirements.md`. Claude Code reads these instead of guessing.
5. Unzip `style-enforcement-kit.zip` into the repo root. It contains:
   - `eslint-rules/`
   - `eslint.config.js` (merge with the existing one if there is one)
   - `.stylelintrc.json`
   - `src/styles/tokens.manifest.ts`, `token.ts` and the new `tokens.css` (this **replaces** the old one; Phase 1 migrates any old variable names)
   - `src/ui/icons.ts`
   - `tests/tokens.test.ts` and `tests/lint-rules.test.ts`
   - Delete the `fixtures/` folder once you've seen it fail and pass.
6. Copy `claude/catalog.json` to `src/data/catalog.json`.
7. Paste the CLAUDE.md below into the repo root, replacing the existing one.
8. Commit: "Add style guide enforcement and docs".

## 2. Target repo layout
| Path | Status | Contents |
|---|---|---|
| `src/data/catalog.json` | **new** (replaces `catalog.ts`) | 50 NSK bearings + 9 materials |
| `src/data/catalog.ts` | **delete** | old invented catalog |
| `src/lib/catalog.ts` | new | typed loader; adds `linkKind: 'exact' \| 'series'` (series when the link contains `/products/`) |
| `src/lib/fit.ts` | change | `fitReasons`, `fits`, `listFor`, `minFix`, `smallestChangeToFit`, `fitsVsBore`; R3 wording |
| `src/lib/weight.ts` | new | shaft, housing, bearing (catalog mass or 0.65 × steel ring), assembly |
| `src/lib/housing.ts` | new | `outsideDiameter(bore) = max(50, bore + 6)` |
| `src/lib/shaft.ts` | new | R8: `shaftStatus(n)` → `standard` / `nonStandard` with suggestions / `outOfRange` |
| `src/lib/tryBearing.ts` | new | R6: the result of a Try (weights, deltas, fix, fit count after the fix, outside-Ø change) |
| `src/lib/format.ts` | new | "28 mm", "110.2 g", "+20.5 g" / "−5.1 g", "12 × 28 × 8 mm" |
| `src/lib/__tests__/*.test.ts` | rewrite | named tests per Step 4; the old catalog tests are deleted |
| `src/state/store.ts` | change | one reducer; localStorage key `bfe:v2`; corrupt data → defaults + banner flag |
| `src/drawing2d/Drawing2D.tsx`, `useSvgDrag.ts`, `geometry.ts` | **new** | SVG in mm; `getScreenCTM()`; pointer capture on the `<svg>` (proved in the look reference) |
| `src/three/viewer.ts` | change | token colors, outside Ø grows, presets, close cutaway in end views |
| `src/three/Viewer3D.tsx` | new | React wrapper; `React.lazy` so three.js loads only when 3D is opened |
| `src/components/*` | change / new | Button, NumberField, Select, Segmented, Pill, BearingCard, Tray, FixPanel, WeightsPanel, FitsChart, Tooltip, Banner, HintStrip |
| `src/ui/icons.ts` | new | the only icon import point (17 Carbon icons) |
| `src/styles/display.ts` | new (D9) | the Drawing settings table (key, default, min, max, step, options) + `loadDisplay()` / `saveDisplay()` with clamping; tested by `tests/display.test.ts` |
| `src/components/DrawingSettings.tsx` | new (D9) | the panel that replaces the tray column (style guide §16) |
| `src/pages/Workspace.tsx`, `Compare.tsx`, `StyleGuide.tsx`, `CrashFallback.tsx` | change / new | S1–S4 |
| `src/pages/Setup.tsx` | **delete** | not in the wireframe (D7) |
| hover-preview code | **delete** | replaced by Try and drag (R6) |
| `src/debug/DebugOverlay.tsx` | new | `?debug`: cursor gap px, move → paint ms, fps |
| `e2e/drag.spec.ts` | new (optional) | Playwright: R4 tracking at 1280 and 1920 |
| `.github/workflows/deploy.yml` | change | runs `npm run check` **before** building; deploy is blocked if it fails |
| `ATTRIBUTION.md` | change | AI credit (see §8) |

## 3. Dependencies
```bash
npm uninstall lucide-react
npm i @carbon/icons-react @fontsource/ibm-plex-sans @fontsource/ibm-plex-mono
npm i -D eslint@9 typescript-eslint stylelint@16 stylelint-declaration-strict-value
npm i -D @playwright/test && npx playwright install chromium   # optional, for the R4 tracking test
```
- Fonts: import `@fontsource/ibm-plex-sans/400.css`, `500.css` and `600.css`, plus `@fontsource/ibm-plex-mono/500.css`, in `main.tsx`. Remove any Google Fonts `<link>`. Self-hosted fonts work offline at the demo.
- `package.json` must have `"type": "module"`. Vite projects already do; without it ESLint prints a warning.

**Scripts (package.json):**
```json
"dev": "vite",
"build": "tsc -b && vite build",
"preview": "vite preview",
"typecheck": "tsc --noEmit",
"lint": "eslint . --max-warnings 0",
"lint:css": "stylelint \"src/**/*.css\"",
"test": "vitest run",
"check": "npm run typecheck && npm run lint && npm run lint:css && npm run test",
"e2e": "playwright test"
```
`vite.config.ts` keeps `base: './'`. Relative asset paths work under /parts-explorer/ on Pages.

## 4. What the enforcement rejects (verified Dec 4)
| Layer | Tool | Rejects | Verified with |
|---|---|---|---|
| CSS | Stylelint `color-no-hex`, `color-named`, `function-disallowed-list` | Any hex, named color or rgb()/hsl() outside `tokens.css` | `fixtures/bad.css`: 12 errors; `good.css` passes |
| CSS | `declaration-strict-value` | Color, fill, stroke, font-size/family/weight, line-height, letter-spacing, margin, padding, gap, radius, shadow, z-index, durations and easing that aren't `var(--…)` | same |
| CSS | `unit-disallowed-list` | `px`/`rem`/`em` anywhere except layout sizes (width, height, grid columns, position) | same |
| TS/TSX | `style/no-raw-visual-values` (custom) | Hex or rgb strings anywhere; SVG `fill`/`stroke` not `var()`/`currentColor`/`url(#)`/`none`; inline `style` font, color, spacing, radius or shadow not `var()`; three.js `0x0b7a6b` and `new Color("teal")` | `tests/lint-rules.test.ts` (RuleTester, 13 cases) + `fixtures/Bad.tsx`: 7 errors |
| TS/TSX | `style/icons-only-from-allowlist` (custom) | `lucide-react` and other icon packages; importing Carbon anywhere except `src/ui/icons.ts`; any Carbon icon not among the 16 | same |
| Tests | `tests/tokens.test.ts` | `tokens.css` ≠ style guide manifest; any AA contrast pair failing; `var(--x)` used but not defined; icon registry ≠ the 17; Drawing settings defaults ≠ style guide, or values not clamped | 40 tests pass |

**Add in Phase 1:** `tests/styles-page.test.tsx` renders `#styles` and checks that every token name in the manifest and every icon name appears on the page (R2: "one of everything").

**What lint can't see, so it's covered elsewhere:**
- Colors built from strings at runtime: there are none. Canvas and three.js read colors through `token('color-fit')`.
- Material colors are data (`catalog.json`), and lint ignores JSON by design (style guide §2.8).
- Visual judgement (spacing looks off, wrong component state): covered by the click checks in Step 4.

**Changing a token** (for example after the look-reference review): edit `style-guide.md` → `tokens.manifest.ts` → `tokens.css` together, then add it to the styles page. The tests fail until all of them agree. That's deliberate: the style guide can't drift.

## 5. Checks to run after **every** change (put these in every Claude Code prompt)
```bash
npm run check          # typecheck + eslint + stylelint + vitest; must be 0 errors, 0 warnings
```
After any change you can see on screen, also run:
```bash
npm run build && npm run preview   # open http://localhost:4173/parts-explorer/  (catches Pages base-path bugs)
```
Then do the phase's click check (Step 4), then commit. Never commit while `check` is red.

## 6. CI (GitHub Actions: .github/workflows/pages.yml)
In the build job, before `npm run build`, add:
```yaml
      - run: npm ci
      - run: npm run check
      - run: npm run build
```
Keep the existing `upload-pages-artifact` (`path: dist`) and `deploy-pages` steps. A red check means nothing gets deployed, so a broken build can't reach the TA's link.

## 7. CLAUDE.md (paste into the repo root)
```markdown
# Bearing Fit Explorer (parts-explorer)

Front-end only (Vite + React 18 + TypeScript + three.js + Vitest). Deployed to GitHub Pages at /parts-explorer/ with hash routes (#/, #compare, #styles). No server: data is src/data/catalog.json.

## Sources of truth (read before changing anything)
- docs/requirements.md (R1–R7) and docs/requirements-review.md (edits, R8, gaps G1–G9)
- docs/style-guide.md: every visual value, component state and line of copy
- docs/screen-list.md: screens S1–S4, states S1.0–S1.20, data-testid names
- docs/glossary.md: bearing terms (tooltips come from here)
- docs/decision-log-and-ai-use.md: why things are the way they are (D1–D8)
If a request conflicts with these docs, stop and say so. Don't silently pick one.

## Hard rules
1. No raw visual values. Colors, fonts, sizes, spacing, radius, shadows, z-index and durations come from src/styles/tokens.css via var(--…). three.js and canvas read colors with token('name') from src/styles/token.ts. Material colors come only from catalog.json.
2. Icons only from src/ui/icons.ts (17 Carbon icons). Never import lucide-react or @carbon/icons-react directly.
3. To add or change a token: update docs/style-guide.md, tokens.manifest.ts, tokens.css and the #styles page together. Ask the user first; it's a design decision.
4. Don't edit catalog.json rows for 10 or 12 mm shafts; the requirement numbers depend on them.
5. Every number in the requirements has a named Vitest test (see docs/screen-list.md and the build plan). Don't change a test's expected number to make it pass; fix the code or stop and ask.
6. 2D drawing: SVG in millimetres; pointer → mm with getScreenCTM().inverse(); pointer capture on the <svg> element, not the handle; while dragging, the handle follows the cursor exactly and the values use Math.round(mm); snap the handle on release; no animation during a drag; refit the view only on drag end.
7. Copy: one line per message, sentence case, units as "28 mm", minus sign "−", reason format "Outer diameter 4 mm too big". Exact strings are in docs/style-guide.md §10–11.
8. Every interactive element gets the data-testid listed in docs/screen-list.md, a visible focus ring and keyboard support.
9. No new dependencies without asking.
10. Keep fit/weight logic pure (src/lib) and free of React so it stays testable.

## After every change
- Run `npm run check`. It must pass with 0 warnings before you say you're done.
- For visible changes, also run `npm run build`, and tell the user which click check to do.
- End each session with: what changed, which tests were added, and the commit message you suggest (with the AI credit line).

## AI attribution
Code is written with Claude Code. Every commit message ends with: "Co-authored with Claude Code (Anthropic)". Add each session's summary to ATTRIBUTION.md under "AI-generated code".
```

## 8. ATTRIBUTION.md: add these sections
```markdown
## AI-generated code
Large parts of this code were written with Claude Code (Anthropic) from prompts written by the team. The team reviewed, tested and can explain every file. Per-session log:
- Phase 1 (YYYY-MM-DD): … files … tests …

## AI use outside code
Planning (requirements review, style guide, screen list, build plan) used Claude (claude.ai) with the prompts recorded in docs/decision-log-and-ai-use.md. All design decisions were made by the team (decision log D1–D8).

## Data
Bearing dimensions, load ratings, masses and links: NSK online catalog (nsk.com), collected by the team. Fonts: IBM Plex (SIL OFL). Icons: IBM Carbon (Apache 2.0). 3D: three.js (MIT).
```

## 9. Using the look reference for 2D/3D changes
1. Open https://claude.ai/artifact/RgoxfpMXz693kbmnUDAEU7. It uses the real catalog and the real fit rules, and it applies the style guide defaults.
2. Change the knobs: line weights, hatch spacing and angle, conflict hatch style, handle size, lower half (outside view or mirrored section), cutaway, bearing color, metalness and roughness, axis widget (gray or CAD RGB), background, camera speed.
3. The controls sit in a sticky sidebar beside both views, which is the same layout as the in-app Drawing settings panel (D9), so every change is visible as you make it.
4. Click **Copy settings** and paste the JSON into the Phase 3 or Phase 4 prompt. A changed **default** also needs a style-guide edit (CLAUDE.md rule 3). Users can change things in the app panel without any code change.

**What's already decided and shown there** (point the TA at it if asked):
- Shaft not hatched (drafting convention: shafts aren't sectioned lengthwise).
- Conflict hatch at −45°, opposite to the section hatch.
- Live cursor-gap and ms readout. In headless testing the cursor stayed **1.5 px** from the handle (R4 allows 2 px).
- **D8 (accepted):** the 3D cutaway closes in Right and Left views, so the end view really is "circles inside circles" (R5). Otherwise the cutaway would show three-quarter rings.

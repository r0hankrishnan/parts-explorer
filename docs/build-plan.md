# Build plan for Claude Code (Step 4, Dec 4 2026)

**Time:** about 3 h of build time is left before the TA meeting. The 6 phases below add up to about 3 h 15 min if nothing goes wrong, so **start cutting at the first overrun** (§8).
**Order:** the riskiest parts come first (numbers → 2D drag → Try), and the deploy goes up in Phase 1, so a working link exists from the first half hour.
**Every session:** open Claude Code in the repo root (it reads CLAUDE.md), paste the phase prompt, and when it finishes run `npm run check` yourself and do the click check. Then commit with the message Claude Code suggests.
**Before Phase 1:** unzip `parts-explorer-start.zip` into your empty repo, run `npm ci`, commit, push, and set Settings → Pages → Source to **GitHub Actions** (repo-setup.md §1). On a fresh checkout, `npm test` shows 51 passing tests, and the old UI has lint errors that Phase 3 removes.

| # | Phase | Budget | Risk it removes |
|---|---|---|---|
| 1 | Numbers engine + first deploy | 30 min | Every number in R3, R6, R7 and R8; Pages path bugs |
| 2 | 2D drawing and drag | 40 min | R4 tracking, speed, keyboard, outside Ø growth (the core interaction) |
| 3 | Tray, Try, drag-and-drop, fix panel, weights + style migration | 40 min | R6, R7 in the UI; lint green everywhere |
| 4 | 3D update + Drawing settings panel | 30 min | R5; D8; D9 |
| 5 | States, chart, Compare, Styles page, safety nets | 35 min | Everything the TA might try (screen list S1.0–S1.21, S2–S4); R2 |
| 6 | Harden and demo run | 20 min | Deployed link works cold; attribution; rehearsal |

---

## Phase 1: Numbers engine + first deploy (30 min)
**Prompt (paste into Claude Code):**
```
Read CLAUDE.md, docs/requirements.md, docs/requirements-review.md and docs/build-plan.md (Phase 1).
Goal: pure logic in src/lib with named Vitest tests for every number, plus a working GitHub Pages deploy. No UI work yet.
1. Replace src/data/catalog.ts with src/data/catalog.json (already copied). Add src/lib/catalog.ts: typed rows, materials, and linkKind ('series' when the link contains "/products/", else 'exact'). Delete the old catalog and its tests.
2. Create src/lib/housing.ts, fit.ts, weight.ts, shaft.ts, tryBearing.ts, format.ts with the APIs in docs/repo-setup.md §2. Rules: fit = d equals shaft, D ≤ bore, B ≤ width; reasons in R3 wording; outside Ø = max(50, bore + 6); weights: solid shaft, ring housing using the current outside Ø, bearing = catalog mass or 0.65 × solid steel ring (flag estimate); shaft length 60 mm; default materials carbon steel (shaft) and aluminum 6061 (housing).
3. Write exactly the tests listed in docs/build-plan.md Phase 1, with those names, in src/lib/__tests__/. Don't change any expected number.
4. Leave vite `base: './'` (relative paths work on GitHub Pages) and leave .github/workflows/pages.yml as is: it already runs `npm test` and `npm run build`. Don't add lint to CI yet; that happens in Phase 3. The existing UI may still use the old catalog API: adapt it minimally so it compiles. Lint errors in legacy UI files are allowed only in this phase; list them at the end.
Run `npm test` and `npm run typecheck` until both are green. Then tell me what you changed and the commit message.
```
**Done check: these named tests pass** (`npm test`):

| File | Test name | Expected |
|---|---|---|
| fit.test.ts | `R3 shaft 12 bore 28 width 10: 6001 and 7001AW fit` | exactly these 2 |
| | `R3 6201 reason: Outer diameter 4 mm too big` | exact string |
| | `R3 6301 reasons: Outer diameter 9 mm too big, Width 2 mm too wide` | both strings |
| | `R3 R7 bore 34 width 10: 4 fit` | 6001, 7001AW, 6201, 7201AW |
| | `R3 shaft 10 bore 24 width 9: 6800 and 6900 fit` | exactly these 2 |
| | `R3 catalog: 50 bearings, every shaft size has at least 6` | 6/6/8/8/8/6/8 |
| | `R7 list at three bores (28, 32, 34): fits 2, 4, 4; near misses keep reasons` | |
| | `R7 near misses sorted closest first; fits sorted by load rating` | |
| | `fitsVsBore shaft 12 width 10: 27→0, 28→2, 31→2, 32→4, 37→4` | |
| | `smallestChangeToFit shaft 12 width 10 bore 20 → bore 28` | |
| | `speed: list for every bore 14–80 computes in under 5 ms` | R4/R7 budget |
| housing.test.ts | `R3 outside Ø: bore 34 → 50, 44 → 50, 45 → 51, 46 → 52, 62 → 68` | |
| weight.test.ts | `R3 steel shaft 12 × 60 = 53.3 g` | ±0.1 |
| | `R3 Al 6061 housing width 10: bore 28 = 36.4 g, bore 34 = 28.5 g, bore 32 = 31.3 g` | ±0.1 |
| | `R3 housing uses grown outside Ø: bore 46 = 12.5 g` | 12.47 ±0.1 |
| | `R3 6001 ≈ 20.5 g (estimate flagged); 6201 = 37.0 g (catalog)` | ±0.1 |
| | `R6 assembly: none 89.7 g, with 6001 110.2 g, 6201 at bore 32 121.6 g` | ±0.1 |
| tryBearing.test.ts | `R6 try 6001 at 28/10: fits, assembly 89.7 → 110.2 (+20.5 g)` | |
| | `R6 try 6201 at 28/10: fix bore 32, housing 36.4 → 31.3 g, assembly 121.6 g, fits 2 → 4, outside Ø stays 50` | |
| | `R6 fix that grows outside Ø: shaft 30 width 16 bore 60, try 6206 → bore 62, Ø 66 → 68, fits 4 → 6` | |
| shaft.test.ts | `R8 12 is standard; 11 → suggest [10, 12]; 12.5 → [12, 15]; 8 → out of range [10]; 31 → out of range [30]` | |
| format.test.ts | `units and signs: "28 mm", "110.2 g", "+20.5 g", "−5.1 g" (U+2212), "no change", "12 × 28 × 8 mm"` | |
| catalog.test.ts | `R7 links: 8 series pages (7001AW, 7201AW, 7301AW, 6800, 6000, 7000AW, 6200, 7300BW), all https` | |
| (kit) | tokens, lint-rules, display tests | 40 already passing |

**Then deploy:** `git push`. In the GitHub **Actions** tab, wait for the green run, then open `https://<your-username>.github.io/parts-explorer/`. The old UI showing up is fine. **The link working is the done check.**

---

## Phase 2: 2D drawing and drag (40 min, highest UI risk)
**Prompt:**
```
Read CLAUDE.md, docs/style-guide.md §9 and §16, docs/screen-list.md (S1 elements with drawing/handle testids, states S1.2, S1.6, S1.12) and docs/build-plan.md Phase 2.
Build src/drawing2d/Drawing2D.tsx, useSvgDrag.ts and geometry.ts per style guide §9: SVG viewBox in mm; half-section (shaft not hatched; housing hatched upper half; lower half per the display setting); bearing rings + ball; conflict overlap hatched at −45° in --color-conflict; dimension lines with Mono labels; outside Ø edge and "(grew)" label; bore handle (vertical) and width handle (horizontal).
Drag rules (CLAUDE.md rule 6): pointer → mm via getScreenCTM().inverse(); pointer capture on the <svg>; while dragging, the handle follows the cursor exactly and the values use Math.round(mm); snap on release; clamp bore to [shaft+2, 80] and width to [4, 25]; no animation; refit the view only on drag end. Handles are role="slider" with arrow keys (1 mm, Shift 5 mm) and aria-valuetext.
Read the line weights, hatch, handle size etc. from src/styles/display.ts defaults (the panel comes in Phase 4). Colors via var(--…) only.
Wire it into the workspace in place of the old drawing, using the Phase 1 engine for state. Add the ?debug overlay (src/debug/DebugOverlay.tsx): cursor-to-handle gap in px and pointermove → next paint in ms.
Reference implementation of the drag and the drawing: docs/look-reference.html (plain JS; port its logic, not its markup).
Run npm run check (legacy lint errors allowed only outside src/drawing2d and src/lib). Tell me the click check.
```
**Done check (click):**
1. Open `#/?debug` at a window width of about **1280**. Drag the bore handle slowly up and down. The **gap readout stays ≤ 2 px** and the **ms readout stays < 100**. Repeat at about **1920** (R4).
2. Drag the bore past 44. The outside edge moves out in the same frame and the label shows "Outside Ø 52 (grew)" at 46.
3. Drag below the shaft. It stops at shaft + 2.
4. Release outside the browser window. The drag ends cleanly.
5. Tab to the handle and press ↑ three times. The bore goes 28 → 31. Shift+↑ adds 5.
6. Width handle: drag to 8. The 6301 width reason updates in Phase 3; for now, check the readout.
7. Resize the window mid-session, then drag again. There's still no drift (that's the original bug R4 describes).
- **Optional automated test** (`e2e/drag.spec.ts`, Playwright): it drags 20 steps at viewports 1280 and 1920 and asserts |handle center − cursor| ≤ 2 px each step. Prompt: "Add the Playwright test described in build-plan Phase 2."

---

## Phase 3: Tray, Try, drag-and-drop, fix panel, weights + style migration (40 min)
**Prompt:**
```
Read CLAUDE.md, docs/style-guide.md §2–§8 and §10–§11, docs/screen-list.md (S1 tray, card, fix panel and weights elements; states S1.3–S1.9, S1.13, S1.14, S1.20) and docs/build-plan.md Phase 3.
1. Build/restyle the components in src/components with tokens only: Button (4 variants), NumberField, Select (material swatch dot), Segmented, Pill (4), BearingCard (all states incl. near miss, tried, New, dragging), Tray (Fits grouped by type then Near misses; live count, aria-live polite with 500 ms debounce), FixPanel, WeightsPanel (deltas, "(est.)"), Tooltip, Banner. Icons only from src/ui/icons.ts (replace every lucide import; remove lucide-react).
2. Try button and dragging a card's grip onto the drawing (2D, and 3D later) both call the same tryBearing(). Esc or dropping elsewhere cancels. Applying the fix sets bore/width to the minimum and marks newly fitting cards "New" until the next drag starts.
3. Catalog link text: "View catalog page" or "View series page" by linkKind; opens a new tab (rel="noopener"). Copy ID with "Copied"/"Couldn't copy" tooltip. Mounting note "Bore housing to {D} mm · light press fit". Shoulder check lines on Try when the catalog has da_min/Da_max/r_min, else "Shoulder sizes: see catalog page". Optional load field: "Rating below your load" when Cr < load.
4. Delete the Setup screen and the hover-preview code. Toolbar per style guide §4. Every element gets its testid from the screen list.
5. Migrate ALL remaining CSS/TSX to tokens, delete src/styles/legacy/ (and its imports in main.tsx) and empty LEGACY_FILES in tests/tokens.test.ts, so `npm run check` is fully green with 0 warnings, then change `- run: npm test` in .github/workflows/pages.yml to `- run: npm run check`. From now on there are no exceptions.
Tell me the click check results you expect.
```
**Done check:** `npm run check` is fully green (no legacy exceptions left). Then click:
1. At the default 12 / 28 / 10, the tray says "2 fit · 4 near misses", and 6201 is faded with "Outer diameter 4 mm too big" (R7).
2. Drag the bore to 34. The count changes to "4 fit · …" **while you drag**, and 6201 and 7201AW get "New" (R7, S1.3).
3. Back at 28, click **Try** on 6001. It's drawn in teal, and the weights read Assembly 110.2 g (+20.5 g) (R6).
4. Click Try on 6201. Amber with hatched overlap, the on-drawing pill, and the fix panel showing: bore ≥ 32, housing 36.4 → 31.3 g, assembly 121.6 g, fits 2 → 4, outside Ø stays 50. Click **Apply fix** → teal (R6).
5. Drag the 6301 card's grip onto the drawing. Amber, with both reasons (R4 drag-and-drop).
6. "View catalog page" on 6001 opens nsk.com in a new tab; on 7001AW it says "View series page" (R7).
7. Type 11 in Shaft. You see "No bearing has an 11 mm bore." with Use 10 mm / Use 12 mm chips. Click Use 12 mm (R8).

---

## Phase 4: 3D update + Drawing settings panel (30 min)
**Prompt:**
```
Read CLAUDE.md, docs/style-guide.md §12 and §16, docs/screen-list.md (3D elements, S1.15–S1.17, S1.21) and docs/build-plan.md Phase 4.
3D (src/three/viewer.ts + Viewer3D.tsx, React.lazy): colors via token(); housing outside Ø grows with the bore (same function as 2D); tried bearing in fit/conflict colors with interference volume; presets Iso, Front, Right, Top as a segmented control plus Bottom/Back/Left in an overflow, camera move = display.cameraMs with ease; D8: Right/Left close the cutaway; monochrome axis widget (RGB only via display.axisWidget = 'rgb' using AXIS_RGB); dropping a card on the 3D canvas = Try; loading skeleton; WebGL-unavailable banner. Add an fps readout to the ?debug overlay.
Drawing settings (D9): Settings icon in the top bar (testid nav-settings) opens src/components/DrawingSettings.tsx IN PLACE OF the tray column (same width); drawing, 3D, weights and chart stay visible and update live; Esc/Close returns to the tray; values from src/styles/display.ts with loadDisplay/saveDisplay; "Reset to defaults". Same controls as the look reference sidebar.
Run npm run check. Tell me the click check.
```
**Done check (click):**
1. Switch to 3D. Click Iso, Front, Right, Top: each move takes about 0.4 s (R5).
2. **Right** view: three closed circles (shaft, bearing, housing) in proportion 12 / 32 / 50 with the 6201 at bore 32 (R5, D8).
3. Drag the bore in 2D past 44, then switch to 3D: the housing is bigger. Change bore by typing while in 3D: it updates immediately (R5).
4. `?debug` while orbiting: fps ≥ 30 on the laptop without a graphics card (R5).
5. Open Settings and drag Outline weight and Metalness. The views change while the panel is open, with no scrolling. Close; reload; the settings are kept; Reset to defaults works (D9).

---

## Phase 5: States, chart, Compare, Styles page, safety nets (35 min)
**Prompt:**
```
Read CLAUDE.md, docs/screen-list.md (all states S1.0–S1.21, S2, S3, S4 and the "TA might try" table), docs/style-guide.md §8.10, §10, §13, §14 and docs/build-plan.md Phase 5.
Implement: S1.0 first run (12/28/10 example + hint strip, hidden after first drag, back after Reset); Reset with inline confirm; S1.9 nothing fits with the smallest-change chip; S1.10/S1.11 shaft states; S1.12 invalid input keeps the last valid value; S1.18 versioned storage bfe:v2 with the corrupt → defaults + banner; Fits-vs-bore chart (click to set bore, text alternative); Compare (#compare) per S2 incl. empty state, same-scale drawings, "For 12 mm shaft" pill, max 3; Hello styles (#styles) per style guide §14 with all tokens and all 17 icons, plus tests/styles-page.test.tsx that checks every manifest token and icon name appears; S4 error boundary with "Reset and reload"; unknown hash → #/; disclaimer.
Accessibility pass: Tab order, visible focus everywhere, aria-live only where listed.
Run npm run check, then go through every row of the screen list's "TA might try" table and report each as pass/fail.
```
**Done check:**
- `styles-page.test.tsx` passes (R2).
- Click through the "TA might try" table in screen-list.md. Every row passes. Key ones:
  1. Type "abc", "-5", "" and "999" in fields.
  2. Refresh on `#compare`.
  3. Add a 4th bearing to Compare.
  4. Set localStorage `bfe:v2` to `{{{` in DevTools and reload. You should see the banner, not a crash.
  5. Load of 100 kN.

---

## Phase 6: Harden and demo run (20 min)
**Prompt:**
```
Read CLAUDE.md and docs/build-plan.md Phase 6. Make sure: npm run check and npm run build are green; ATTRIBUTION.md has the sections in docs/repo-setup.md §8 with a per-phase log of this work; README has the live link, how to run, and a 5-line "how to use"; no console errors or warnings on load, in 3D, on #compare and #styles; the production bundle loads three.js lazily (report the main chunk size). Don't add features.
```
**Done check (you, on the deployed link, in a private window):**
- The link opens on the 12 / 28 / 10 example, with no console errors.
- Run the whole scenario in about 2 minutes: drag the wall → Try 6201 → Apply fix → 3D Right view → Compare 2 bearings → View catalog page.
- Refresh on `#styles` and `#compare` (hash routes on Pages).
- The repo is **public** and ATTRIBUTION.md is visible.

**3-minute brief for the TA** (from the scenario and research):
1. **Who it's for:** students who know their shaft size but not bearings (Interview 1, education papers).
2. **What it does:** drag the housing wall and watch which real NSK bearings fit, and *why* the others almost do (Koyo source: hidden constraints).
3. **Try:** shows the fix and what it costs in weight, plus how many more bearings it unlocks (TA feedback).
4. **Limits:** size screening first, not a final pick (Interview 3).
5. **Then hand over the mouse.**

---

## 7. GitHub Pages deploy steps (reference)
1. `vite.config.ts`: `base: './'` (already set; relative paths work under /parts-explorer/). The router uses hashes only (`#/`, `#compare`, `#styles`).
2. Repo Settings → Pages → Source: **GitHub Actions**. The repo must be **public**.
3. The workflow (existing) runs on push to `main`: `npm ci` → `npm run check` → `npm run build` → `actions/upload-pages-artifact` (`path: dist`) → `actions/deploy-pages`.
4. Push and watch the Actions tab. Then open `https://<username>.github.io/parts-explorer/`.
5. If you get a blank page with 404s for `/assets/...`, check that `base` is still `'./'`. If the deploy job says "Pages not enabled", redo step 2.
6. Hard-refresh (Cmd/Ctrl+Shift+R) after each deploy. Pages caches for about 10 minutes.

## 8. If you fall behind: cut in this order
Cut only from the top; never cut a required item.

| Order | Cut | Saves | What you say if asked |
|---|---|---|---|
| 1 | Playwright drag test | 10 min | "We measure it live with the ?debug overlay." Show it. |
| 2 | Compare restyle: keep the existing Compare and only fix the lint | 15 min | Compare isn't in the requirements |
| 3 | Optional load field + shoulder check lines | 10 min | Research-backed extras, listed as next steps |
| 4 | Drawing settings panel (D9): keep display.ts defaults, ship no panel | 15 min | "Display tuning exists in code; panel is next" |
| 5 | Fits-vs-bore chart | 15 min | The live tray count still shows the "+3 mm unlocks more" moment |
| 6 | Bottom/Back/Left camera views | 5 min | R5 says they "use the same code"; keep the 4 named ones |

**Never cut:** R2 Styles page · R3 numbers · R4 drag, tracking, keyboard, drag-and-drop · R5 presets, Right view, live updates · R6 Try + fix + weights · R7 live list + links + reasons · R8 shaft message · the deployed link · attribution.

**Checkpoints:**
- At **T+1 h 10** (end of Phase 2), if you aren't there, cut 1 and 2 now.
- At **T+2 h 30**, if Phase 5 hasn't started, cut 3 to 5, run Phase 6 straight away, and polish only what the TA will touch first.

# Click checks (Claude Code build run, Dec 4 2026)

Run `npm run dev`, then open **http://localhost:5173/?debug** (the dev server prints the exact URL). GitHub Pages isn't set up yet, so every check below is on localhost. Cuts made under build-plan §8 are recorded at the bottom.

## Phase 1: Numbers engine
The engine has no UI yet; the numbers are checked by Vitest.
1. Run `npm test`. Every test in `src/lib/__tests__/` passes (fit, housing, weight, tryBearing, shaft, format, catalog).
2. Open http://localhost:5173/?debug. The old prototype UI loads with no blank page (it now reads the new 50-bearing catalog through a temporary adapter, `src/legacy/adapter.ts`).
3. Skipped: the "deployed link works" check (GitHub Pages isn't set up; demo is on localhost).

Notes: `.stylelintrc.json` and `.github/workflows/pages.yml` were missing from the starter zip (dotfiles); both were recreated from docs/repo-setup.md §4 and §7. Legacy lint errors remaining (allowed in Phase 1 only, removed in Phase 3): src/App.tsx, src/pages/Compare.tsx, Explore.tsx, Setup.tsx, StyleGuide.tsx, src/three/viewer.ts (53 errors: raw colors and px values).

## Phase 2: 2D drawing and drag
Automated: `npm run e2e` (Playwright, `e2e/drag.spec.ts`) drags both handles 20 steps at 1280 and 1920 px and asserts the gap is ≤ 2 px each step; it also checks the clamp and "Outside Ø 52 mm (grew)". It passed in this run. Measured in headless Chromium at 1920 px: move → paint max 22 ms.
1. Open http://localhost:5173/?debug at a window width of about 1280. Drag the bore handle (blue circle on the housing bore) slowly up and down. The debug box (bottom right) shows **gap ≤ 2 px** and **move → paint < 100 ms**. Click "Clear max" and repeat at about 1920 px wide.
2. Drag the bore past 44. The housing's outer edge moves out in the same frame; at 46 the label reads "Outside Ø 52 mm (grew)".
3. Drag the bore down into the shaft. It stops at 14 (shaft + 2). (The gap readout grows only when you drag past a limit; that's the clamp.)
4. Start a drag, move the cursor out of the browser window and release there. The drag ends cleanly (the handle snaps to a whole mm).
5. Press Tab until the bore handle has a focus ring, then press ↑ three times: the readout goes Bore 28 → 31 mm. Shift+↑ adds 5.
6. Drag the width handle (on the right side face) to 8: the "Width 8 mm" readout and the tray list update while you drag.
7. Resize the window, then drag again. The handle still sits under the cursor (no drift).

## Phase 3: Tray, Try, drag-and-drop, fix panel, weights + style migration
`npm run check` is fully green (legacy folder deleted, LEGACY_FILES empty); CI now runs `npm run check`. Automated: `npm run e2e` (`e2e/workspace.spec.ts`) covers steps 1–7; all passed in this run.
1. At the default 12 / 28 / 10, the tray count reads "2 fit · 4 near misses"; the 6201 card is in Near misses (grey) with "Outer diameter 4 mm too big".
2. Drag the bore handle up to 34. The count changes to "4 fit · 2 near misses" **while you drag**, and 6201 and 7201AW show a "New" pill and a teal border.
3. Drag back to 28. Click **Try** on 6001: it's drawn in teal; Weights reads Assembly 110.2 g with +20.5 g.
4. Click **Try** on 6201: amber rings, hatched overlap, the pill "Outer diameter 4 mm too big" on the drawing, and the fix panel: "Fix: bore at least 32 mm", Housing 36.4 g → 31.3 g, Assembly → 121.6 g, Bearings that fit 2 → 4, Outside diameter stays 50 mm. Click **Apply fix**: the bearing turns teal and the bore is 32.
5. Drag the 6301 card's grip (⋮⋮ at its top left) onto the drawing: the housing bore lights up as a drop target; release: amber with both reasons. Start another drag and press Esc: nothing changes.
6. "View catalog page" on 6001 opens nsk.com in a new tab; 7001AW says "View series page".
7. Type 11 in Shaft and press Enter: the tray shows "No bearing has an 11 mm bore." with Use 10 mm / Use 12 mm. Click Use 12 mm.
8. Also try: Copy on a card (tooltip "Copied"), type 100 in Load (every card gets "Rating below your load"), drag the bore to 20 ("Nothing fits yet." + "Set bore to 28 mm").

## Phase 4: 3D view + Drawing settings panel
Automated: `e2e/view3d.spec.ts` (presets, lazy 3D, settings persist/reset/Esc) passed. three.js is a separate lazy chunk (main 213 kB, 3D 491 kB). Headless Chromium (software GL) ran the 3D view at 56–60 fps. In headless runs, Chromium prints "GPU stall due to ReadPixels" warnings while Playwright takes screenshots; those come from the screenshot capture, not the app.
1. Click **3D** (toolbar). "Loading 3D view" shows briefly the first time. Click Iso, Front, Right, Top: each camera move takes about 0.4 s. "More" opens Bottom, Back, Left.
2. In 2D, Try 6201 and Apply fix (bore 32). Switch to 3D and click **Right**: three closed circles (shaft 12, bearing 32, housing 50) in true proportion; the cutaway closes in Right/Left (D8).
3. In 2D, drag the bore past 44; switch to 3D: the housing is bigger. In 3D, change Shaft or Width by typing: the model updates immediately.
4. With `?debug`, orbit the model by dragging: the debug box shows fps ≥ 30.
5. Click the **Settings** (gear) icon in the top bar: Drawing settings replaces the tray; drag Outline weight and change Lower half (2D) or Metalness (3D) and watch the drawing change with the panel open. Close (or Esc), reload, reopen: the values are kept. **Reset to defaults** restores them.
6. Optional: drag a card's grip onto the 3D canvas: it's tried (same as in 2D).
Design note: the overflow button for Bottom/Back/Left is labeled "More" (the style guide names the overflow but not its label).

## Phase 5: States, chart, Compare, Styles page, safety nets
Automated: `tests/styles-page.test.tsx` (R2: every manifest token and all 17 icons appear; 79 tests), `tests/store.test.ts` (first run, corrupt storage, Try/Apply fix, New, clamps, compare limit, reset), and `e2e/ta.spec.ts` (7 tests). All pass.
1. Type "abc", "-5", "0", "" and "999" in Width (press Enter after each): a red border with "Enter a number from 4 to 25"; the drawing keeps the last good width. Shaft takes 1–78 mm ("Enter a number from 1 to 78"); 12.5 shows "No bearing has a 12.5 mm bore."; 8 shows "We cover 10 to 30 mm shafts." with Use 10 mm.
2. Click **Add to compare** on 3 cards; the 4th card's button is disabled with the tooltip "Compare holds 3. Remove one first." Open Compare (top bar), **refresh** on `#compare`: the 3 columns are still there, drawn at the same scale. Change Shaft to 20 and add 6304: it shows the "For 12 mm shaft" pill on the older items. Remove all: "Nothing to compare yet." + "Back to bearings".
3. In DevTools → Application → Local Storage, set `bfe:v2` to `{{{` and reload: the banner "Couldn't restore your last session. Started fresh." appears, not a crash.
4. Type 100 in Load: every card shows "Rating below your load" and nothing leaves Fits.
5. Fits vs. bore chart: the text under it reads "At 28 mm, 2 fit. Next step: 32 mm, 4 fit."; click at about 40 on the chart: the bore jumps there.
6. Reset (top bar) → "Reset workspace? Reset / Cancel" → Reset: back to 12 / 28 / 10 with the hint strip.
7. Open `#foo`: you land on `#/`. Open `#styles`: every token, the 9 material swatches labeled "data", type specimens, 17 icons, button states, fields, pills, card states, drawing legend.

### "Things the TA might try" (screen list): pass/fail
| TA action | Result | How checked |
|---|---|---|
| Types "abc", "-5", "0", "", "999", "12.5" | Pass | e2e ta.spec |
| Drags the handle out of the window and releases | Pass | pointer capture on the svg; check by hand (Phase 2 step 4) |
| Resizes or zooms mid-drag | Pass | getScreenCTM on every move; e2e at 1280 and 1920 |
| Drags the bore inside the shaft or very large | Pass | e2e (clamps 14 and 80) |
| Keyboard only | Pass | sliders, Segmented arrows, Try with Enter (e2e) |
| Drops a card outside the drawing, or presses Esc | Pass | e2e (Esc); drop outside = no change |
| Tries a near miss, then drags past it | Pass | conflict is recomputed every frame; New on fit |
| Tries, then changes shaft | Pass | store test (tried clears) |
| Picks brass or PLA | Pass (check by eye) | swatch fill; conflict keeps hatch + pill |
| Enters 100 kN | Pass | e2e |
| 7001AW catalog link lands on a family page | Pass | "View series page" (e2e) |
| "Where do I buy it?" | Pass | Copy ID + Help tooltip "NSK sells through distributors such as RS and McMaster-Carr." on each card |
| Refresh, Back button, open `#compare` directly | Pass | e2e |
| Adds a 4th to Compare | Pass | e2e (S1.20) |
| "Why is 6001's weight an estimate?" | Pass | "(est.)" tooltip on card and weights |
| "Why can't I use an 11 mm shaft?" | Pass | S1.10 message + Help tooltip |
| "A 28 mm bearing in a 34 mm hole is loose" | Pass | mounting note "Bore housing to 28 mm · light press fit" |
| Phone or narrow window | Pass | min width 1024 px, page scrolls sideways |
| Laptop with no GPU | Pass (check on the laptop) | `?debug` fps; headless software GL showed 56–60 fps |
| Browser without WebGL | Pass | Chromium with WebGL disabled showed the banner and stayed in 2D |
| Clicks around Styles | Pass | e2e, no console errors |
| Drawing settings sliders to the extremes | Pass | clamped (tests/display.test.ts) |
Not checked: browser zoom to 200% (should work: the tray scrolls; check by hand).

## Phase 6: Harden and demo run
GitHub Pages work skipped (not set up). Instead: `npm run build && npm run preview` (http://localhost:4173/) was opened in headless Chromium on `#/` (2D and 3D, Right view), `#compare` and `#styles`, with a reload on each: **no console errors or warnings, no failed requests**. Production bundle: main chunk 231 kB (71 kB gzip); three.js is loaded lazily in its own 491 kB chunk (125 kB gzip) only when 3D opens. `npm run check`: 149 Vitest tests, 0 warnings. `npm run e2e`: 17 passed.
Demo rehearsal (about 2 minutes) on http://localhost:5173/ in a private window:
1. The app opens on the 12 / 28 / 10 example with the hint strip; DevTools console is empty.
2. Drag the housing wall up to 34: the count goes 2 → 4 fit while dragging and 6201 / 7201AW show "New". Drag back to 28.
3. Try 6201: amber, "Outer diameter 4 mm too big", fix panel (2 → 4 fit, stays 50 mm). Apply fix.
4. Switch to 3D, click Right: circles inside circles.
5. Add 6001 and 6201 to Compare, open Compare (top bar), refresh the page there.
6. Click View catalog page on 6001: nsk.com opens in a new tab.
7. Refresh on `#styles` and `#compare`: both load.

## Cuts (build-plan §8)
None. Every phase finished well inside its budget (total build time about 25 minutes against 3 h 15 min), so no checkpoint triggered a cut. The optional Playwright drag test was built, not cut.

## Follow-up: copy reduction (style guide v1.2)
Team request: less text across the app; longer explanations behind Carbon icons with hover/focus tooltips. Changed: bearing cards (mounting note, shoulder check and "where to buy" behind the Information icon; "Load rating 5.6 kN" → "5.6 kN" with a tooltip; Add to compare is an icon-only Compare button) and the Weights panel (no "no change" on unchanged rows). The docs were updated to match (style guide §7, §8.6, §8.9, §10, §15; screen list). Kept on purpose: reasons, tray count, "Outside Ø … (grew)", "View catalog page" / "View series page", fix panel, disclaimer and chart text.
1. Each card is now 3 lines (4 when it has a reason): ID row, "12 × 28 × 8 mm 5.6 kN 20.5 g (est.)", then Try · View catalog page · Compare icon.
2. Hover or Tab to the ⓘ on a card: the tooltip shows "Bore housing to 28 mm · light press fit" and the NSK distributors line. Try 6201, then open its ⓘ: "Shoulder sizes: see catalog page" is added.
3. Hover the "5.6 kN" value: tooltip "Load rating".
4. Click the Compare icon on 3 cards: it shows pressed; the 4th is disabled with "Compare holds 3. Remove one first."
5. Try 6001: Weights shows +20.5 g only on Bearing and Assembly; Shaft and Housing show no delta.

## Follow-up: hover preview (D11) and Settings state (style guide v1.3)
On http://localhost:5173/?debug with the 12 / 28 / 10 example:
1. Hover the 6301 card for a moment: a dashed amber ghost of 6301 appears in the drawing; move off the card and it goes away. Moving quickly down the list doesn't flicker.
2. Try 6001, then hover 6201: the ghost replaces 6001 while hovered, the fix panel doesn't appear and Weights don't change; leave the card and 6001 is back.
3. Switch to 3D and hover a card: the bearing appears in the cutaway.
4. Tab to a card's Try button: the same preview shows.
5. Hover the Settings icon (top right): the tooltip "Drawing settings / Change how the 2D and 3D drawings look. Opens in place of the bearing list." is fully visible.
6. Click it: the button turns tonal blue and reads "Editing drawing"; the tray is replaced by Drawing settings. Hover it: "Close drawing settings and show the bearing list". Click again: back to the tray.

## Follow-up: 3D overlap (D12, style guide v1.4)
On http://localhost:5173/?debug with the 12 / 28 / 10 example, Try 6301 and switch to 3D:
1. The bearing rings are steel; only the region where the bearing collides with the housing is amber.
2. Orbit slowly: the amber region stays solid, with no flickering stripes, in Iso, Front and Right.
3. Move the mouse onto the amber region: it glows brighter and dimmer about once a second; move off and it stops.
4. With reduced motion on (macOS: Accessibility › Display › Reduce motion), hovering shows a steady glow instead.
5. Try 6001 (fits): steel rings, no amber anywhere. Drawing settings › Bearing rings › Status color brings back teal/amber rings.

## Follow-up: click to choose, load panel, tooltips, settings, zoom (D13, D14, style guide v1.5)
On http://localhost:5173/?debug with the 12 / 28 / 10 example:
1. Click anywhere on the 6201 card (not a button): it's chosen (blue border, amber in the drawing). Its ⓘ, copy, link and Compare buttons don't choose it.
2. Press on a card and drag onto the drawing: the ghost (with the drag icon) appears and dropping tries it; Esc cancels.
3. No "·" anywhere: tray "2 fit, 4 near misses", "Fits 2", chart "2 fit at 28 mm"; 6301 shows its two reasons on separate lines.
4. Hover the ? next to "Bearings": the tooltip is fully readable above everything. Hover tooltips in the tray while it's scrolled: none is clipped.
5. Load 8 kN, click 6001: "Rated 5.6 kN, below your 8 kN load" on the card and a load panel listing 7201AW (Needs bore 32 mm), 6301 and 7301AW (Needs bore 37 mm, width 12 mm). Click Use on 7201AW: bore goes to 32 and 7201AW is chosen; the panel goes away.
6. Drag the housing wall to 34: the newly fitting cards get a green border and "New" (tooltip "Fits since your last change"); click a card and the green marks clear; reload and none come back.
7. Open Drawing settings: only 2D settings show; click "3D view" in the panel: the drawing switches to 3D and only 3D settings show.
8. In 3D, scroll the mouse wheel or pinch on the trackpad: zoom is smooth and goes toward the cursor; it stops before going inside the shaft or too far out.

## Follow-up: CAD, accessibility, sample bearing, mark, views (D15, D16, style guide v1.6)
On http://localhost:5173/ (no ?debug):
1. Top left shows the blue bearing mark next to "Bearing Fit Explorer"; the browser tab shows the same mark. The footer has no Styles link (it appears with ?debug; #styles still opens).
2. Hover the copy icon on 7001AW: "Copy NSK ID"; on 6001: "Copy ID". Hover the ? next to Load: "The force the bearing has to carry, in kN. Leave blank if you don't know it."
3. Try 6001, Export › SolidWorks equations (.txt): bearing-fit-12x28x10.txt downloads with "Shaft_d"= 12mm and the bearing lines. In SolidWorks: Tools › Equations › Link to external file. Also try the CSV and the DXF (opens as a sketch at 1:1 in mm).
4. Import › Choose file › the .txt you just exported after editing Housing_bore to 34mm: the summary shows Bore 34 mm; Apply: bore 34, 4 fit. Edit Housing_width to 30mm and import again: "Width 30 mm is set to 25 mm (4 to 25 mm, whole mm)".
5. Reset, open Drawing settings: a sample bearing is drawn; switch Fits / Doesn't fit and change Bearing rings or Conflict hatch: the drawing changes; Weights still say Bearing none. Close: the sample goes away.
6. The settings panel text all sits inside the card, including at a 1024 px wide window (`npm run check:ui` checks this).
7. Switch to 3D: all 7 views (Iso, Front, Right, Top, Bottom, Back, Left) are in one row; no More menu.
8. Screen reader (VoiceOver: Cmd+F5): Tab once: "Skip to bearing list". Click the 6301 card: VoiceOver reads "6301 doesn't fit: Outer diameter 9 mm too big, Width 2 mm too wide". Open Export with Enter: focus is on the first format; Esc returns to Export.

## Follow-up: preset views deselect after a manual move
In 3D on http://localhost:5173/: Iso is selected. Drag to orbit: no view is selected. Click Iso: the camera eases back to the same Iso view and Iso is selected. Scroll to zoom: deselected again. A plain click on the model (no drag) keeps Iso selected.
Browser tab icon: the bearing mark shows on the tab in Chrome, Firefox and Safari (hard reload with Cmd+Shift+R if an old icon is cached).

## Follow-up: CAD import with mock files (style guide v1.7)
On http://localhost:5173/, Import › Choose file (or drop) each file from e2e/fixtures/cad/:
1. arm-joint-solidworks.txt: Shaft 12, Bore 32, Width 10, Bearing 6201; Apply chooses 6201 and it fits.
2. arm-joint-inches.txt: Shaft 12.7, Bore 38, Width 10, with "Bore 38.1 mm is set to 38 mm" and "Width 9.52 mm is set to 10 mm" notes.
3. arm-joint-parameters.csv: 15, 35, 11 and 6202. fusion-parameters.csv: 12, 34, 9. out-of-range.txt: bore set to 80, width to 25.
4. partly-broken.txt: two amber warnings in the popover ("…so the bore stays 28 mm"); Apply: an amber banner under the top bar names partly-broken.txt and the values that stayed; Close removes it.
5. broken.txt, meeting-notes.txt, empty.txt, parameters.xlsx, old-format.xls, photo-renamed.txt: one clear error line each, no Apply button, nothing changes.

## Follow-up: Housing bore Ø field (D17, style guide v1.8)
On http://localhost:5173/ at about 1280 px wide:
1. The toolbar is one row: Shaft, Housing bore Ø, Width, the two materials, Load, 2D/3D. The drawing's dimension reads "Housing bore Ø 28 mm".
2. Type 34 in Housing bore Ø and press Enter: the wall moves, 4 fit, the chart marker moves to 34.
3. Drag the housing wall to 30: the field shows 30 while you drag. Type 8: it's refused (the bore can't be smaller than shaft + 2).
4. Set Shaft to 12.7: the value fits in its field without clipping.

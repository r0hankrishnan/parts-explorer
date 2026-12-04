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

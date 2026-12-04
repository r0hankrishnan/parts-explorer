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

# Bearing Fit Explorer (parts-explorer)

Drag the housing wall in a side-view drawing and watch which real NSK ball bearings fit your shaft, and why the others almost do. Try a bearing to see it in place, what fixing the housing would cost in weight, and how many more bearings the fix unlocks. Size screening only; confirm load, speed and fits in the NSK catalog.

**Live link:** not deployed yet (GitHub Pages isn't set up). Run it locally below.

## Run it
```bash
npm ci
npm run dev          # http://localhost:5173  (add ?debug for the drag/fps readouts)
npm run check        # typecheck + ESLint + Stylelint + Vitest (must be 0 warnings)
npm run e2e          # Playwright click checks (needs `npx playwright install chromium` once)
npm run build && npm run preview   # production build at http://localhost:4173
```

## How to use
1. Set the **Shaft** size (opens on a 12 mm shaft, 28 mm bore, 10 mm width).
2. **Drag the blue handle** on the housing wall (or Tab to it and use the arrow keys) to change the housing bore; the second handle sets the width.
3. Watch the **Bearings** tray: "Fits" and "Near misses", each with the reason it doesn't fit.
4. Click **Try** (or drag a card's grip onto the drawing) to place a bearing; if it doesn't fit, **Apply fix** resizes the housing.
5. Switch to **3D** for the cutaway and preset views, or add bearings to **Compare**; `#styles` shows the style guide.

Docs: `docs/` (requirements, style guide, screen list, build plan, decision log). Click checks for each build phase: `docs/click-checks.md`. Credits: `ATTRIBUTION.md`.

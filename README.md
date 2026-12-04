# Bearing Fit Explorer (parts-explorer)

Start from the space around your shaft, not the catalog. Drag the housing wall in a side-view drawing and watch which real NSK ball bearings fit, and why the others almost do. Click a bearing to see it in place, what fixing the housing would cost in weight, and how many more bearings the fix unlocks. Size screening only; confirm load, speed and fits in the NSK catalog.

**Live:** https://r0hankrishnan.github.io/parts-explorer/ (deployed by `.github/workflows/pages.yml` on every push to `main`)

## How to use
1. Set the **Shaft** size (opens on a 12 mm shaft, 28 mm housing bore, 10 mm width).
2. **Drag the blue handle** on the housing wall, type a **Housing bore Ø**, or Tab to the handle and use the arrow keys. The second handle sets the width.
3. Watch the **Bearings** list: Fits and Near misses, each near miss with the reason. Hover a card to preview it; click it to choose it. If it doesn't fit, **Apply fix** resizes the housing.
4. Switch to **3D** for the cutaway and preset views. **Import** and **Export** move the dimensions to and from CAD (SolidWorks equations, parameters CSV, DXF). **Compare** shows up to three bearings side by side.

## Run it
```bash
npm ci
npm run dev        # http://localhost:5173  (add ?debug for the drag and fps readouts)
npm run check      # typecheck, ESLint, Stylelint, Vitest (0 warnings allowed)
npm run check:ui   # layout containment, tooltips and screen-reader checks (Playwright)
npm run e2e        # all Playwright tests (run `npx playwright install chromium` once)
npm run build && npm run preview   # production build at http://localhost:4173
```

## Docs
- `docs/requirements.md` and `docs/requirements-trace.md`: what the app must do, and the test that proves each line
- `docs/style-guide.md`, `docs/screen-list.md`, `docs/glossary.md`: how it looks, every screen and state, the bearing terms
- `docs/decision-log-and-ai-use.md`: design decisions D1–D18 and the AI prompts
- `docs/click-checks.md`: the by-hand demo checklist
- `ATTRIBUTION.md`: AI use and data credits

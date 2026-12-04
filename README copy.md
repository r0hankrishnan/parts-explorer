# Bearing Fit Explorer (parts-explorer)

A web app for choosing a rolling bearing by shaping the space around it. Pick a shaft size, set the housing bore and axial space, then hover bearings to see them inserted into a 3D cutaway of the housing. Bearings that don't fit turn orange, and the exact volume that collides with the housing glows red. One click resizes the housing to fit.

Built for laptop browsers and responsive down to phone width.

## Screens

- **Setup:** shaft diameter (standard bearing bores, 10 to 30 mm), housing bore and axial space, minimum load rating, and whether the joint carries axial load. A live count shows what fits.
- **Explore:** 3D cutaway view (drag to rotate, axis widget to snap to X, Y or Z), sliders, the bearing tray grouped by type, near misses with the reason each is blocked, auto-adjust, and "What more space buys you".
- **Compare:** up to three bearings side by side, each with a to-scale cross-section against your housing.
- **Style guide** (`#styles`): every color, type style, icon and control, rendered with the app's real CSS.

## Run it

```bash
npm install
npm run dev        # local dev server
npm test           # fit engine unit tests (Vitest)
npm run build      # production build in dist/ (deployed to GitHub Pages)
npm run build:single   # one self-contained index.html in dist-single/
```

## How it's organized

| Path | What it does |
|---|---|
| `src/data/catalog.ts` | Hardcoded bearing catalog: about 100 bearings across six types, ISO dimensions, approximate load ratings |
| `src/lib/fit.ts` | Fit engine: pure functions for fit, interference, auto-fit and upgrade suggestions |
| `src/lib/fit.test.ts` | Unit tests for the fit engine |
| `src/three/viewer.ts` | three.js scene: shaft, cutaway housing, bearing models, interference, axis widget |
| `src/state.ts` | App state (one reducer), saved to localStorage |
| `src/pages/*.tsx` | The four screens |
| `src/styles/tokens.css` | Design tokens: the style guide as CSS variables |

Stack: Vite, React 18, TypeScript, three.js, Vitest.

## Data

The catalog is hardcoded for this demo. Dimensions follow standard ISO series; load ratings are approximate catalog values and are not certified. The fit check is geometric only: it is not a tolerance, bearing-life or safety calculation.

## AI use

This code was written with AI assistance (Claude, by Anthropic). See [ATTRIBUTION.md](ATTRIBUTION.md).

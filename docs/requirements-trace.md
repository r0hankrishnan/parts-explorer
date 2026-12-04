# Requirements trace (Dec 4 2026, style guide v1.6)

Each line of docs/requirements.md, as amended by docs/requirements-review.md, and the evidence that the app meets it. "Vitest" tests run in `npm run check`; "e2e" tests run in `npm run e2e` (Playwright, Chromium). Every row passed on the date above: 170 Vitest tests, 54 e2e tests.

| Req | What it asks | Evidence | Status |
|---|---|---|---|
| R1 | React + TypeScript + Vite app | `npm run build` (tsc + vite) | Met |
| R2 | Styles page with fonts (Plex Sans 400/500/600, Plex Mono 500 at 28/20/16/14/13/12), every color, the Carbon icon set, the four button variants, a number field and a pill | Vitest tests/styles-page.test.tsx (80 tests), tests/tokens.test.ts (icon registry = style guide list); e2e ta.spec "styles page renders". Route `#styles`; its link shows only with `?debug` | Met |
| R3 | 12/28/10: 6001 and 7001AW fit; 6201 "Outer diameter 4 mm too big"; 6301 OD 9 mm and width 2 mm | Vitest fit.test "R3 shaft 12 bore 28 width 10", "R3 6201 reason", "R3 6301 reasons" | Met |
| R3 | Bore 34: 4 fit; 10/24/9: 6800 and 6900 | Vitest fit.test "R3 R7 bore 34", "R3 shaft 10 bore 24 width 9" | Met |
| R3 | Weights within 0.1 g: shaft 53.3, housing 36.4 / 28.5, 6001 ≈ 20.5 (est.), 6201 37.0, assembly 110.2 | Vitest weight.test (5 tests) | Met |
| R3 | 50 bearings, every shaft size ≥ 6, original 12 unchanged | Vitest fit.test "R3 catalog"; catalog.test (links) | Met |
| R3 | Outside Ø 50 at bore 34, 52 at 46, 68 at 62; housing weight uses it | Vitest housing.test, weight.test "uses grown outside Ø" | Met |
| R4 | Handles track the cursor within 2 px at 1280 and 1920 px | e2e drag.spec "R4 handles track the cursor within 2 px" (both widths, both handles) | Met |
| R4 | Bore, list and chart update under 0.1 s while dragging | e2e requirements.spec "R4/R7 dragging the housing wall" (pointermove → paint, from the `?debug` meter) | Met |
| R4 | Drag a card onto the drawing places it; warning if it doesn't fit | e2e workspace.spec "R4 drag a card onto the drawing; Esc cancels" (card body drag since D13) | Met |
| R4 | Arrow keys move the handle (Shift 5 mm); width handle; ranges | e2e drag.spec "R4 bore stops at shaft + 2…", ta.spec (Shift+Arrow); Vitest store.test "clamps the bore … width" | Met |
| R4 | Outer edge moves in the same frame past bore 44; bore never below the shaft | e2e drag.spec "outside Ø grows past 44" | Met |
| R5 | three.js mounted in React (review edit 2) | src/three/viewer.ts + lazy Viewer3D.tsx; e2e view3d.spec "3D loads lazily" | Met |
| R5 | Iso, Front, Right, Top (and Bottom, Back, Left, same code) move the camera in about 0.4 s | e2e view3d.spec (all 7 presets); Vitest display.test (camera move default 400 ms) | Met |
| R5 | Right view: circles inside circles in true proportion | Geometry is built in millimetres from the same numbers (viewer.ts); cutaway closes in end views (D8). Click check: docs/click-checks.md Phase 4 | Met (checked by hand) |
| R5 | Dimension change updates the model within 0.1 s, outside Ø included | e2e requirements.spec "R5 live updates" | Met |
| R5 | 30 fps or better while turning, on a laptop without a dedicated GPU | e2e requirements.spec "R5 smoothness" (software rendering, ≥ 30 fps); `?debug` fps on the demo laptop | Met (re-check on the demo laptop) |
| R6 | Try 6001: teal, assembly 89.7 → 110.2 g | Vitest tryBearing.test; e2e workspace.spec "R6 try 6001 then 6201, apply fix" | Met |
| R6 | Try 6201: overlap hatched amber, reason, fix bore 32, housing 31.3 g, assembly 121.6 g | Vitest tryBearing.test; e2e workspace.spec | Met |
| R6 | Each try shows housing, bearing and assembly weights with the change | e2e workspace.spec (w-assembly "+20.5 g"); Weights panel | Met |
| R6 | Fix shows the fit count after (2 → 4) and whether outside Ø grows | Vitest tryBearing.test; e2e workspace.spec (fix-fits, fix-od) | Met |
| R6 | Drawing and numbers update within 0.1 s of Try | e2e requirements.spec "R6 Try" | Met |
| R7 | Fits group: 2 at bore 28, 4 at bore 34; changes while dragging within 0.1 s | Vitest fit.test "R7 list at three bores"; e2e workspace.spec "R7 default list and live count while dragging"; requirements.spec | Met |
| R7 | "View catalog page" opens NSK in a new tab; series page where there's no exact page | Vitest catalog.test; e2e workspace.spec "R7 links" | Met |
| R7 | Near misses stay in the list, faded, with the reason | e2e workspace.spec (reason-6201); style guide §8.6 near-miss state | Met |
| R7 | Vitest checks the list at three or more bores | Vitest fit.test "R7 list at three bores (28, 32, 34)" | Met |
| R8 | Any shaft size; 11 → [10, 12]; 12.5 → [12, 15]; 8 → "We cover 10 to 30 mm shafts" [10] | Vitest shaft.test; e2e workspace.spec "R8 shaft message" | Met |

Beyond the requirements (decisions D9–D17): Drawing settings, hover preview, click to choose, load panel, CAD import and export, sample bearing, screen-reader support (e2e/a11y.spec.ts), tooltip readability (e2e/tooltips.spec.ts) and layout containment (e2e/layout.spec.ts), and a Housing bore Ø field kept in step with the handle (D17, e2e workspace.spec).

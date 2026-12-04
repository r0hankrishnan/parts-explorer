# Requirements review and edits (Step 1, Dec 4 2026)

## Verified against claude/catalog.json (all pass)
- R3 fits: shaft 12 / bore 28 / width 10 → 6001 and 7001AW fit; 6201 "Outer diameter 4 mm too big"; 6301 "Outer diameter 9 mm too big · Width 2 mm too wide". Bore 34 → 4 fit (6001, 7001AW, 6201, 7201AW). Shaft 10 / bore 24 / width 9 → 6800 and 6900.
- R3 weights:

  | Item | Calculation | Weight |
  |---|---|---|
  | Shaft | π·0.6²·6·7.85 | 53.27 g |
  | Housing at bore 28 | π/4·(5²−2.8²)·1·2.70 | 36.39 g |
  | Housing at bore 34 | | 28.50 g |
  | Housing at bore 32 | | 31.30 g |
  | 6001 (estimate) | 0.65 × steel ring 12 × 28 × 8 | 20.52 g |
  | Assembly | 53.3 + 36.4 | 89.7 g |
  | Assembly with 6001 | | 110.2 g |
  | Assembly with 6201 at bore 32 | | 121.6 g |

- R3 outside diameter: bore 34 → 50, 46 → 52, 62 → 68. Bearings per shaft size: 10 has 6, 12 has 6, 15 has 8, 17 has 8, 20 has 8, 25 has 6, 30 has 8 (50 in total).
- R6 fix for the 6201: bore 32 takes the fit count from 2 to 4, and the outside diameter stays 50.

## Edits to apply to the Technical Requirements Draft
1. **R2, icons:** replace the icon sentence with: "Icons: Warning (WarningAlt), Checkmark, Help, Copy, DocumentImport, Information, Reset, Ruler, Close, Launch, Draggable, ChartStepper, Compare, Add, Subtract, ChevronDown, Settings (D9) and Export (D15) from IBM Carbon (@carbon/icons-react), an icon library designed to pair with IBM Plex."
2. **R5, library:** replace "which we use through react-three-fiber" with "mounted inside a React component".
3. **R7, Live:** replace "the list shows 2 bearings at bore 28 mm" with "the Fits group shows 2 bearings at bore 28 mm"; same for "4 bearings at bore 34 mm".
4. **R4, add Width:** "The housing's side face has a second handle that sets the axial width (also editable as a number field). Both handles snap to whole millimetres; arrow keys move 1 mm, Shift+arrow 5 mm. Bore range: shaft + 2 mm to 80 mm; width 4 to 25 mm."
5. **New R8, shaft input** (small, testable): "Shaft size accepts any number. For a size with no standard bearing bore in our catalog (for example 11 mm), the list explains this in one line and offers the nearest sizes (10 mm, 12 mm). Vitest checks: shaft 11 → 0 bearings, suggestions [10, 12]; shaft 12.5 → [12, 15]; shaft 8 → 'We cover 10 to 30 mm shafts' with suggestion [10]."

## Gaps resolved by default (no requirement change; recorded so we can defend them)
| # | Gap | Decision | Source |
|---|---|---|---|
| G1 | A 28 mm bearing "fits" a 34 mm hole but would be loose | The drag sets the *space* for the bearing. The mounting note says "Bore housing to [D] mm for a light press fit" (v1.5 wording). Weights use the dragged bore, as R3 and R6 require. | I3, B3, NSK fits page |
| G2 | Hidden constraints (da_min, Da_max, r_min) exist only on 38 of 50 bearings, and the app doesn't model shoulders | Shown as advisory check lines; they never change fit counts | B2, I3 |
| G3 | Optional load not in requirements | Optional radial-load field. If Cr < load: "Rated 5.6 kN, below your 8 kN load" and, once chosen, a load panel with stronger bearings (D14). Advisory; no life calculation. | B1, I1, I3 |
| G4 | Chart and Compare not in requirements | Keep both (chart = SC "3 mm more"; Compare already built). These are the first things cut if we fall behind. | WF 5–6, SC |
| G5 | Material colors fall outside the palette | New "material swatch" data category, allowed only in the renderers | R3 |
| G6 | Stale saved state at the demo | Visible Reset, versioned storage key, corrupt data → defaults + banner | Assignment ("no bugs") |
| G7 | How to measure 2 px and 0.1 s | `?debug` overlay: cursor-to-handle distance in px, and pointermove → next paint in ms (rAF timestamp) | R4, R5, R7 |
| G8 | Shaft length not specified | Fixed at 60 mm, shown as a caption in the weights panel | R3 |
| G9 | Axial width and housing width | Same number: the housing is as wide as the space (R3's housing weight uses width 10) | R3 |

## Fact check for the shaft-size decision (for defending R8)
- NSK's catalog: bore numbers 00, 01, 02 and 03 mean 10, 12, 15 and 17 mm; from 04 up, bore = number × 5. So 11 mm isn't a standard ball-bearing bore. (NSK catalog E1103, part C; https://www.nsk.com/content/dam/nsk/common/catalogs/ctrgPdf/bearings/e1103c_partc.pdf)
- Rare special sizes 22, 28 and 32 mm exist (written 62/22 and so on), and below 10 mm sizes go in 1 mm steps (miniature bearings). That's why the in-app copy names *our catalog's* range instead of claiming no other sizes exist.
- A loose inner-ring fit lets the ring slip ("creep"), causing wear, heat and damage, so the shaft seat must match the bearing bore. (NSK "Fits and Internal Clearance", https://www.nsk.com/tools-resources/abc-bearings/fits-and-internal-clearance/ ; NSK damage guide "Creep", https://www.nsk.com/eu-en/tools-resources/troubleshooting/damage-by-type/creep/)
- Designers step the shaft to the bearing size at the seat and use the step as the shoulder. (Koyo, "Components Around the Bearing", already in our background research)

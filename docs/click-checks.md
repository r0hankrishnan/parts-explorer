# Click checks (the demo, by hand)

Run `npm run dev` and open http://localhost:5173/ (add `?debug` for the drag and frame-rate readouts), or use the live site. Use a window at least 1280 px wide. Everything here is also covered by the automated tests (`npm run check`, `npm run e2e`); this list is for seeing it with your own eyes before a demo. Add a line here for any new feature.

## Core flow (R3, R4, R6, R7)
1. First run: shaft 12, housing bore Ø 28, width 10. The tray reads "2 fit, 4 near misses"; the hint strip shows the three steps.
2. Drag the blue handle on the housing wall up to 34: the handle stays under the cursor, and the list, chart and weights change while you drag. 7201AW and 6201 move from Near misses into Fits with a green outline. Past 44 the outside Ø grows ("Outside Ø 52 mm (grew)" at 46).
3. Type 28 in Housing bore Ø and press Enter: the wall moves back. Tab to the handle: ↑/↓ move 1 mm, Shift 5 mm.
4. Click the 6001 card: it's drawn in teal and the assembly weight goes 89.7 → 110.2 g. Click 6201: amber overlap, "Outer diameter 4 mm too big", and a fix panel (bore 32, housing 31.3 g, assembly 121.6 g, fits 2 → 4). Apply fix: bore 32.
5. Hover a card: a dashed preview appears in the drawing; it goes when the pointer leaves.
6. Shaft 11: "No bearing has an 11 mm bore." with chips for 10 and 12. Shaft 8: "We cover 10 to 30 mm shafts."
7. Load 8 kN, choose 6001: "Rated 5.6 kN, below your 8 kN load" and a load panel with stronger bearings; Use on 7201AW sets bore 32.

## 3D (R5)
8. Switch to 3D: the cutaway loads. All 7 preset views are in one row; each eases the camera in about 0.4 s. Orbit or zoom: the preset deselects; click it again to return.
9. Choose 6201 in 3D: steel rings, the overlap in solid amber; with the mouse on it, a slow 3 s glow that fades in and out, no flashing, even when you move across it.

## CAD import and export (D15)
10. Export: the .txt, .csv and .dxf download as `bearing-fit-12x28x10.*`.
11. Import each file in e2e/fixtures/cad/: the good ones show a summary, then Apply; `partly-broken.txt` warns which values stayed; the broken, empty, Excel and image files each show one clear error and change nothing.

## Settings, compare, accessibility, robustness
12. Settings: one view's settings at a time; with nothing chosen a sample bearing shows the effect of each setting.
13. Add 6001 and 6201 to Compare, open Compare: same-scale sections side by side.
14. Keyboard only: Tab once reaches "Skip to bearing list"; menus open with Enter and close with Esc. VoiceOver (Cmd+F5) reads the chosen bearing's result.
15. Materials (D18): the Shaft list has 5 metals, the Housing list 10 materials. Housing PLA, shaft titanium: 6001's ⓘ reads "Print the bore at 28 mm, then test the fit", the creep line and the titanium line; Compare shows the same notes.
16. Reload: your setup is restored. Reset › Reset returns to the first run. The tab shows the bearing mark (also in Firefox).

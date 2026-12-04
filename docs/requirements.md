# Technical Requirements (team draft, updated Dec 4 2026)

> Edits agreed on Dec 4 (Carbon icons, plain three.js, "Fits group" wording, width handle, R8 shaft input) are in docs/requirements-review.md. Where they differ, requirements-review.md wins.

Changes on Dec 4 (marked "Updated Dec 4" below): the catalog grows from 12 to 50 NSK bearings covering 10 to 30 mm shafts, with the original 12 unchanged so every test number still holds; the housing's outside diameter is no longer fixed at 50 mm but grows when the housing bore needs more room; and "Try" also shows how many bearings would fit after the fix (from TA feedback).

1. Hello world app. We will make an app using React, TypeScript, and Vite.

2. Hello styles. We will add a page to the Hello world app that shows one of everything in our style guide:
Fonts: IBM Plex Sans (regular, medium, and semibold) and IBM Plex Mono (medium), at 28, 20, 16, 14, 13, and 12 pixels.
Colors: blue #1F5FA8 (hover #184E8C, light #E6EEF8), text #14212B, gray text #4B5B68, borders #7B8894 and #D9DFE4, backgrounds #F3F5F7, #FFFFFF, and #EEF2F5, teal for "fits" (#0B7A6B, #0B6B5E, #E2F3F0), amber for conflicts (#B45309, #8A4B08, #FFF1DD), and drawing lines #6B7A87 and #2B3A47.
Icons: TriangleAlert, Check, CircleHelp, Copy, FileUp, Info, RotateCcw, Ruler, and X from lucide-react, an icon library.
Components: one primary, secondary, tonal, and ghost button, one number field, and one label pill.

3. Fit and weight logic. We will move the bearing catalog and the functions that decide what fits and how heavy things are into their own files. We will write automatic tests using Vitest. We need to see npm test pass for the following checks:
Shaft 12 mm, hole (bore) 28 mm, width 10 mm: bearings 6001 and 7001AW fit, the 6201 shows "Outer diameter 4 mm too big," and the 6301 is blocked by its outer diameter (9 mm too big) and its width (2 mm too wide)
Bore 34 mm: 4 bearings fit
Shaft 10 mm, bore 24 mm, width 9 mm: the 6800 and 6900 fit
Weights, each within 0.1 g of our hand calculations: a 12 mm by 60 mm steel shaft is 53.3 g. An aluminum 6061 housing of width 10 mm is 36.4 g at bore 28 mm and 28.5 g at bore 34 mm. The 6001 bearing is about 20.5 g (an estimate), the 6201 is 37.0 g (a catalog value), and a full assembly with the 6001 is 110.2 g.
Updated Dec 4, catalog: the catalog (claude/catalog.json) has 50 NSK bearings for 10, 12, 15, 17, 20, 25 and 30 mm shafts, deep groove and angular contact. The original 12 bearings for 10 and 12 mm shafts are unchanged, so every check above still holds. The 38 new bearings come from NSK's online catalog, each with its NSK page link, and match the ISO standard sizes. Vitest checks that every shaft size has at least 6 bearings and that the three checks above still pass with the full catalog. We cover 10 to 30 mm because that is the range our target users (robot arm joints, class and student-team projects) design in.
Updated Dec 4, housing outside diameter: the housing's outside diameter starts at 50 mm (so the weights above are unchanged) and is always at least the housing bore plus 6 mm, leaving a 3 mm wall on each side. If the housing bore grows past 44 mm, the outside diameter grows with it, and the housing weight uses the current outside diameter. Vitest checks: at bore 34 the outside diameter is 50 mm; at bore 46 it is 52 mm; at bore 62 (a 30 mm shaft with the 6206) it is 68 mm.

4. Draggable 2D drawing. Our design relies on dragging the housing wall in a flat side-view drawing (made with SVG) and watching the answers change. Right now, the drag drifts from the mouse when the window changes size, because the code measures mouse movement in screen pixels instead of drawing units. We will fix this by converting mouse positions into drawing units (using getScreenCTM()). We need to see:
Tracking: either handle stays within 2 pixels of the cursor while dragging, with the window at 1280 and 1920 pixels wide.
Speed: the bore number, the list of bearings, and the chart update with no visible delay (ideally under 0.1 seconds, measured by logging the time between the mouse move and the screen update).
Drag-and-drop: dragging a bearing card from the list onto the drawing places it, and a warning appears if it doesn't fit.
Keyboard: arrow keys also move the handle.
Updated Dec 4, housing outer edge: the drawing shows the housing's outer edge at its true outside diameter. When dragging the housing wall pushes the bore past 44 mm, the outer edge moves out with it in the same frame, so the wall never gets thinner than 3 mm. The housing bore can never be dragged smaller than the shaft.

5. 3D view with preset views. We will show the joint in 3D using three.js, which we use through react-three-fiber. The 3D scene already works, but it has no buttons for standard views, so we will add buttons that move the camera to preset positions. We need to see:
Views: buttons for Isometric (a corner view), Front, Right (an end view looking along the shaft), and Top move the camera in about 0.4 seconds. Bottom, Back, and Left use the same code.
Right view: the shaft, bearing, and housing appear as circles inside circles, in the same proportion as our numbers (for example 12, 32 and 50 mm diameters).
Live updates: changing a dimension updates the model within 0.1 seconds. Updated Dec 4: this includes the housing's outside diameter growing when the bore grows.
Smoothness: turning the model stays at 30 frames per second or better on a laptop without a dedicated graphics card, measured with a frame counter.

6. "Try" a preset bearing. We will make the "Try" button on each bearing card draw that bearing in the side-view drawing and show how it changes things. Dragging a card onto the drawing (item 4) does the same thing. We need to see:
Fits: trying the 6001 at bore 28 mm and width 10 mm draws it between the shaft and the housing in teal, and the assembly weight changes from 89.7 g (no bearing) to 110.2 g.
Doesn't fit: trying the 6201 at the same size draws it in the drawing with the overlapping part hatched in amber, and shows "Outer diameter 4 mm too big." It also shows what would fix it. Here the bore needs to be at least 32 mm, which would make the housing 31.3 g instead of 36.4 g and the assembly 121.6 g with the 6201.
Effect shown: for every try, the panel shows the housing weight, bearing weight, and assembly weight, plus the change from before.
Updated Dec 4, effect of the fix (from TA feedback): the fix also shows how many bearings would fit after it is applied, and whether the housing's outside diameter would have to grow. For the 6201 example, the fix (bore 32 mm) takes the list from 2 fitting bearings to 4, with the outside diameter staying at 50 mm.
Speed: the drawing and numbers update within 0.1 seconds of clicking Try, and Vitest checks the numbers above within 0.1 g.

7. Live list of bearings we could buy. We will add a list that shows which real NSK bearings work for the current drawing and update it as the drawing changes. We need to see:
Live: with shaft 12 mm and width 10 mm, the list shows 2 bearings at bore 28 mm (6001 and 7001AW) and 4 bearings at bore 34 mm. Dragging the housing wall changes the list while we drag, with no button to press, within 0.1 seconds.
Buy link: each bearing in the list has a "View catalog page" link that opens its NSK catalog page in a new tab. Updated Dec 4: where NSK has a page for that exact bearing the link goes there; for some of the original 12 it opens NSK's page for that bearing family instead.
Doesn't fit: bearings that don't fit stay in the list, faded, with the reason (for example, "Outer diameter 4 mm too big" for the 6201).
Tests: Vitest checks the list for at least three bore values, using the same fit function as item 3.

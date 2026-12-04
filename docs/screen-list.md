# Bearing Fit Explorer: Screen and state list (Step 2, Dec 4 2026)

Source tags as in the style guide: R1 to R8 (requirements, with R8 = shaft input), I1 to I3, B1 to B6, WF (wireframe panel 1 to 6), SC (scenario), SG (style guide §), D# (decision log). `testid` values are the `data-testid` attributes the build plan's tests and click checks use.

## Screen inventory
| # | Screen | Route | Wireframe | Status in existing code |
|---|---|---|---|---|
| S1 | Workspace | `#/` (default) | WF 1–5 | Exists in part; the Setup screen is **removed** and replaced by S1's first-run state |
| S2 | Compare | `#compare` | WF 6 | Exists; restyle and add the to-scale drawing |
| S3 | Hello styles | `#styles` | — | Exists; update for Carbon and the new tokens (R2) |
| S4 | Crash fallback | any route | — | **New**: error boundary so the TA never sees a blank page |

Any unknown hash (`#foo`) goes to `#/`. Hash routes keep refreshes working on GitHub Pages.

---

## S1 Workspace
### Layout (SG §4)
- Top bar
- Toolbar
- Left column: the 2D/3D drawing, then a row with Weights and the Fits-vs-bore chart
- Right column: the tray
- Footer with the disclaimer; the Styles link only with `?debug` (the #styles route always works)

### Elements
| Element | testid | What it does | Satisfies |
|---|---|---|---|
| App title "Bearing Fit Explorer" | `app-title` | Page identity | R1 |
| Compare (n) button | `nav-compare` | Opens S2; badge shows 0–3 | WF 6 |
| Import from CAD | `nav-import` | Popover `import-panel`: drop zone, `import-choose` / `import-file`, summary `import-summary`, `import-skipped` (one per unreadable value), `import-apply`, `import-cancel`, `import-error`; after Apply `banner-import` (style guide §8.13) | D15 |
| Export to CAD | `nav-export` | Menu `export-menu`: `export-txt`, `export-csv`, `export-dxf` | D15 |
| Skip link | `skip-tray` | "Skip to bearing list", first Tab stop on the workspace; focuses the tray | §13 |
| Drawing settings (Settings icon) | `nav-settings` | Opens the Drawing settings panel in place of the tray (style guide §16). Pressed (`aria-pressed=true`) with the label "Editing drawing" while open. The panel's own 2D/3D toggle (`ds-view-2d`, `ds-view-3d`) shows one view's settings and switches the view | D9 |
| Reset button (Reset icon) | `reset` | Clears saved state and returns to the first-run state; asks first with an inline "Reset workspace? [Reset] [Cancel]" | G6 |
| Shaft field | `field-shaft` | Shaft diameter; any number (R8). Shaft change clears the tried bearing. | R3, R8, D3 |
| Housing bore Ø field | `field-bore` | Housing bore, whole mm, shaft + 2 to 80 mm; synced with the bore handle; same change as a drag | R4, D17 |
| Width field | `field-width` | Axial space, 4–25 mm; synced with the width handle | R3, R4, D4 |
| Shaft material select | `select-shaft-mat` | 5 metals (D18); default carbon steel | R3, D18 |
| Housing material select | `select-housing-mat` | 10 materials incl. cast iron and printed plastics (D18); default aluminum 6061 | R3, D18 |
| Load field (optional) | `field-load` | Radial load in kN; blank means no check | G3, B1 |
| 2D/3D segmented control | `view-2d`, `view-3d` | Switches the drawing area | R4, R5 |
| View presets (3D only) | `cam-iso`, `cam-front`, `cam-right`, `cam-top`, `cam-bottom`, `cam-back`, `cam-left`, all in one segmented control; none selected after a manual orbit or zoom, and clicking one always moves the camera back | Moves the camera in 0.4 s | R5 |
| First-run hint strip | `hint` | "1 Set shaft", "2 Drag the housing wall", "3 Click a bearing to try it"; hides after the first drag; returns after Reset | SC, I1 |
| 2D drawing (SVG, mm units) | `drawing-2d` | Half-section: shaft, housing, bearing, dimensions | R4 |
| Bore handle | `handle-bore` | Drag up and down or use arrow keys; sets the housing bore; clamp shaft + 2 to 80 mm; snaps to 1 mm | R4 |
| Width handle | `handle-width` | Drag left and right or use arrow keys; sets the width | R4, D4 |
| Drag readout | `readout` | "Bore 28 mm" next to the handle while dragging or focused | R4 |
| Outside-diameter edge and label | `od-label` | True outside diameter; grows past bore 44 in the same frame; label "Outside Ø 52 mm (grew)" | R3, R4 |
| Previewed bearing (2D) | `preview-bearing` | Dashed, unfilled ghost of the hovered card's bearing; replaces the tried bearing while shown; no pill or fix panel | D11 |
| Announcement (hidden) | `announce` | Polite live text for the chosen bearing's result and load | §13 |
| Tried bearing (2D) | `tried-bearing` | Teal if it fits; amber with the overlap hatched if not; conflict pill on the drawing | R6 |
| Load panel | `load-panel` | "6001: rated 5.6 kN, below your 8 kN load"; stronger bearings with the space each needs and **Use**; Close `load-close` | D14 |
| Fix panel | `fix-panel` | Reason; "Fix: bore at least 32 mm"; housing 36.4 → 31.3 g; assembly → 121.6 g; fits 2 → 4; outside Ø stays 50 / grows to N; **Apply fix**; Close | R6 |
| Drop target | `drop-target` | Highlights while a card is dragged over the drawing (2D **and** 3D); dropping = Try | R4, R6 |
| 3D view | `drawing-3d` | Cutaway, realistic bearings, interference volume; lazy-loaded | R5 |
| Weights panel | `weights` | Shaft, Housing, Bearing, **Assembly**, each with the change since the last action; "(est.)" tag; caption "Shaft 12 × 60 mm" | R3, R6 |
| Chart "Fits vs. bore" | `chart` | Step line of the fit count against bore; current-bore marker; click to set bore; text alternative | WF 5, SC, G4 |
| Tray heading and count | `tray-count` | "2 fit, 4 near misses", live; group headings "Fits 2", "Near misses 4" | R7 |
| Fits group (by type) | `group-fits` | Cards that fit, sorted by load rating | R7, SC "grouped by type" |
| Near-misses group | `group-near` | Faded cards with reasons, closest first | R7, SC |
| Bearing card | `card-{id}` | ID, type, d × D × B, load rating, mass, reason; mounting note and shoulder checks (after Try) in the Information tooltip | R7, B2, B3 |
| Card body | `card-{id}` | Click chooses it (D13); a press that moves 5 px becomes a drag onto the drawing (R4). No grip | R4, D13 |
| Card: Try | `try-{id}` | Draws it in the drawing and updates weights and the fix panel within 0.1 s | R6 |
| Card: catalog link | `link-{id}` | Opens NSK in a new tab. Text is "View catalog page" for an exact page and **"View series page"** when the link is NSK's family page (8 of the original 12: 7001AW, 7201AW, 7301AW, 6800, 6000, 7000AW, 6200, 7300BW), so the TA isn't surprised. | R7 |
| Card: Copy ID | `copy-{id}` | Copies "6001"; tooltip "Copy ID" for ISO series numbers (6001), "Copy NSK ID" for NSK-suffixed IDs (7001AW); then "Copied" / "Couldn't copy" | I1 (catalog ↔ CAD gap) |
| Card: Add to compare | `cmp-{id}` | Icon-only Compare button, tooltip "Add to compare"; adds to Compare (max 3) | WF 6 |
| Card: notes | `info-{id}` | Information icon; tooltip with the mounting note, the shoulder check (after Try) and where to buy | B2, B3, I1 |
| Glossary tooltips | `help-{term}` | One sentence each, from glossary.md | I1 |
| Disclaimer | `disclaimer` | "Size check only. Confirm load, speed and fits in the NSK catalog." | I3 |
| Debug overlay (`?debug`) | `debug` | Cursor-to-handle px; move → paint ms; FPS in 3D | R4, R5, R7, G7 |

### States
| ID | State | Trigger | What the user sees | Req |
|---|---|---|---|---|
| S1.0 | **First run** | No saved state, or after Reset | Alex's joint is loaded: shaft 12 mm, bore 28 mm, width 10 mm, carbon steel shaft, aluminum 6061 housing, no load; 2 fit, assembly 89.7 g. The hint strip is visible and the bore handle shows its readout ("Bore 28 mm") until the first drag. There's no pulse, per the style guide's motion rule. (D6) | SC, WF 1–2, R3 |
| S1.1 | Normal | Standard shaft, at least 1 fit | Drawing, populated tray, chart, weights with no bearing (89.7 g for the 12 / 28 / 10 default) | R7 |
| S1.2 | Dragging bore handle | pointerdown on the handle | Readout; tray, count, chart marker and weights update every frame; no animation; pointer capture, so releasing outside the window still ends the drag | R4, R7 |
| S1.3 | Newly unlocked | A drag or Apply fix adds bearings to Fits | Those cards get the fit border and a "New" pill; cleared at the next drag start or when a bearing is chosen; not restored after reload | SC "light up", WF 5 |
| S1.4 | Tried, fits | Try or drop of a fitting card | Teal bearing; weights with deltas (89.7 → 110.2 g); card selected | R6 |
| S1.5 | **Tried, conflict** | Try or drop of a near miss | Amber bearing with the overlap hatched; on-drawing pill "Outer diameter 4 mm too big"; fix panel | R6 |
| S1.6 | Conflict caused by a drag | A bearing is tried and the user drags the bore below its D | The bearing switches to conflict live and the fix panel appears; dragging back clears it | R4, R6 |
| S1.7 | Fix applied | Apply fix | Bore (and width if needed) set to the minimum; bearing turns teal; "New" cards; deltas shown | R6 |
| S1.8 | Fix grows the outside Ø | Fix needs bore > 44 | Fix panel says "Outside Ø grows to 52 mm"; edge moves on Apply | R3, R6 |
| S1.9 | **Nothing fits** | Bore or width too small for every bearing | Fits group: "Nothing fits yet." + chip "Set bore 28 mm" (or "Set width 8 mm", or both: the smallest single change that makes 1 fit); chart flat at 0 left of the marker | R7 |
| S1.10 | **Non-standard shaft** | Shaft 11 or 12.5 | Tray: "No bearing has an 11 mm bore." + chips "Use 10 mm" "Use 12 mm" + Help tooltip; drawing still shows shaft and housing; chart hidden; weights still computed (no bearing) | R8, D3 |
| S1.11 | **Out of range** | Shaft < 10 or > 30 | "We cover 10 to 30 mm shafts." + chip to the nearest size | R8 |
| S1.12 | **Invalid field input** | Empty, letters, 0, negative, too many decimals | Red field + one-line message ("Enter a number from 4 to 25"); the last valid value stays in effect, so nothing else breaks | WCAG 3.3.1 |
| S1.13 | Load entered | Load > 0 | Bearings with Cr < load get "Rated 5.6 kN, below your 8 kN load" (they stay in Fits). Choosing one shows the load panel `load-panel` with up to 3 stronger bearings (`load-option-{id}`, `load-use-{id}`), or `load-none` | G3 |
| S1.14 | Dragging a card | press on a card and move 5 px | Ghost card with shadow; drop target lights; Esc or dropping outside cancels with no change | R4 |
| S1.15 | 3D mode | 3D selected | 3D replaces 2D; presets visible; fields, Try and drop still work; handles 2D only (hint "Drag the housing wall in 2D") | R5 |
| S1.16 | **Loading 3D** | First switch to 3D (lazy chunk) | Skeleton in the canvas: "Loading 3D view" (≤ 1 s typical) | R5 |
| S1.17 | **3D unavailable** | No WebGL | Banner: "3D isn't available in this browser. The 2D drawing has everything."; 2D stays selected | R5 |
| S1.18 | **Saved state unreadable** | Corrupt or old-version localStorage | Defaults + info banner "Couldn't restore your last session. Started fresh." | G6 |
| S1.18b | **Import with unreadable values** | A CAD file with a recognised name but no length (e2e/fixtures/cad/partly-broken.txt) | `import-skipped` warnings in the popover; after Apply the `banner-import` warning names the file and the values that stayed; Close, the next import or Reset clears it | D15 |
| S1.19 | Narrow window | < 1024 px | Page scrolls sideways; nothing reflows | SG §4 |
| S1.21 | **Drawing settings open** | Settings icon | The panel replaces the tray column; the drawing, 3D view, weights and chart stay visible and update live; Esc or Close returns to the tray; settings persist apart from the workspace | D9 |
| S1.22 | **Previewing** | Hover a card 150 ms (or focus its Try) | `preview-bearing` dashed ghost in 2D, bearing shown in 3D; fix panel hidden; weights unchanged; leaving the card restores the tried bearing | D11 |
| S1.23 | **Settings with nothing chosen** | Drawing settings open, no bearing chosen | A sample bearing is drawn; "Sample bearing" `ds-sample-id` with `ds-sample-fit` / `ds-sample-near`; weights unchanged | D16 |
| S1.24 | **Importing** | Import, then a file | Summary of what will be set and any adjustments; Apply sets shaft, bore, width (and the bearing if it matches) as one change | D15 |
| S1.20 | Compare full | 4th add | Add button disabled + tooltip "Compare holds 3. Remove one first." | WF 6 |

## S2 Compare (`#compare`)
| Element | testid | What it does | Req |
|---|---|---|---|
| Back to workspace | `back` | Returns to `#/` with the state intact | — |
| Compare column (×1–3) | `cmp-col-{id}` | A small 2D section **at the same scale in every column**, so sizes compare by eye; ID, type, d × D × B, load rating, mass, "Fits current drawing" or the reason, mounting note | WF 6, SC |
| View catalog / series page (primary) | `cmp-link-{id}` | NSK page in a new tab | R7, SC "follows a link" |
| Try in workspace | `cmp-try-{id}` | Goes back to `#/` and tries it | R6 |
| Remove (Close) | `cmp-remove-{id}` | Removes the column | — |
| Disclaimer | — | Same line as S1 | I3 |

| State | What the user sees |
|---|---|
| **Empty** | "Nothing to compare yet." + button "Back to bearings" |
| 1–3 items | Columns side by side |
| Item for another shaft size | Neutral pill "For 12 mm shaft" (items are kept, not silently dropped) |

## S3 Hello styles (`#styles`)
Contents per SG §14: every token, swatches, type specimens, all 16 icons, every component in every state, the drawing legend. (R2)

## S4 Crash fallback
React error boundary around the app: "Something went wrong." + **Reset and reload** (clears storage, reloads). The error is logged to the console. This is a safety net for the demo; it should never show.

---

## Things the TA might try, and where each is covered
| TA action | Covered by |
|---|---|
| Types "abc", "-5", "0", "", "999", "12.5" in a field | S1.12, S1.10, S1.11 |
| Drags the handle off the canvas or out of the window and releases | Pointer capture (S1.2) |
| Resizes the window or zooms the browser mid-drag | getScreenCTM recomputed each move (R4 test at 1280 / 1920) |
| Drags the bore inside the shaft, or very large | Clamp shaft + 2 to 80 (R4) |
| Uses keyboard only | Sliders, Tab order, Try as the drop equivalent (SG §13) |
| Drops a card outside the drawing, or presses Esc | S1.14 cancel |
| Tries a near miss, then drags the wall out past it | S1.6 → clears, S1.3 "New" |
| Tries, then changes shaft | Tried bearing clears (S1 shaft field rule) |
| Picks brass or PLA | Swatch fill; conflict still readable by hatch and pill (SG §2.9) |
| Enters 100 kN load | S1.13: all flagged; nothing disappears |
| Clicks a catalog link for 7001AW and lands on a family page | Link text "View series page" (S1 card) |
| Asks "where do I buy it?" | Copy ID + the card's Information tooltip "NSK sells through distributors such as RS and McMaster-Carr" (glossary); no unverified store links |
| Refreshes, uses the Back button, opens `#compare` directly | Hash routes, persisted state, S2 empty state |
| Adds a 4th bearing to Compare | S1.20 |
| Asks "why is 6001's weight an estimate?" | "(est.)" tooltip (SG §8.9) |
| Asks "why can't I use an 11 mm shaft?" | S1.10 + the fact check in requirements.md |
| Asks "a 28 mm bearing in a 34 mm hole would be loose" | Mounting note "Bore housing to 28 mm for a light press fit" (G1) |
| Opens on a phone or narrow window | S1.19 (laptop app; the assignment says "correct device") |
| Laptop with no GPU | R5 frame counter in `?debug`; 3D lazy and optional |
| Browser without WebGL | S1.17 |
| Clicks around Styles | S3 |
| Opens Drawing settings and drags every slider to its extremes | Ranges are clamped in display.ts and tested; colors can't change (S1.21) |

## Not covered on purpose (say so if asked)
- Load life calculation, speed, lubrication, tolerances: out of scope, per the disclaimer (I3).
- Bearing types other than deep groove and angular contact; sizes over 30 mm (catalog range decision).
- Mobile layout (laptop target).

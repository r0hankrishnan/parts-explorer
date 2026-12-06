# Bearing Fit Explorer: Style Guide (final, v1, Dec 4 2026)

This is the single source of truth for how the app looks, moves and talks. Every token lives in `src/styles/tokens.css`; lint rejects any color, font, size, spacing, radius, shadow or icon not listed here (see the repo plan). Each rule carries its source tag so we can defend it:

- **R1 to R7** = Technical Requirements (Dec 4)
- **I1 to I3** = User Interviews (beginner, Penn Electric Racing, industry engineer)
- **B1 to B6** = Background Research (NSK guide, Koyo, Chief Delphi, ASEE, Bath, Shneiderman)
- **WF** = wireframe; **SC** = scenario (Original project description)
- **WCAG** = WCAG 2.2 AA (assignment: "the entire app is accessible")
- **TD** = team decision recorded in the decision log

---

## 1. Principles (the why behind every token)
1. **The drawing is the interface.** The user works by dragging the housing, not by filling in a form. Chrome stays quiet and neutral so the drawing carries the meaning. (SC, B6, WF; the assignment warns against "fancy form" designs)
2. **Two status colors, and only two.** Teal means it fits; amber means it conflicts. Blue is reserved for "you can act on this" (buttons, handles, links, selection). Neither blue nor any other color ever stands in for fit or conflict. (R2, R6)
3. **Never color alone.** Every status has an icon, a word and, in drawings, a hatch pattern. This matters because amber on brass is only 2.1:1. (WCAG 1.4.1)
4. **Numbers are monospaced**, so values don't jitter while dragging and columns line up. (R4 speed, R6 weights)
5. **Short copy.** One line per message, plain words, with technical terms explained in a tooltip rather than in paragraphs. (TD, I1)

---

## 2. Color tokens
All text and background pairs were checked for contrast.

### 2.1 Brand and action
| Token | Value | Used for |
|---|---|---|
| `--color-primary` | #1F5FA8 | Primary button background, ghost button text, links, drag handle stroke, chart line, focus ring, selected-card border |
| `--color-primary-hover` | #184E8C | Hover and pressed state for primary items |
| `--color-primary-light` | #E6EEF8 | Tonal button background, selected segment, handle hover fill, drop-target fill, ghost hover |

### 2.2 Text
| Token | Value | Used for |
|---|---|---|
| `--color-text` | #14212B | All body text, headings, tooltip background |
| `--color-text-muted` | #4B5B68 | Secondary text: units, captions, axis labels, near-miss titles, disabled text |
| `--color-text-on-primary` | #FFFFFF | Text and icons on primary and on tooltips (alias of surface white) |

### 2.3 Borders
| Token | Value | Used for |
|---|---|---|
| `--color-border-strong` | #7B8894 | Input, field and secondary-button borders; card border on hover (3.6:1, passes the 3:1 rule for UI components) |
| `--color-border-subtle` | #D9DFE4 | Dividers, resting card borders, chart gridlines. **Decorative only**: never the only boundary of an input (1.3:1). |

### 2.4 Backgrounds
| Token | Value | Used for |
|---|---|---|
| `--color-bg-app` | #F3F5F7 | Page background; 3D scene clear color |
| `--color-bg-surface` | #FFFFFF | Panels, cards, drawing canvas, fields |
| `--color-bg-sunken` | #EEF2F5 | Tray background, segmented-control track, near-miss cards, disabled fields, neutral pills |

### 2.5 Status: fits (teal)
| Token | Value | Used for |
|---|---|---|
| `--color-fit` | #0B7A6B | Fitted bearing stroke (2D and 3D), Checkmark icon, "New" card border |
| `--color-fit-strong` | #0B6B5E | **Text** on teal-light (5.6:1); fits-pill text |
| `--color-fit-light` | #E2F3F0 | Fitted bearing fill in 2D, fits-pill background |

### 2.6 Status: conflict (amber)
| Token | Value | Used for |
|---|---|---|
| `--color-conflict` | #B45309 | Conflict stroke and hatch in 2D, overlap (interference) volume in 3D (solid), WarningAlt icon, invalid field border |
| `--color-conflict-strong` | #8A4B08 | **Text** on amber-light (6.1:1); reason lines; conflict-pill text |
| `--color-conflict-light` | #FFF1DD | Fix panel background, conflict-pill background, tried-bearing fill when it doesn't fit |

### 2.7 Drawing lines
| Token | Value | Used for |
|---|---|---|
| `--color-line` | #6B7A87 | Section hatch, centerline, dimension lines and arrows, chart axes |
| `--color-line-strong` | #2B3A47 | Part outlines (shaft, housing, bearing rings), current-bore marker on the chart |

### 2.8 Material swatches (data, not tokens)
The 12 colors (v1.9; was 9) in `catalog.json > materials[].color` (for example carbon steel #8A949E and brass #C9A44C) may appear **only as fills of shaft and housing in the 2D drawing and the 3D scene**, and in the swatch dot next to each option in the material select. They are read from the data file at runtime and never typed into code. Lint allows hex values only in `tokens.css` and `catalog.json`. (R3 materials; realism of the 3D view)

### 2.9 Fixed rules
- Text color pairs (all computed):

  | Text | Background | Ratio |
  |---|---|---|
  | text | white | 16.4 |
  | muted | white | 7.0 |
  | muted | sunken | 6.2 |
  | primary | white | 6.4 |
  | white | primary | 6.4 |
  | primary | primary-light | 5.5 |
  | fit | white | 5.2 |
  | fit-strong | fit-light | 5.6 |
  | conflict | white | 5.0 |
  | conflict-strong | conflict-light | 6.1 |

- **Never put `--color-fit` or `--color-conflict` text on their own light tints** (4.5:1 is borderline). Use the `-strong` shade.
- Weight changes are neutral, not good or bad: deltas use `text-muted`, never teal or amber. Lighter isn't automatically better; Interview 3 notes engineers trade size and capacity.
- No gradients and no transparency except: the drag ghost (opacity 0.9), the near-miss thumbnail (opacity 0.5). The 3D overlap volume is solid (v1.4; was opacity 0.55).

---

## 3. Typography
Fonts are self-hosted with `@fontsource/ibm-plex-sans` and `@fontsource/ibm-plex-mono`. There are no external font calls, so they work offline and on GitHub Pages. (R2)

| Token | Family / weight | Size / line height | Used for |
|---|---|---|---|
| `--type-title` | Plex Sans 600 | 28 / 36 | Page title (one per page: "Bearing Fit Explorer", "Compare", "Styles") |
| `--type-heading` | Plex Sans 600 | 20 / 28 | Panel headings: "Bearings", "Weights", "Fits vs. bore" |
| `--type-subheading` | Plex Sans 600 | 16 / 24 | Tray group headers ("Fits 2", count in muted Mono), fix-panel title |
| `--type-body` | Plex Sans 400 | 14 / 20 | Default text; field labels |
| `--type-label` | Plex Sans 500 | 14 / 20 | Button labels, segmented labels, select values |
| `--type-small` | Plex Sans 400 / 500 | 13 / 18 | Mounting note, reason line, helper and error text, card meta |
| `--type-caption` | Plex Sans 500 | 12 / 16 | Pills, tooltips, disclaimer, chart axis titles |
| `--type-num-lg` | Plex Mono 500 | 20 / 28 | Assembly weight in the weights panel |
| `--type-num-md` | Plex Mono 500 | 16 / 24 | Bearing ID on cards ("6001") |
| `--type-num` | Plex Mono 500 | 14 / 20 | Field values, weight rows |
| `--type-num-sm` | Plex Mono 500 | 13 / 18 | Card dimensions, deltas, drawing dimension labels, drag readout |
| `--type-num-xs` | Plex Mono 500 | 12 / 16 | Chart tick labels |

Rules:
- Any number with a unit is set in Mono. Units follow a regular space and are shown in the `text-muted` color: "28 mm". (R4, R6)
- Only 6 sizes (28/20/16/14/13/12) and 4 weights exist. No italics, no all caps, no letter-spacing changes.
- Sentence case for every label, button and heading.

---

## 4. Spacing, size and layout
**Spacing scale** (4 px base), with no other margin, padding or gap values:

| Token | px |
|---|---|
| `--space-1` | 4 |
| `--space-2` | 8 |
| `--space-3` | 12 |
| `--space-4` | 16 |
| `--space-5` | 24 |
| `--space-6` | 32 |
| `--space-7` | 48 |

**Insets and stacking (v1.6):** content inside a panel sits `--space-4` (16) from the panel's edges, and blocks stacked inside a panel (drawing, fix panel, load panel) are `--space-4` apart, top included. Nothing sits flush against another block. Panels in the main grid are `--space-4` apart.

**Containment (v1.6):** text never leaves its control or its container's inset; labels in fixed-height controls (segments, buttons, pills) never wrap; a select is at least as wide as its longest option. e2e/layout.spec.ts checks this at 1024, 1280 and 1920 px in every main state (`npm run check:ui`).

**Control heights:** `--control-h` 32 px (buttons, fields, selects, segments), `--control-h-sm` 24 px (icon buttons inside cards, chips), `--pill-h` 20 px. Hit targets are never below 24 × 24. (WCAG 2.5.8)

**Layout (laptop, R4 tests at 1280 and 1920):**
- Top bar: 56 px tall. App name on the left; on the right, Compare (with count) and Reset; the Styles link sits in the footer and shows only with `?debug` (v1.6: #styles is a course page, not for users; the route still works).
- Toolbar row (48 px), from left to right:
  1. Shaft (number field)
  2. Housing bore Ø (number field, v1.8: kept in step with the bore handle)
  3. Width (number field)
  4. Shaft material (select)
  5. Housing material (select)
  6. Load, optional (number field)
  7. 2D/3D segmented control
  8. View presets (3D only)
- At 1280 px and wider the toolbar is one row (2D view); at 1024 it wraps to two.
- Main grid: `minmax(560px, 1fr) 384px`. The left column holds the drawing (flexible height, at least 360 px), then a row with Weights (1/2) and the "Fits vs. bore" chart (1/2). The right column is the tray, scrolling on its own, full height.
- Supported widths are 1024 to 2560 px. Below 1100 px the tray is 320 px. Below 1024 px the app keeps a minimum width of 1024 and the page scrolls sideways (laptop target; the assignment says "UI is on the correct device").

**Z-index tokens:**

| Token | Value |
|---|---|
| `--z-base` | 0 |
| `--z-sticky` | 10 (top bar and toolbar) |
| `--z-drag` | 100 (card drag ghost) |
| `--z-tooltip` | 200 |

---

## 5. Shape and elevation
- **Radius:** `--radius-sm` 4 px (buttons, fields, segments, chips), `--radius-md` 8 px (cards, panels, fix panel, canvas), `--radius-full` 999 px (pills, drag handles).
- **Borders:** `--border-w` 1 px everywhere; `--border-w-emph` 2 px only for the selected or tried card (primary), the newly unlocked card (fit) and the focus ring.
- **Shadows:** two tokens only, both tinted with the text color.
  - `--shadow-raised`: 0 2px 6px rgb(20 33 43 / 0.12), for tooltips and menus.
  - `--shadow-drag`: 0 6px 16px rgb(20 33 43 / 0.20), for the card being dragged.
  - Panels and cards are flat; borders separate them.

---

## 6. Motion
| Token | Value | Used for |
|---|---|---|
| `--dur-fast` | 120 ms | Hover, pressed and focus changes |
| `--dur-base` | 200 ms | "New" highlight fade-in; fix-panel open; 3D housing resize settling |
| `--dur-camera` | 400 ms | 3D preset view moves (R5: "about 0.4 seconds") |
| `--dur-pulse` | 3000 ms | One slow cycle of the 3D overlap glow while the mouse is on it (D12; v1.10, was 1200 ms) |
| `--ease-standard` | cubic-bezier(0.2, 0, 0, 1) | Everything |

Rules:
- **2D never animates during a drag.** The handle, outer edge, list and chart update in the same frame. (R4 "same frame", R7 within 0.1 s, B6 Shneiderman: 100 ms)
- 3D starts updating in the same frame and may ease to the final size within 200 ms. (R5 within 0.1 s to start)
- `prefers-reduced-motion: reduce` sets every duration to 0, including camera moves.
- No looping or attention-seeking animation. "New" cards get a static fit border and a "New" pill, no pulse. The one exception is the 3D overlap, which pulses softly only while the mouse is on it (D12); with reduced motion it shows a steady glow instead.

---

## 7. Iconography: IBM Carbon (`@carbon/icons-react`)
Decided by the team (see the decision log). Carbon was designed alongside IBM Plex (same grid, stroke weight and corner style), so icons and type read as one system, and it avoids the generic look of the default library. Requirement 2 is updated to match.

### 7.1 App mark (v1.6)
A ball bearing seen end-on (outer ring, inner ring, 8 balls) in `--color-primary`, 28 px, left of the app name in the top bar (`src/ui/BrandMark.tsx`, `currentColor`). The browser icon `public/favicon.svg` is the same drawing (with PNG copies rendered from it: `favicon-32.png` for browsers without SVG tab icons, `apple-touch-icon.png` 180 px on white for iOS); a file can't read CSS variables, so its hex is the one exception, checked against the token by tests/brand.test.ts. It is not an icon and is never used elsewhere.

**Allowed set (18 icons; Export added in v1.6, D15). Lint rejects any other import.**

| Icon | Replaces (lucide) | Where it's used |
|---|---|---|
| WarningAlt | TriangleAlert | Conflict pill, reason lines, fix panel, invalid field |
| Checkmark | Check | Fits pill |
| Help | CircleHelp | Glossary tooltips next to terms (Bore, Width, Load rating, Shoulder) |
| Copy | Copy | Copy bearing ID on a card (for ordering) |
| DocumentImport | FileUp | Top bar: Import (dimensions from a CAD file, D15) |
| Information | Info | Card notes button (with tooltip) and dismissible info banners. Never on a plain hint: an ⓘ with nothing to hover reads as broken (v1.6; the 3D "Drag the housing wall in 2D" hint is plain muted text) |
| Reset | RotateCcw | Reset workspace (top bar) |
| Ruler | Ruler | Prefix in the Shaft and Width fields |
| Close | X | Remove from Compare, dismiss fix panel |
| Launch | (new) | "View catalog page" (opens a new tab) |
| Draggable | (new) | On the drag ghost while a card is dragged onto the drawing (R4). Cards have no grip since D13. |
| ChartStepper | (new) | "Fits vs. bore" chart heading |
| Compare | (new) | Compare button and top-bar link |
| Add | (new) | Number field stepper + |
| Subtract | (new) | Number field stepper − |
| ChevronDown | (new) | Select fields |
| Export | (new, D15) | Top bar: Export (a menu of CAD formats) |
| Settings | (new, D9) | Top bar: opens the Drawing settings panel. Icon-only when closed, tooltip "Drawing settings" / "Change how the 2D and 3D drawings look. Opens in place of the bearing list." While open it is pressed (tonal: primary-light fill, primary border and text) and reads "Editing drawing"; tooltip "Close drawing settings and show the bearing list". (v1.3) |

Rules:
- Size 16 in text, pills, cards and buttons with labels; size 20 for icon-only toolbar buttons. Color is always `currentColor`.
- An icon-only button must have an `aria-label` and a tooltip. Decorative icons get `aria-hidden`.
- No icon without a word next to it, except Copy, Close, Reset, the steppers, and on bearing cards Information (mounting and buying notes) and Compare (add to compare), which have tooltips. (v1.2: copy reduction)
- 2D/3D and the view presets use text labels, not icons ("2D", "3D", "Iso", "Front", "Right", "Top"), because text is clearer than icon guesses for these.

---

## 8. Components (token map and states)
Every component supports: default, hover, focus-visible (2 px `--color-primary` ring, 2 px offset), pressed and disabled. Disabled means `text-muted` on `bg-sunken`, with `border-subtle` and a not-allowed cursor. Opacity is never the only disabled signal.

### 8.1 Buttons (`--control-h` 32, padding 0 12, `--radius-sm`, `--type-label`, 16 px icon with an 8 px gap)
| Variant | Default | Hover | Where it's used (one primary per region) |
|---|---|---|---|
| Primary | bg primary, text white | bg primary-hover | **Apply fix** (fix panel); **View catalog page** on Compare cards |
| Secondary | bg surface, 1 px border-strong, text | bg sunken | **Try** on each card; "Use 10 mm" chips |
| Tonal | bg primary-light, text primary | border primary | Selected segment; **Add to compare** |
| Ghost | transparent, text primary | bg primary-light | **View catalog page** + Launch on tray cards; Reset; Copy; Close |

### 8.2 Number field (Shaft, Housing bore Ø, Width, Load)
- 32 px tall; 1 px `border-strong`; `radius-sm`; surface background. Label above in `--type-body`. Value in `--type-num`; unit suffix ("mm", "kN") in `text-muted`; Ruler prefix for Shaft, Housing bore Ø and Width; the input is 44 px wide (fits "12.7"), or 64 px when it has a placeholder (Load); Subtract/Add 24 px ghost steppers.
- Housing bore Ø (v1.8): whole mm, shaft + 2 to 80 mm, the same limits as the handle; typing a value is the same change as a drag (the list, chart, weights and fix panel follow).
- Keyboard: ↑/↓ step 1 (Shaft, Housing bore Ø and Width) or 0.1 (Load); Shift adds ×5. Typing commits on Enter or blur.
- **Invalid:** border `conflict`, plus a WarningAlt and a 13 px message in `conflict-strong` under the field.
- **Non-standard shaft (11 mm, 12.5 mm):** the field isn't red (the value is legal), and the tray shows the non-standard-shaft empty state (§10).
- Load is optional: placeholder "Optional", with a Help tooltip: "The force the bearing has to carry, in kN. Leave blank if you don't know it." (B1, I1; v1.6, was developer-facing wording)

### 8.3 Select (materials)
Same box as the number field, with ChevronDown. Each option has a 12 px swatch dot (material color, the allowed data use) followed by its name. The native `<select>` is styled for accessibility and speed.
- **Lists per part (v1.9, D18):** each select lists only the materials `catalog.json` marks for that part (`parts`). Shaft: carbon steel, 4140 alloy steel, stainless steel 304, aluminum 7075, titanium Ti-6Al-4V. Housing: carbon steel, stainless steel 304, aluminum 6061, aluminum 7075, gray cast iron, brass, acetal (Delrin), nylon 6/6, PLA and PETG (3D printed, solid). A saved material not offered for its part falls back to the default.

### 8.4 Segmented control (2D/3D, view presets)
Track `bg-sunken`, 2 px inner padding, `radius-sm`. Segments are 28 px tall and use `--type-label`. Selected = tonal (primary-light bg, primary text); unselected = text-muted. Arrow keys move the selection (radio-group pattern).

### 8.5 Pills (20 px, `radius-full`, padding 0 8, `--type-caption`, 12 px icon)
| Variant | Background / text | Content |
|---|---|---|
| Fits | fit-light / fit-strong | Checkmark + "Fits" |
| Conflict | conflict-light / conflict-strong | WarningAlt + "Doesn't fit" |
| New | fit-light / fit-strong | "New" (unlocked by the last drag) |
| Type | bg-sunken / text-muted | "Deep groove" / "Angular contact" |

### 8.6 Bearing card (tray)
- Surface, 1 px `border-subtle`, `radius-md`, padding 12, gap 8.
- **Whole card is clickable (D13):** clicking anywhere on a card that isn't one of its buttons or links chooses that bearing (same as Try); cursor pointer. A press that moves 5 px or more becomes a drag onto the drawing instead (R4, kept without a visible grip). Clicking the chosen card again does nothing.
- **Row 1:** ID in `--type-num-md` ("6001"); Type pill; Information (icon button) and Copy (icon button).
- **Row 2:** dimensions as "12 × 28 × 8 mm" (`--type-num-sm`, muted), then "5.6 kN" (tooltip "Load rating") and "20.5 g (est.)" or "37.0 g".
- **Row 3, only when shown:** a reason line or a load line.
- **Information tooltip** (hover or focus): the mounting notes (B3, I3; v1.9 material-aware, D18), one line each; the load rating line; after Try, the shoulder check; and "NSK sells through distributors such as RS and McMaster-Carr." The notes follow the housing material (`housingFit`) and the shaft material (`shaftNote`); the same lines show on Compare.
  - Steel, stainless or gray cast iron housing: "Bore housing to 28 mm for a light press fit".
  - Aluminum or brass housing: that line, then "Aluminum expands more than the bearing when warm: fit slightly tighter or add a retaining ring" ("Brass …" for brass).
  - Acetal or nylon housing: the bore line, then "Plastic creeps and loosens over time: add a retaining lip or adhesive".
  - PLA or PETG (printed) housing: "Print the bore at 28 mm, then test the fit", then "Printed plastic creeps and loosens over time: add a retaining lip or adhesive".
  - Aluminum 7075 shaft adds "Aluminum shaft: the bearing seat wears, so keep loads light or add a steel sleeve"; titanium shaft adds "Titanium shaft: grease the seat before pressing to stop galling".
- **Row 4:** Try (secondary), View catalog page (ghost + Launch), Add to compare (tonal icon-only Compare button; tooltip "Add to compare" / "Remove from compare").
- v1.2 (copy reduction, team request): the mounting note, shoulder check and buying note moved from visible rows into the Information tooltip; "Load rating" moved into a tooltip.

| State | Treatment |
|---|---|
| Hover | border-strong; after 150 ms the bearing is previewed in the drawing (D11, §9) |
| Tried / selected | 2 px primary border |
| Newly unlocked | 2 px fit border + "New" pill with tooltip "Fits since your last change". Cleared on the next change to the drawing or when a bearing is chosen; not restored after a reload (v1.5). |
| Dragging | `--shadow-drag`, opacity 0.9, cursor grabbing |
| Near miss | bg-sunken, ID in text-muted, thumbnail at opacity 0.5. The reason line stays full contrast in conflict-strong with WarningAlt (WCAG: informative text is never faded). |

### 8.7 Tray
- Heading "Bearings" plus a live count "2 fit · 4 near misses" (aria-live polite, 500 ms debounce).
- Groups: **Fits · n**, subdivided by type (Deep groove, Angular contact), then **Near misses · n** (closest first, by how far off they are).
- Sort within a group: load rating, high to low. (I2, I3: capacity is the next question)
- Footer disclaimer (§11).

### 8.8 Fix panel (appears in the drawing area after trying a bearing that doesn't fit)
- Background conflict-light, `radius-md`, padding 16, margin 16 on every side (§4 insets; v1.6, the top was flush with the drawing).
- Title (WarningAlt + reason) in conflict-strong 16/600.
- Line: "Fix: bore at least 32 mm".
- Effect rows in Mono: Housing 36.4 g → 31.3 g; Assembly → 121.6 g; Bearings that fit 2 → 4; Outside diameter stays 50 mm (or "grows to 52 mm").
- Actions: **Apply fix** (primary) and Close (ghost icon). (R6)
- Several reasons are stacked, one per line: "6301: Outer diameter 9 mm too big", then "Width 2 mm too wide".

### 8.8b Load panel (D14; appears in the drawing area when the chosen bearing's rating is below the load)
- Same surface as the fix panel. Title: "6001: rated 5.6 kN, below your 8 kN load".
- Line: "A bigger bearing carries more. These are rated for 8 kN:"
- Up to 3 rows (`src/lib/loadFix.ts`; ones that fit now first, then the smallest space change): ID (Mono), rating, "Fits now" / "Needs bore 32 mm" / "Needs bore 37 mm, width 12 mm", and **Use** (secondary, small), which sets that space and chooses the bearing.
- None rated high enough: "No 12 mm bearing is rated for 100 kN. Lower the load or use a bigger shaft."
- Close (ghost icon); it comes back when the drawing, the bearing or the load changes.

### 8.9 Weights panel
- Rows: Shaft, Housing, Bearing, then a 1 px divider and **Assembly** (`--type-num-lg`).
- Each row: label (body), value (`--type-num`) and the change since the last try (`--type-num-sm`, muted, "+20.5 g" / "−5.1 g"). A row that didn't change shows no delta (v1.2; was "no change").
- Estimated values carry the suffix "(est.)" with a tooltip: "Estimated from size; NSK doesn't list a mass." (R3, R6)
- A caption shows the shaft length used: "Shaft 12 × 60 mm".

### 8.10 Chart: Fits vs. bore (WF step 5, SC "3 mm more")
- Title 20/600 with the ChartStepper icon. SVG, 160 px tall.
- x-axis: housing bore, shaft + 2 to 80 mm. y-axis: number of bearings that fit.
- Step line: 2 px primary. Current bore: 1 px line-strong vertical line with a Mono readout. Gridlines: border-subtle. Ticks: `--type-num-xs` in text-muted.
- Clicking the chart sets the bore (same function as the drag).
- Has a text alternative: "At 28 mm, 2 fit. Next step: 32 mm, 4 fit." (WCAG 1.1.1)

### 8.11 Tooltip
Background `--color-text`, text white, `--type-caption`, padding 4 8, `radius-sm`, `--shadow-raised`, max width 240 px. Shows on hover and on keyboard focus; Esc hides it.
- **Always readable (v1.5):** rendered in a top layer (a portal on `body`, `position: fixed`, `--z-tooltip`), placed from the control's position, so no scrolling tray, card or panel can clip or cover it. It opens on its preferred side (above, or below in the toolbar), flips when there's no room and stays 8 px inside the window. e2e/tooltips.spec.ts hovers every tooltip on every screen to check this.

### 8.13 CAD import and export (D15; top bar, before Compare)
- **Import** (ghost, DocumentImport; tooltip "Set the shaft, bore and width from a CAD file") opens a 320 px popover "Import from CAD": a dashed drop zone ("Drop a SolidWorks equations file (.txt) or a parameters file (.csv)") with **Choose file**. After reading: rows Shaft, Bore, Width (and Bearing) in Mono, one muted line per value the app had to change ("Width 30 mm is set to 25 mm (4 to 25 mm, whole mm)"), then **Apply** (primary) and Cancel. Nothing recognised: "No shaft, bore or width found in that file."
- **Export** (ghost, Export; tooltip "Download these dimensions for your CAD model") opens a menu: "SolidWorks equations (.txt)", "Parameters for Fusion or Onshape (.csv)", "2D section sketch (.dxf)". Files are named `bearing-fit-12x28x10.txt`.
- Variables (mm): Shaft_d, Shaft_length, Housing_bore, Housing_width, Housing_OD, and with a chosen bearing Bearing_d, Bearing_D, Bearing_B (plus Bearing_id in the CSV). Import also reads loose "Name = 0.5 in" lines and converts in, cm and m.
- A button's tooltip hides while its popover is open.
- **Unreadable values** (a recognised name whose value isn't a length, e.g. `"Housing_bore"= twelve mm`): before Apply, one warning banner per value in the popover, "Housing_bore ("twelve mm") couldn't be read, so the bore stays 28 mm"; after Apply, one dismissible warning banner under the top bar, "Couldn't read Housing_bore ("twelve mm") in arm.txt, so the bore stayed 28 mm." (several: "Couldn't read 2 values in arm.txt, so these stayed as they were: bore 28 mm, width 10 mm."). It stays until closed, the next import or Reset; not a toast (§8.12). A bad line is not reported when another line sets the same value.
- **Errors** (`import-error`, nothing changes): every value unreadable: "Couldn't read Housing_bore ("??"). Use a length like 12 mm or 0.5 in."; no names found: "No shaft, bore or width found in that file."; empty: "That file is empty."; .xlsx, .xls or a renamed spreadsheet: "Excel files can't be read. Save the sheet as .csv and import that."; any other binary file: "That file isn't text. Import a .txt or .csv file."

### 8.12 Banner (inline, never a toast)
Info: primary-light background with Information icon and text. Warning: conflict-light background with WarningAlt and conflict-strong text. One line.

---

## 9. 2D drawing (SVG, R4)
- **Units:** the viewBox is in millimetres (1 unit = 1 mm), so `getScreenCTM()` converts the pointer straight into mm and proportions are true. (R4, R5 "same proportion")
- **View:** a half-section side view. The centerline is the shaft axis, the upper half is cut (hatched) and the lower half shows outlines. Shaft length is 60 mm. The view auto-fits to the housing outside diameter plus 10 mm margin, and only refits when a drag ends, so the handle never jumps under the cursor.
- **Strokes:** `vector-effect: non-scaling-stroke`.

| Element | Treatment |
|---|---|
| Part outlines | 1.5 px line-strong |
| Section hatch | 1 px line, 45°, 2 mm spacing |
| Centerline | 1 px line, chain dash 12-3-2-3 (ISO 128 axis convention) |
| Shaft | Material swatch fill + outline |
| Housing | Material swatch fill; cut face hatched at 45° in line |
| Bearing that fits | Rings filled fit-light, stroked fit 1.5 px; balls as fit-stroked circles |
| Tried bearing that doesn't fit | Rings filled conflict-light, stroked conflict. **Overlap region hatched in conflict at −45°** (opposite to the section hatch so it reads as different), plus an on-drawing conflict pill naming the dimension. (R6, SC "highlights the exact dimension") |

- **Handles:**
  - Bore handle on the housing wall: drags up and down. Width handle on the housing side face: drags left and right. (TD)
  - Each is drawn as a 12 px circle with surface fill and a 2 px primary stroke, with a **24 px invisible hit area**.
  - Hover: primary-light fill. Active: primary fill. Focus: ring.
  - Cursors: `ns-resize` for the bore handle, `ew-resize` for the width handle.
- **Drag readout:** a Mono 13 label next to the handle ("Bore 28 mm"), on a white background with a border-subtle edge.
- **Handle behavior:**
  - **While dragging, the handle follows the cursor exactly** (R4: within 2 px). The *values* (readout, list, chart, weights) use the nearest whole mm. On release, the handle snaps to that whole mm. A snapped handle would lag up to ½ mm, which is about 4 px at 1920 px wide and breaks R4. ↑/↓ or ←/→ move 1 mm; Shift moves 5 mm. `role="slider"` with `aria-valuetext` "Housing bore 28 millimetres".
  - Bore range: shaft + 2 to 80 mm. Width range: 4 to 25 mm. (R4 "never smaller than the shaft"; the largest catalog D is 72)
- **Dimension lines:** 1 px line with 6 px arrowheads. Labels in Mono 13 with a white backing: "Housing bore Ø 28 mm" (v1.8, was "Bore Ø28 mm"), width and outside Ø. The outside Ø label turns into "Outside Ø 52 mm (grew)" while it's above 50. (R3 update)
- **Preview (D11):** while a card is hovered (or its Try button focused) for 150 ms, that bearing is drawn as a ghost in place of the tried bearing: rings stroked 1.5 px with a 5-3 mm dash and no fill, balls unfilled, in fit or conflict color. No overlap hatch, conflict pill or fix panel. It disappears when the pointer leaves the card. In 3D the previewed bearing renders like a tried one.
- **Drop target** (while dragging a card): the housing-bore area gets a primary-light fill and a 1.5 px dashed primary outline. (R4)
- **Canvas:** surface background, `radius-md`, 1 px border-subtle, no grid.

## 10. Empty, error and edge states (copy kept to one line)
| Situation | Where | Copy | Actions |
|---|---|---|---|
| Shaft not a standard bore (for example 11, 12.5) | Tray | "No bearing has an 11 mm bore." Help tooltip: "Bearing bores come in set sizes. Step the shaft down where the bearing sits." | Secondary chips: "Use 10 mm" and "Use 12 mm" |
| Shaft outside 10 to 30 mm | Tray | "We cover 10 to 30 mm shafts." | Chip to the nearest size |
| Nothing fits at this bore and width | Tray (Fits group) | "Nothing fits yet." | Chip: "Set bore to 26 mm" (the smallest change that makes one fit) |
| Load higher than a bearing's rating | Card row 3 | "Rated 5.6 kN, below your 8 kN load" (WarningAlt) | Choose it: the load panel lists stronger bearings and the space each needs (§8.8b). The card never moves out of Fits. |
| Shoulder data present (15 to 30 mm bearings) | Card Information tooltip, after Try | "Shaft shoulder ≥ 17 mm, housing shoulder ≤ 26 mm, corner radius ≤ 0.3 mm", with Help tooltip on "shoulder" | none (B2) |
| Shoulder data missing (original 12) | Card Information tooltip, after Try | "Shoulder sizes: see catalog page" | none |
| Import value unreadable | Import popover, then top banner (warning) | "Couldn't read Housing_bore ("twelve mm") in arm.txt, so the bore stayed 28 mm." (§8.13) | Close |
| Saved state unreadable | Top banner (info) | "Couldn't restore your last session. Started fresh." | Close |
| Compare full (3) | Tonal button disabled + tooltip | "Compare holds 3. Remove one first." | none |

## 11. Content rules
- **Units:** number, space, unit: "28 mm", "110.2 g", "5.6 kN". Dimensions are written d × D × B with "×" (U+00D7): "12 × 28 × 8 mm".
- **Precision:** weights to 1 decimal; dimensions as whole mm unless the catalog value has a .5; load rating to 1 or 2 decimals as listed.
- **Deltas:** "+20.5 g", "−5.1 g" (true minus U+2212), or "no change".
- **Reasons:** "[Dimension] [n] mm too [big | wide]". The dimension names are "Outer diameter" and "Width". Several reasons are shown one per line (separate pills on the drawing), never joined with a separator. (R3 exact wording)
- **No dots as separators (v1.5, team request):** no middle dot "·" or bullet "•" anywhere in the UI. Use a comma, a line break, layout spacing or words instead: "2 fit, 4 near misses", "Fits 2", "2 fit at 28 mm".
- **Verbs on buttons:** Try, Apply fix, View catalog page, Add to compare, Reset, Use 10 mm.
- **Terms:** Bore, Width, Outside diameter, Load rating, Shoulder, Press fit. Each has a Help tooltip whose text comes from glossary.md, one sentence each. (I1: beginners don't know the terms)
- **Disclaimer** (tray footer and Compare page): "Size check only. Confirm load, speed and fits in the NSK catalog." (I3: fit is the first screening step)
- No exclamation marks, no "simply" or "just", no jargon without a tooltip, and no message longer than one line.

## 12. 3D scene (R5; also see the look reference artifact in Step 3)
- Clear color `--color-bg-app` (read from CSS at runtime). Shaft and housing use the material swatch colors. Metals (steels, cast iron, aluminum, titanium, brass) use metalness 0.6 and roughness 0.4; plastics (acetal, nylon, PLA, PETG) use metalness 0 and roughness 0.7.
- Bearing rings: stainless steel from the catalog data, whether or not the bearing fits (D12; Drawing settings can switch to a status tint or full status color). The overlap with the housing is a **solid** conflict-amber volume with plain conflict cut faces, drawn with a polygon offset so it never flickers against the faces it shares with the outer ring and the housing bore. While the mouse is on it, it glows softly toward `--color-conflict-light` (emissive 0.05–0.25, one slow breath per `--dur-pulse`), easing in and out rather than switching on; steady 0.15 with reduced motion. Other cut faces use the section hatch in `--color-line`.
- The axis widget is monochrome: `--color-line-strong` lines with X, Y and Z text labels. CAD's usual red/green/blue would add three colors outside the palette. (TD default; we can revisit in Step 3)
- Zoom (v1.5): our own wheel handler instead of OrbitControls' (which moves a fixed 5% per wheel event whatever the scroll amount, and only toward the center). Zoom is proportional to the scroll amount, trackpad pinch works, it zooms toward the point under the cursor, and the distance is limited to 0.6× to 8× the scene size.
- Preset buttons: Iso, Front, Right, Top, Bottom, Back and Left, all in one segmented control (R5; v1.6, the overflow menu was removed because the toolbar has room). The selected preset clears as soon as the user orbits, pans or zooms (the view no longer matches it), and clicking any preset, including the last one, moves the camera there and clears leftover orbit momentum so it lands exactly (v1.6). Camera moves take `--dur-camera`.

## 13. Accessibility rules (WCAG 2.2 AA)
- Contrast: see §2.9. Every status uses icon, word and pattern.
- Everything works by keyboard: Tab order is toolbar → drawing handles → tray → weights → chart. Cards can be "dropped" with the Try button (the keyboard equivalent of drag-and-drop). Handles are sliders.
- Visible focus everywhere (2 px primary ring, 2 px offset).
- Live regions (polite): the tray count (debounced 500 ms); the chosen bearing's result ("6301 doesn't fit: Outer diameter 9 mm too big, Width 2 mm too wide", plus the load line), kept in the page so changes are always read; the import summary. Errors use `role="alert"`.
- Screen readers (v1.6): one `h1` per page (the workspace's is visually hidden), no skipped heading levels; every control has an accessible name; the 2D drawing's label names the dimensions and the shown bearing ("Bearing", "Previewing" or "Sample", with its reasons); the 3D view's label names the dimensions and the bearing; the chosen card has `aria-current` and says "chosen"; nothing focusable without a role (values with tooltips repeat their meaning as visually hidden text, and the card's Information tooltip lists them for keyboard users).
- A "Skip to bearing list" link appears on the first Tab. Popovers move focus to their first control, Up/Down move through menu items, Esc closes and returns focus to the button.
- Checked by e2e/a11y.spec.ts on every screen (names, references, headings, image text, announcements, skip link and menu focus).
- Hit targets ≥ 24 px; reduced motion honored; zoom to 200% without loss (the tray scrolls).

## 14. Hello styles page (#styles), required contents (R2)
Every color token with its name and hex; the 9 material swatches labeled "data"; each type token rendered with its spec; all 18 icons with their Carbon names; one of each button variant in each state; a number field (normal, invalid); a select; a segmented control; all 4 pills; one bearing card in each state; the 2D drawing legend (outline, hatch, fit, conflict overlap, handle); spacing, radius and shadow swatches.

## 16. Drawing settings panel (D9)
A small, out-of-the-way panel for adjusting how the 2D and 3D drawings look. It's reached only from the Settings icon in the top bar.
- **Settings icon state (v1.3):** while the panel is open, the top-bar Settings button is pressed (`aria-pressed`, tonal: primary-light fill, primary border and text) and shows the label "Editing drawing", so it's clear the left column is in drawing-edit mode. Its tooltip says what a click does (§7). Toolbar and top-bar tooltips open downward so the top bar never clips them.
- **Sample bearing (v1.6, D16):** when no bearing is chosen, the drawings show a sample so the bearing settings have something to change: "Sample bearing" with its ID on the right (Mono, muted), then a full-width segmented control **Fits** / **Doesn't fit** (the strongest bearing that fits, or the closest near miss). Display only: no weights, fix panel or announcement; it goes away when the panel closes.
- Selects span the control and value columns so their longest option fits; segment labels never wrap.
- **One view at a time (v1.5):** a segmented control at the top, "2D drawing" / "3D view" (`ds-view-2d`, `ds-view-3d`), shows only that view's settings. It is the same setting as the toolbar's 2D/3D toggle, so it switches the drawing too (caption "Switches the view too").
- **Layout:** while open, the panel **replaces the tray column** (same 384 px, same position). The drawing, weights and chart stay fully visible on the left, so every change shows while you move the control. No modal and no scrim. Close it with the Close icon or Esc; the tray comes back.
- **What can change** (one table, `src/styles/display.ts`: key, default, min, max, step; defaults = this guide):

  | Setting | Default | Range / options |
  |---|---|---|
  | Outline weight | 1.5 px | 1–2.5, step 0.25 |
  | Hatch weight | 1 px | 0.5–1.5, step 0.25 |
  | Hatch spacing | 2 mm | 1–4, step 0.5 |
  | Section hatch angle | 45° | 30 / 45 / 60 |
  | Conflict hatch | −45° | −45° / horizontal / cross |
  | Handle size | 12 px | 8–16 (hit area stays 24 px) |
  | Show balls | Yes | Yes / No |
  | Lower half | Outside view | Outside view / Mirrored section |
  | Dimension lines | Show | Show / Hide |
  | 3D cutaway | Quarter | Quarter / Half / None |
  | Close cutaway in end views | Yes | Yes / No |
  | Bearing rings | Steel | Steel / Steel with status tint / Status color |
  | Metalness / roughness | 0.6 / 0.4 | 0–1, step 0.05 |
  | Axis widget | Gray + labels | Gray + labels / CAD red, green, blue (the only place RGB axis colors may appear; they're defined in display.ts, with a test) |
  | Camera move | 400 ms | 0–800, step 50 |

- **What can't change:** the palette meaning. Teal always means fits, amber always means conflict, and blue always means act. Text sizes and spacing are fixed too. These settings adjust readability, not meaning.
- **Controls:** each row is a label, a control (slider with a Mono value readout, or a select), and nothing else. Footer: **Reset to defaults** (ghost) and a small "Saved on this computer" note. Settings live in localStorage `bfe:display:v1`, kept apart from the workspace state, so the Reset button in the top bar doesn't clear them.
- **Tests:** every default equals this table; every value is clamped to its range; a corrupt saved value falls back to the default.

## 15. Change log
- v1.10 (Dec 5): slower, softer 3D overlap pulse (team request: it flashed too aggressively): `--dur-pulse` 1200 → 3000 ms, glow 0.05–0.25 (was 0.1–0.5), and the glow eases in and out instead of snapping when the mouse enters, leaves or crosses a shared face (§6, §12). Code reads duration tokens with `tokenMs()`, never `parseFloat`: the production CSS writes "3000ms" as "3s".
- v1.9 (Dec 4): D18 materials: separate shaft and housing lists, 3 new materials (4140 alloy steel, gray cast iron, PETG), 12 swatches (§2.8, §8.3); material-aware mounting notes on cards and Compare (§8.6); a multi-line reason or note keeps its icon on the first line.
- v1.8 (Dec 4): D17 Housing bore Ø number field in the toolbar (§4, §8.2); dimension label "Housing bore Ø 28 mm" (§9); narrower number inputs so the toolbar stays one row at 1280.
- v1.7 (Dec 4): import error states and the unreadable-value warning (§8.13, §10).
- v1.6 (Dec 4): D15 CAD import/export (§8.13, Export icon, 18 icons); D16 sample bearing in Drawing settings (§16); app mark and favicon (§7.1); screen-reader rules (§13); containment rule and check (§4); fix panel margin 16 on all sides; Load help copy; Styles link only with ?debug; "Copy NSK ID"; all 7 preset views shown, no overflow menu (§12).
- v1.5 (Dec 4): D13 click a card to choose it (drag kept, no grip); D14 load panel (§8.8b) and the card load line with numbers; no middle dots anywhere (§11); tooltips in a top layer (§8.11); Drawing settings show one view at a time (§16); 3D wheel zoom (§12); "New" clears when a bearing is chosen (§8.6).
- v1.4 (Dec 4): D12 3D overlap: steel rings by default, solid amber overlap without flicker, hover pulse (`--dur-pulse` 1200 ms, §6); "Conflict volume opacity" setting removed (§2.9, §12, §16).
- v1.3 (Dec 4): D11 hover preview (dashed ghost, §8.6, §9); Settings button pressed state "Editing drawing" and explicit tooltips (§7, §16).
- v1.2 (Dec 4): copy reduction (team request): card notes (mounting, shoulder, where to buy) behind an Information tooltip; "Load rating" label into a tooltip; Add to compare is an icon-only Compare button on cards; weights rows show no delta when unchanged.
- v1.1 (Dec 4): D8 (3D cutaway closes in Right/Left views); D9 (Drawing settings panel, §16; Settings icon, 17 icons).
- v1 (Dec 4): lucide → Carbon (team decision); added the material swatch category, motion, 2D drawing rules, content rules, state list, and 7 extra icons.

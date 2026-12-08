# Bearing Fit Explorer

A design project for CIS 4120/5120: UI/UX Design & HCI Methods.

**Live app:** https://r0hankrishnan.github.io/parts-explorer/

## The problem
To find a ball bearing, a designer usually starts with a catalog. The catalog lists hundreds of parts in large tables. A designer must know the standard sizes and the terms before the tables are useful. Our user interviews showed that beginners do not know these terms. Experienced engineers also lose time when they move numbers between a catalog and their CAD model.

## Our design
Bearing Fit Explorer starts from the space around the shaft, not from the catalog. The user sets the size of the space. The app shows the bearings that fit in that space.

The design has these main ideas:
- **Direct manipulation.** The user drags the housing wall in a side-view drawing. The list of bearings changes immediately.
- **Near misses, with a reason.** A bearing that does not fit shows one short reason, for example "Outer diameter 4 mm too big".
- **The cost of a fix.** The app shows the housing change that makes a bearing fit. It also shows the change in weight and the number of bearings that fit after the change.
- **Preview before you choose.** Hover over a bearing to see it in the drawing. Click the bearing to choose it.
- **Plain terms.** Each technical term has a short tooltip.
- **A path to CAD.** The user can export the dimensions as SolidWorks equations, a CSV file or a DXF section. The user can also import dimensions from a file.

The app is for size screening only. Use the NSK catalog to confirm load, speed and fits.

## Research
- **User interviews:** three users. One was a beginner, one was a member of a student racing team and one was an engineer in industry.
- **Scenario:** a student designs a robot arm joint on a 12 mm shaft and needs a bearing that fits.
- **Background research:** NSK catalog data, ISO standard bearing sizes and fit rules.

The decision log ([docs/decision-log.md](docs/decision-log.md)) records each design decision, the options we examined and the research that supports the decision.

## How to use the app
1. Set the **Shaft** size. The app opens with an example: a 12 mm shaft, a 28 mm housing bore and a 10 mm width.
2. Change the housing bore. Drag the blue handle on the housing wall, or type a value in **Housing bore Ø**. You can also use the Tab key to select the handle and then use the arrow keys.
3. To change the width, drag the second handle.
4. Read the **Bearings** list. The list shows the bearings that fit and the near misses.
5. Hover over a bearing card to preview the bearing. Click the card to choose the bearing.
6. If the bearing does not fit, click **Apply fix** to change the housing size.
7. Click **3D** to see a cutaway view with preset camera views.
8. Click **Compare** to see up to three bearings side by side.
9. Click **Import** or **Export** to move dimensions to or from CAD.

## Run the app on your computer
Node.js 20 or later is necessary.

```bash
npm ci                              # Install the dependencies
npm run dev                         # Start the app at http://localhost:5173
npm run check                       # Run type checks, lint and unit tests
npm run check:ui                    # Run the layout, tooltip and screen-reader tests
npm run e2e                         # Run all browser tests
npm run build && npm run preview    # Build for production and preview at http://localhost:4173
```

Before you run the browser tests for the first time, run `npx playwright install chromium`.

Add `?debug` to the URL to show the drag and frame-rate values.

## Deployment
The app is a front-end application with no server. GitHub Pages hosts it. The workflow in `.github/workflows/pages.yml` builds and deploys the app when a change is pushed to `main`.

## Technology
React 18, TypeScript, Vite, three.js, Vitest and Playwright. The bearing data is in `src/data/catalog.json`.

## Documents
| Document | Contents |
|---|---|
| [docs/requirements.md](docs/requirements.md) | Requirements R1 to R8 and the hand calculations |
| [docs/requirements-trace.md](docs/requirements-trace.md) | The test that proves each requirement |
| [docs/style-guide.md](docs/style-guide.md) | Colors, type, icons, components and text rules |
| [docs/screen-list.md](docs/screen-list.md) | Each screen and each state |
| [docs/glossary.md](docs/glossary.md) | Bearing terms |
| [docs/decision-log.md](docs/decision-log.md) | Design decisions D1 to D18 |
| [docs/click-checks.md](docs/click-checks.md) | The manual demo checklist |
| [ATTRIBUTION.md](ATTRIBUTION.md) | Credits for AI use, data, fonts and libraries |

# PharmIQ Store Floor Heatmap

A free tool for seeing sales patterns on your own pharmacy floor plan, for example when you are weighing up a layout change. You upload a plan and a sales workbook, outline each profit centre, and the plan is coloured by sales.

It runs entirely in the browser. Floor plans, workbooks and outlines are not uploaded anywhere and are not saved: reloading the page clears your work, and there is no export.

## Using it

1. **Upload a floor plan** (PNG or JPEG).
2. **Upload sales data** (XLSX or XLS). This is optional, but without it there are no sales figures or heatmap.
3. **Add a profit centre.** Pick a department from the workbook or type a name.
4. **Outline it.** Click or tap the plan to add points, or type them under **Boundary coordinates**.
5. With at least three points, choose **Finish area**.

### Sales workbook

Only the first worksheet is read:

| Row or column | Contents |
|---|---|
| Row 1 | Headers (skipped) |
| Column A | Department name |
| Column C | Sales, as a number |

- Currency symbols and thousands separators are ignored. An empty or non-numeric value counts as zero, and rows without a name are skipped.
- A workbook profit centre is matched to its sales by exact name. A name you type that isn't in the workbook shows $0.
- If a file can't be read, the sales data you already had is kept.

### Floor plan

Uploading a new plan clears the outlines, sales data, pan and zoom, so upload the workbook again afterwards. A file that isn't a readable PNG or JPEG leaves your current work unchanged.

### Reading the heatmap

Colours run from pale (low) through teal and amber to brown (highest). The legend shows where each colour falls between $0 and your highest figure.

- The scale is not linear. Smaller sales figures are boosted so they stay visible: a department with half the top sales shows as amber.
- A profit centre with $0 still has a faint tint.
- Colour fades towards the edges of each area, and overlapping areas build on each other.
- **Edge blur** (5 to 100, default 10) softens the edges. High values spread colour beyond the outline and pull it away from the legend.
- **Heatmap opacity** (10% to 100%, default 85%) controls how much of the plan shows through.

### Editing points

Open **Boundary coordinates** to correct the active profit centre:

- Values are whole pixels of the original image, from 0 to its width (X) or height (Y). Invalid values are flagged and not applied.
- **Insert after** adds a point after the selected one. It stays a draft until you choose **Insert point**.
- **Move up**, **Move down** and **Delete** act on the selected point.
- **Undo** keeps the last 20 changes for each profit centre. It is unavailable while a draft or question is open.
- If you finish an area with a draft open, you can return to it, keep it for later or discard it.

An outline that crosses itself shows a warning, but you can still finish it.

### Moving around the plan

- Zoom with the mouse wheel or the **+** and **−** buttons (10% to 500%). **Reset view** returns to 100%.
- Drag to pan. While mapping, pause first: dragging does not pan in mapping mode.
- Click or tap a point to select it.

Every point can be added and edited with the keyboard through **Boundary coordinates**. Panning needs a mouse or touch.

## Development

Requires Node.js 22.22.2+, 24.15+ or 26+ (the versions the test tools declare).

```bash
npm ci
npm run dev
```

Vite prints the local URL, normally `http://localhost:5173`.

```bash
npm run lint        # ESLint (there is no type check)
npm run test:unit   # Vitest unit and component tests
npm run build       # production build into dist/
npm run test:e2e    # Playwright: desktop, mobile touch and 320px, in Chromium
npm run verify      # all four, in that order
```

Before the first browser test run, install the browser with `npx playwright install chromium`.

**Note:** `npm run test:e2e` rewrites the screenshots in `docs/audits/KB-001/evidence/`. Discard those changes unless you mean to update them.

Safari, Firefox and physical touch devices are not covered by the automated tests.

Netlify builds and serves the app using `netlify.toml`.

## Project structure

| Path | Contents |
|---|---|
| `src/App.jsx` | Page layout, file uploads and profit centre actions |
| `src/components/FloorPlanCanvas.jsx` | The plan: drawing, pointer input, pan and zoom |
| `src/components/ProfitCenters.jsx` | Picker, mapping prompt and list |
| `src/components/CoordinateEditor.jsx` | Boundary coordinates |
| `src/components/VisualizationControls.jsx` | Heatmap controls and legend |
| `src/mapping/` | Logic without React: editor state, geometry, pointer gestures, file reading and canvas drawing |
| `src/theme.js`, `src/index.css` | Brand values for the canvas, and page styles |
| `brand-identity/` | PharmIQ design kit (tokens and logo). Change it in the brand repo, not here |
| `PRODUCT.md`, `DESIGN.md` | Product and design notes |
| `docs/audits/` | Audit reports and screenshots |

`src/heatmap.js` and `src/heatmap.jsx` are old prototypes that the app does not load.

## Known limitations

- The `xlsx` library has published security advisories (prototype pollution and ReDoS). Only open workbooks you trust.
- Very large floor plans can be slow, because the heatmap is recalculated pixel by pixel.
- On narrow screens the floor plan sits below all the controls.

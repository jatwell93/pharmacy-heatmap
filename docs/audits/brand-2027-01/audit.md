## Audit health score (after fixes)

| # | Dimension | Score | Key finding |
|---|-----------|-------|-------------|
| 1 | Accessibility | 3 | Canvas cannot be panned from the keyboard |
| 2 | Performance | 3 | Heatmap recolours every pixel on each data or slider change |
| 3 | Theming | 4 | Kit tokens throughout; light only by design |
| 4 | Responsive | 3 | On phones the plan sits below all the controls |
| 5 | Implementation integrity | 3 | Zoom controls use text glyphs, not Lucide icons |
| **Total** | | **16/20** | Good |

Detector: no findings. Measured at 1280, 390 and 320px: no low-contrast text, no targets under 44px, no horizontal overflow, no console errors on wheel zoom, no outside requests.

## Fixed

- P1: diffusion slider had no effect (blur set on the wrong canvas). Default lowered from 50 to 10 so colours stay close to the legend.
- P1: at desktop width the zoom bar pushed the plan under the control panel.
- P1: plan labels and markers shrank to about 6px on phones and large plans.
- P2: wheel zoom also scrolled the page.
- P2: screen-reader-only elements stretched the desktop page with blank space.
- P2: the plan did not refit when the window changed size.
- P2: heatmap rebuilt on every pan and zoom.
- P3: heading levels in the coordinate editor; legend lacked an image role.

## Open

- P2: on phones the plan is below all controls.
- P2: no keyboard panning.
- P2: `xlsx` has published advisories (already noted in README).
- P3: 605 kB JavaScript bundle.
- P3: `+` and `−` are text, not icons.

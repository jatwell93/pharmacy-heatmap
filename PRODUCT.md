# Product

<!-- impeccable:product-schema 1 -->

<!-- Created once by brand-identity/setup.mjs and then yours to edit. Fill every
TODO, or run `/impeccable init` and answer its questions. -->

## Platform

web

## Stack

React 19 and Vite 6, in JavaScript. Styling is plain CSS in `src/index.css` (Tailwind 4 is imported, but no utility classes are used). No component library. D3 for the colour scale, `xlsx` for workbooks, native Canvas for the floor plan. Static build deployed with Netlify config.

## Users

PharmIQ serves Australian community pharmacy: independent owners, pharmacists, dispensary managers, multi-site operators and pharmacy staff. They work in high-interruption environments, across desktop, tablet, phone and handheld PDT devices.

Owners and managers reviewing store layout at a desk, on a desktop or laptop, with a floor-plan image and a sales export ready. The main moment is weighing up a floor plan change. Phone widths are supported; handheld scanning is not part of this app.

## Product Purpose

Show which areas of the store floor earn the most. The user uploads a floor plan and a sales workbook, outlines each profit centre on the plan, and reads sales intensity as a heatmap. Success: they can see their sales patterns across the floor and decide what to move before changing the floor plan.

## Positioning

PharmIQ turns pharmacy data into timely action that protects margin and compliance. It is plain-spoken infrastructure, not a generic analytics platform.

It puts sales on the store's own floor plan, in the browser, without uploading pharmacy data or integrating with a point-of-sale system.

## Operating Context

- Flow: upload a PNG or JPEG floor plan, optionally an XLSX or XLS workbook (department in column A, sales in column C), add profit centres, draw or type boundaries, adjust the heatmap.
- Integrations: none. Files are exported by the user from their own systems.
- Connectivity: no backend. Fonts are self-hosted, so the app makes no outside requests.
- Roles and accounts: none.

## Capabilities and Constraints

- Tier: a free tool. There are no tiers or gating.
- Data: plans, workbooks, coordinates and history stay in browser memory. Nothing is uploaded or saved, so a reload clears the work. No export.
- Limits: one floor plan at a time, first worksheet only, undo capped at 20 changes per profit centre, zoom 10% to 500%.
- Offline: no offline support.

## Brand Commitments

- Name: PharmIQ. Introduce a module as part of PharmIQ. Tiers are **Free** and **Pro**.
- Tagline: "Infrastructure for Choice. Clarity for Growth."
- Personality: authoritative, calm, precise, commercially grounded.
- Voice: confident and plain-spoken. Short, specific, action-oriented UI copy. Australian English.
- Visual system: `DESIGN.md` and `brand-identity/`.
- Anti-references: generic SaaS, sterile corporate healthcare software, consumer gamification, vanity-metric dashboards.

## Evidence on Hand

None in this repo. `tests/fixtures/` holds synthetic test data only, and the personas in the brand guide are not evidence. Do not invent numbers or quotes.

## Product Principles

1. Clarity before chrome: the next action is easier to find than the decoration.
2. Respect pharmacy pressure: screens survive interruptions, handheld use and patchy connectivity.
3. Urgency is functional: amber and warning language appear only when the user must act.
4. Data is accountable: counts, dates and money are specific, traceable and easy to compare.
5. Clinical dignity: restrained patterns and familiar controls over novelty.

## Accessibility & Inclusion

WCAG AA or better. Large touch targets, keyboard navigation, visible focus, screen-reader-friendly status text, reduced-motion support, and no state conveyed by colour alone.

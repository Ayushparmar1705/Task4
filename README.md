# Quayshare Credit Union

A React, Vite, and Tailwind CSS implementation of the **Quayshare Credit Union** website following the semantic theme architecture, inline editable marker structure, and asset guidelines.

## Setup & Build Commands

```bash
npm install
npm run dev      # Start local Vite dev server
npm run lint     # Run ESLint across the repository
npm run build    # Build production bundle into dist/
npm run preview  # Preview the production build locally
node tests/audit-source.mjs  # Run source audit on markers, assets, and theme rules
```

## Routes & Anchors

- `/` (`HomePage.jsx`):
  - `#year` — Scroll-driven 6-chapter Brinmouth harbour cinema stage & member app preview
  - `#shareout` — Interactive £1.91m surplus donut chart & legend
  - `#accounts` — Statement table, loan decision timeline, and live queue wait board
  - `#calculator` — Interactive loan payment & cumulative interest comparator
  - `#rates` — Filterable and multi-column sortable 11-product rate sheet
  - `#members` — Annual credits roll and member testimonials
  - `#join` — Membership criteria and modal dialog (`#dlg`)

## Theme Variables & Assets

- **Semantic theme stylesheet**: [src/styles/index.css](src/styles/index.css) defines all color, font, spacing, and motion tokens under `:root` and maps Tailwind utilities via `@theme inline` so components, SVGs, and canvases share one palette.
- **Component utilities**: [src/styles/components.css](src/styles/components.css) provides grain/vignette overlays, selection-safe background layering, scroll reveal, and dialog backdrop rules.
- **Logo (SVG)**: [public/images/quayshare-logo.svg](public/images/quayshare-logo.svg) rendered via `<img>` in `Header` (`shared-header-logo`) and `Footer` (`shared-footer-logo`) alongside separate editable brand text targets (`shared-header-brand-name`, `shared-footer-brand-name`).
- **Background images (WebP)**: [public/images/hero-harbour.webp](public/images/hero-harbour.webp) (`home-hero-background-image`) and [public/images/join-harbour.webp](public/images/join-harbour.webp) (`home-join-background-image`) rendered via selection-safe `<img>` layers.

## Content Coverage Summary

All authored text, navigation labels, statistics, table cells, validation errors, confirmation copy, chapter overlays, mobile app screens, and images use explicit literal `data-page-id`, `data-section-id`, and `data-editable` markers across:

- Shared layout (`shared-header`, `shared-footer`, `shared-membership-dialog`, `shared-wait-toast`)
- Home page sections (`home-hero`, `home-year-stage`, `home-shareout`, `home-accounts`, `home-calculator`, `home-rates`, `home-credits`, `home-join`)
- Desktop, tablet, and mobile navigation variants use distinct `data-editable` identifiers to prevent duplicate IDs.

## Validation Results

- `node tests/audit-source.mjs`: Verified source files for literal `data-editable` keys, zero duplicate identities, zero hardcoded hex colors in components/pages/layouts, and `.svg`/`.webp` image usage.
- `npm run lint` & `npm run build`: Verified zero ESLint errors and clean Vite production build.
- Browser audit on `http://localhost:4173/`: Verified desktop (`1440×900`), tablet (`820×1024`), and mobile (`390×844`) layouts with zero overflow, zero console errors, interactive controls (chapter navigation, share-out ring, wait board, loan calculator, multi-sort rate table, modal validation), live DOM replacement persistence, and `:root` palette override propagation.

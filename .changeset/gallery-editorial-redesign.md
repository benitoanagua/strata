---
"@strata-design-system/components": minor
---

`strata-gallery`: editorial redesign and Design System integration.

Gallery has been rebuilt as a solid, reusable editorial component. Images
keep their intrinsic proportions (object-fit: cover, never stretched) across
all layouts: masonry, mosaic, uniform and grid. Each layout now has a
distinct visual identity — uniform cells use overlaid captions, masonry uses
computed row spans from measured aspect ratios, mosaic supports `data-size`
variants, and grid is a simple uniform grid.

Styles were extracted from inline Lit CSS into `Gallery.css` and now use
STRATA semantic tokens exclusively (spacing, radius, typography, surface,
border, focus ring, motion). No raw colors, no direct Radix scales, no
arbitrary hex values. The component adapts automatically to light and dark
themes.

Images get `loading="lazy"` and `decoding="async"`; captions use `--strata-type-reading-small` with consistent spacing; the lightbox `<dialog>` uses `--strata-color-surface-page` / `--strata-color-overlay` tokens and supports keyboard navigation (arrows, Escape), touch swiping, dot/thumbnail navigation and autoplay.

New curated catalog stories: Default · Masonry, Editorial Grid, Masonry,
Mosaic, Compact, Interactive, Light Theme and Dark Theme. New unit tests
(12) and Playwright visual tests (16, light + dark) validate rendering,
captions, aspect ratios, layouts, lightbox, lazy loading and theme contrast.

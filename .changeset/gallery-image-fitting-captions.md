---
"@strata-design-system/components": patch
---

`strata-gallery`: image fitting normalization and caption legibility.

All gallery images now use `object-fit: cover`, `object-position: center
center`, `width: 100%` and `height: 100%` consistently across every layout
(masonry, mosaic, uniform, grid), so photographs fill their cell without
deformation and stay centered. An optional `data-object-position` attribute
allows per-image focal overrides while `center center` remains the default.

Captions are now adaptively truncated to two lines with a smooth max-height
transition. On hover or focus of a figure, the full caption expands without
changing the font size, so long titles remain readable on compact cells. The
full caption is also exposed as a `title` attribute on the figure (or bare
image) for screen readers and native tooltips, ensuring touch devices and
keyboard navigation can access the complete text without relying solely on
hover.

All styles use STRATA semantic tokens exclusively; no raw colors or Radix
scales. Added 8 new unit tests and verified with 16 Playwright visual tests
(light + dark).

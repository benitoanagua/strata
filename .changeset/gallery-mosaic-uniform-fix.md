---
"@strata-design-system/components": patch
---

`strata-gallery`: fix Mosaic compression and Uniform caption clipping.

Fixes two visual defects in Gallery layouts:

**Mosaic**: `grid-auto-rows: 1px` caused secondary elements to collapse into
near-zero height tracks, rendering as thin horizontal lines. Tracks now start
at `60px` and every figure has `min-height: 120px` so no element compresses
into an illegible strip. Row spans were simplified (`small`=2, `medium`=3,
`large`=4) to track the new row height without over-reserving space.

**Uniform**: The figure used `aspect-ratio` with absolutely positioned image
and caption inside `overflow: hidden`, which clipped captions at the cell
boundary and truncated long titles. The figure no longer constrains its
height; the image uses `height: auto` with `aspect-ratio` on the image
element itself, and the caption flows below with `max-height: none` and
`overflow: visible` so multi-line titles never clip or invade adjacent rows.

All images retain `object-fit: cover`, `object-position: center center`,
`width: 100%` across every layout. Added unit tests and Playwright visual
tests (light + dark) verifying mosaic element heights and uniform caption
visibility.

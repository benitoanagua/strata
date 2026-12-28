---
"@strata-design-system/components": patch
---

`strata-gallery`: balanced Mosaic layout and unified monospaced captions.

**Mosaic layout**: secondary images were compressed into excessively narrow
columns and heavily cropped because the grid used fixed equal columns
(`repeat(var(--_cols), minmax(0, 1fr))`) plus short `grid-auto-rows: 60px`
tracks with `height: 100%` images. Columns now adapt to the container width
via `repeat(auto-fit, minmax(240px, 1fr))` so they never shrink below 240px,
the featured image (`data-size="large"`) spans two columns for visual weight,
and every row span is measured from each photo's aspect ratio (+ caption) so
photographs are never compressed or deformed. A container query steps the
featured image back to one column on narrow containers for a coherent
reorganization.

**Captions**: captions were truncated (`max-height: 4.2em`) and only
revealed on hover, using a large serif that competed with the photographs.
Captions are now permanently visible below every image, set in a small
monospaced editorial type (11px / regular / 1.6 line-height) in
`--strata-color-text-secondary`, with a small uniform separation from the
image and automatic height for multi-line text (no clipping, no invasion of
neighboring cells). The same treatment is centralized and inherited across
Default, Mosaic, Uniform, Masonry and Responsive, so no layout maintains an
independent caption style. The native `title` attribute/tooltip is kept as a
complement, never a replacement.

All images retain `object-fit: cover`, `object-position: center center`,
`width: 100%` and `height: 100%`; focal overrides via `data-object-position`
are preserved. Styles use STRATA semantic tokens only (spacing, typography,
color, radius) and adapt automatically to light and dark themes.

Verified with Playwright visual tests across image counts (1, 3, 6, 9), both
themes, and narrow-container reorganization (mosaic column widths, caption
font/size/visibility, no clipping).

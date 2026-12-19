---
"@strata-design-system/components": patch
---

Make empty `strata-description-list` values accessible.

- An empty `<dd>` now renders the em dash together with a visually
  hidden "Sin valor" label (localizable through the new
  `--strata-description-list-empty-text` custom property), so screen
  readers announce an explicit empty value instead of a bare dash.
- `dd:empty` is `position: relative` so the generated content anchors
  reliably across engines.

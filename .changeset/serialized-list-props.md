---
"@strata-design-system/components": patch
---

Array props (`events`, `items`, `nodes`, `relationships`, `facets`, `options`)
now accept JSON-serialized strings in addition to arrays, matching the
Select/DataTable contract. Serialized catalog `list` controls no longer
crash `render`.

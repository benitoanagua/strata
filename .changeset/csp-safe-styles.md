---
"@strata-design-system/components": patch
---

CSP hardening: the last `styleMap` usages (Progress bar width, ReadingProgress scale, Skeleton dimensions) now write through CSSOM/custom properties, so no STRATA component sets the `style` attribute from its template. Strict `style-src` without `style-src-attr 'unsafe-inline'` works for every component; covered by `packages/testing/visual/csp.spec.ts`.

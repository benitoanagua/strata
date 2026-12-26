---
"@strata-design-system/tokens": patch
"@strata-design-system/components": patch
---

Semantic color hardening: new `overlay`/`overlay-foreground` roles replace the last monochrome alias consumers (scrims, inverse ink, skeleton/progress tracks); the `gray*` monochrome ramp is retired while `black`/`white` remain as deprecated compatibility aliases. New `zIndex` token scale publishes `--strata-z-*` layer variables; floating components (sticky, progress, modal, drawer, message bar, popovers, alerts, drag overlays) now consume them instead of literal z-index values. Token validation now enforces required semantic roles, overlay contrast and z-layer ordering.

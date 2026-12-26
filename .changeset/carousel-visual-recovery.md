---
"@strata-design-system/components": patch
---

`strata-carousel` visual recovery and layout correction: layout is now driven by a three-layer structure (viewport → track → items) using CSS Grid/Flexbox with intrinsic sizing instead of JS-computed `flex-basis` strings. Cards maintain readable minimum widths and are never compressed below legible dimensions. Responsive composition is controlled exclusively by `@container strata-carousel` container queries (compact/standard/expanded) responding to actual container width, never the viewport. Scroll snapping lands each card flush at the viewport start. Navigation and layout responsibilities remain independent. New catalog stories demonstrate compact, standard, expanded, wide editorial, mixed content, image cards, text cards, dots navigation, disabled, single item, no navigation, and nested container configurations.

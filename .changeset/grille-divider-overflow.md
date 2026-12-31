---
"@strata-design-system/components": patch
---

`strata-grille`: fixed divider overflow in the `gap="medium"` variant. Dividers
were computed with the union of two adjacent cells' extents, so a vertical rule
could span a taller cell and cross into a shorter cell's row gutter (and the
mirror for horizontal rules). Each separator now spans only the overlap of its
two adjacent cells, so gutters stay completely clean, line ends coincide with
cell boundaries, intersections never accumulate thickness, and every divider
stays crisp at exactly 1px. Gap continues to control only cell spacing and
divider color only the tone; no public API changed.

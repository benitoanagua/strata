---
"@strata-design-system/components": patch
---

`strata-grille`: fixed inconsistent divider weight caused by subpixel
rendering. Separator positions and sizes were computed as fractional pixel
values (`(right + left) / 2`, `(bottom + top) / 2`), so a 1px rule anti-aliased
across two pixel columns and some lines rendered visibly thicker than others.
Every separator is now snapped to whole pixels in the single centralized
rendering point, keeping all dividers crisp at exactly 1px with no thickness
accumulation at row/column intersections. Gap continues to control only cell
spacing and divider color only the tone.

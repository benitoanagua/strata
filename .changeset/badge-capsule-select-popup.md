---
"@strata-design-system/components": patch
---

Badge is now a true horizontal capsule (`border-radius: 9999px` — straight sides, semicircular ends) in every variant; the `variant="filter"` visual system is removed and FilterBar chips use the standard interactive Badge. Interactive pressed becomes a selected state (tint + accent border/label) rather than a filled primary button, and `tone` takes precedence over `hue` so status and taxonomy never mix on one badge. The Select popup sizes to its longest option instead of locking to the trigger width, so long labels are never clipped.

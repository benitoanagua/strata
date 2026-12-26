---
"@strata-design-system/components": patch
---

fix(copy-field): align value field height with copy button. The value field was ~4px shorter than the copy button due to mismatched padding/line-height/border calculations, causing visual misalignment.

Introduces shared control height tokens (`--strata-control-height-small: 32px`, `--strata-control-height-medium: 40px`, `--strata-control-height-large: 48px`) mapped from the existing `size` property in `StrataBase`, following the same pattern as `--strata-component-radius` and `--strata-component-border`. Both `.value` and `button` now use `height: var(--strata-control-height-medium)` (40px) with `box-sizing: border-box`, guaranteeing identical effective height.

Fixes `StrataCopyField` styles composition: local CSS was being dropped when included alongside `strataComponentStyles` in `static styles`; styles are now composed into a single `css` block.

Adds regression tests verifying matching height between value field and copy button at default, small, and large sizes, plus when disabled.

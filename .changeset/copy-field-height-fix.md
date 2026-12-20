---
"@strata-design-system/components": patch
---

fix(copy-field): match value field and copy button heights. The value field was using the hardcoded `--strata-control-height-medium` token while the strata-button was always configured at `size="medium"`, and the grid used `align-items: center` which didn't stretch items to equal heights. Now both the value field and strata-button use the dynamic `--strata-control-height` token mapped from CopyField's `size` property, the grid uses `align-items: stretch` to fill cell heights, and strata-button receives the mapped size (small/medium/large) so both controls render at identical heights in all size variants and in disabled state. Additionally, `strata-button { height: 100%; width: 100%; display: block; }` forces the button host element (which renders into light DOM with no explicit height) to fill the grid cell exactly, guaranteeing the rendered heights match down to the pixel.

---
"@strata-design-system/components": patch
---

Fix `strata-correction` collapsing to ~34px inside shrink-to-fit flex contexts (catalog Quick View stages, floats, auto grid tracks): the inner wrapper's `container-type: inline-size` gives it zero intrinsic width, so the host now declares `width: 100%` + `box-sizing: border-box` and always claims the inline size its container offers. The before/after comparison breakpoint drops from 42rem to 36rem so it still splits into two columns inside a real article measure; grid children get `min-width: 0` so long slotted values wrap instead of overflowing.

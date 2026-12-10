---
"@strata-design-system/components": patch
---

`strata-button` now uses a single border radius (`--strata-radius-medium`) for
every size, variant, semantic color and state. Size classes no longer override
`border-radius`; they still control dimensions, padding, border width and
typography. Ripple clipping (`border-radius: inherit`) and the circular loading
spinner are unchanged.

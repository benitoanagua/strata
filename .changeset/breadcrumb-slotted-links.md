---
"@strata-design-system/components": patch
---

STR-REQ-20: links inside a slotted `strata-breadcrumb` list now inherit the semantic link color and both themes. `::slotted()` cannot select descendants of the assigned element, so the rules live in `main.css` scoped to `strata-breadcrumb` light DOM — no global CSS, no JS.

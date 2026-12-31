---
"@strata-design-system/components": patch
---

`strata-references` numbering moves from `::marker` into a dedicated CSS grid column: ordinals render fully inside the entry, right-aligned in a fixed track that fits multi-digit numbers, with a uniform gap to the bibliographic content. Outside markers previously overflowed the list's left padding and were clipped by card stages and narrow containers.

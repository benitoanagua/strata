---
"@strata/catalog": patch
---

Refactor the wiki article scenario to compose STRATA primitives: header
metadata now uses `strata-description-list`, and the sources registry plus
every relation group render as `strata-list`/`strata-list-item` rows with
validation badges in the trailing region, replacing scenario-local row
markup.

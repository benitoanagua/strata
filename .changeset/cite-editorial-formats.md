---
"@strata-design-system/components": patch
"@strata-design-system/core": patch
---

`strata-cite` gains editorial citation formats and an optional source preview: `format` (`numeric` default, `superscript`, `author-date` resolved from the References entry), `refs` for grouped markers (`[1, 2, 3]` with one link per source), `locator` for page/section pinpoints, and `preview` for a rich source card on hover/focus via the shared floating layer. `strata-references` entries now accept `author`, `year`/`date`, `title`, `kind` and `description` metadata and expose `entryFor(id)`; back-links cover grouped citations.

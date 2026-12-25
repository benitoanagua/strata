---
"@strata-design-system/components": patch
---

`strata-carousel` iteration 2: fixed right-side whitespace by sizing the track
to `max-content` so it extends naturally with content instead of leaving an
empty region; added a seamless native Infinite Loop (`loop`) driven by
first/last item clones that wrap without visible jumps; arrow navigation now
respects `navigation="none"`. Reorganized the catalog stories into distinct
layout, content, navigation, behavior and loop variants, and added loop unit
tests (wrap both directions, single item shows no navigation, dots per real
item).

`strata-slideshow`: changed `loop` default to `false` so a single active slide
does not auto-wrap; arrows now respect `navigation="none"`; added container
query typography rules (compact/standard/expanded) that respond to the
slideshow's own container width; added unit tests.

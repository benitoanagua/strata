---
"@strata-design-system/components": patch
"@strata-design-system/core": patch
---

`strata-annotation` gains a typed `status` lifecycle (`pending`, `in-review`, `resolved`, `rejected`, `dismissed`; default `pending`, empty string hides the badge) rendered as a `strata-badge` with the matching semantic tone — warning / info / success / error / neutral — and a localized label (new `annotation.status.*` i18n keys in en/es). The state is reported by the host; the component still never creates, resolves or mutates annotations. Added `.strata-stack` to the shared `StrataFoundation.css`: a grid `gap: var(--strata-space-4)` utility for host-composed light-DOM stacks so a section title sits clearly above its content group (e.g. the PageLayout provenance rail).

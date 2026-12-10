# Specification changes — improvements

This register records normative changes made for the `improvements` branch. Repository implementation and test evidence is linked by path. A remote GitHub edit cannot run pnpm, Playwright or dotnet; those execution results are explicitly marked unverified until run in a checkout.

| ID | Document / section | Previous | New | Rationale and conventional criterion | ADR | Commit | Tests updated |
|---|---|---|---|---|---|---|---|
| SC-001 | `docs/ARCHITECTURE.md` / component profiles | Single public component entry and canonical inventory | Explicit `wiki` and `media` profiles; root entry remains compatible; wiki is the recommended consumer profile | Separate consumer surfaces before deleting/renaming public API; conventional package subpath exports and additive migration | ADR-0002 | To be recorded in commit | Profile registry/export tests required; not executed |
| SC-002 | `docs/COMPONENT-CATALOG.md` / profile policy | Broad catalog without a consumer profile | Profiles are required metadata for every component; media-only modules are marked as deprecated for wiki adoption only when package metadata explicitly supports it | Discoverability and compatibility; avoid implying deprecation of the public element itself without API metadata | ADR-0002 | To be recorded in commit | Catalog synchronization test required; not executed |
| SC-003 | `docs/STRATA-MAMAYAWIKI-ARCHITECTURE.md` / integration recommendation | Generic bundle `strata.js` and Releases A–C | Wiki profile/subpath recommendation and Release D scope recorded as a planned validation tranche, not as implemented functionality | Keep architecture traceable to host integration and distinguish designed scope from verified delivery | ADR-0002 | To be recorded in commit | Integration smoke tests required; not executed |

## Explicitly not changed

- WCAG 2.1 AA, strict CSP, text-only handling of untrusted content, and the no-browser-runtime-dependency invariant are unchanged.
- Existing public root exports are not removed.
- No npm/NuGet publication was performed.
- No test threshold or CI gate was weakened.

# Specification changes — improvements

This register records the normative documentation changes committed to the `improvements` branch. Runtime/API requirements listed as unimplemented in Release D are deliberately not registered as completed specification changes.

| ID | Document / section | Previous | New | Rationale and conventional criterion | ADR | Commit | Tests updated |
|---|---|---|---|---|---|---|---|
| SC-001 | `docs/ARCHITECTURE.md` / Consumer profiles | One broad consumer entry point documented; no wiki/media profile recommendation | Wiki-first and optional media consumer profiles documented; root entry remains the compatibility path; no subpath export is claimed | Separate a focused consumer surface before deleting or renaming public APIs; additive package-boundary design | [ADR-0002](adr/0002-wiki-media-profiles.md) | [b45e1e1](https://github.com/benitoanagua/strata/commit/b45e1e16c02af951701db34f38d6e6477d281ef7) | No executable test changes; profile metadata/export tests remain required and unexecuted |
| SC-002 | `docs/COMPONENT-CATALOG.md` / Consumer profile policy | Broad component families without consumer profile guidance | Catalog documentation defines intended wiki/media classification and requires explicit metadata before profile exports are considered complete | Catalog discoverability and conventional additive packaging; do not imply component API deprecation | [ADR-0002](adr/0002-wiki-media-profiles.md) | [4567eeb](https://github.com/benitoanagua/strata/commit/4567eeb053d7bd74ec7fed3c3c2cb38b87add385) | Canonical inventory and registry currently have no profile field; synchronization tests not added/run |
| SC-003 | `docs/STRATA-MAMAYAWIKI-ARCHITECTURE.md` / Release D | Releases A–C described; future profile and wiki-bundle work not consistently separated from delivery status | Release D gap matrix explicitly marks profile metadata, subpaths, wiki bundle, new components, TagHelpers and font self-hosting as not implemented | Keep source-of-truth documentation evidence-based; separate proposed direction from shipped behavior | [ADR-0002](adr/0002-wiki-media-profiles.md), [ADR-0003](adr/0003-preserve-existing-font-provider-until-build-pipeline.md), [ADR-0004](adr/0004-remote-github-editing-limitations.md) | [b9575c4](https://github.com/benitoanagua/strata/commit/b9575c4d14ae16fdd649a01e073ab52fb6d116b7) | No executable test changes; ASP.NET integration smoke remains unexecuted |
| SC-004 | `docs/README.md` / Documentation index | New architecture/adoption/ADR records not indexed | Added architecture, adoption and ADR links plus this register | Maintain a navigable source-of-truth index; standard documentation practice | ADR-0002–0004 | [ad13740](https://github.com/benitoanagua/strata/commit/ad13740e8fc07e13fba596db6535c6e92ba7ef53) | Documentation-link validation not run |

## Decisions that do not change a normative contract

- [ADR-0003](adr/0003-preserve-existing-font-provider-until-build-pipeline.md) records why Google Fonts remains the implemented default until self-hosting can be built and tested. The design law and package behavior are unchanged.
- [ADR-0004](adr/0004-remote-github-editing-limitations.md) records execution-evidence limits; it does not weaken any test or quality gate.
- `docs/consumers/mamayawiki-adoption-next.md` is a consumer migration plan and records planned APIs as planned, not delivered.

## Explicitly not changed

- WCAG 2.1 AA, strict CSP, text-only handling of untrusted content and the no-browser-runtime-dependency invariant are unchanged.
- Existing public root exports are not removed.
- No npm/NuGet publication was performed.
- No test threshold was weakened, skipped or disabled.

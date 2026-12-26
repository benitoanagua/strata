# STRATA × MamayaWiki — architecture and expansion proposal

- Existing deliveries: Releases A, B and C are recorded in the history of this document; this branch introduces the wiki/media profile direction as Release D.
- Consumer of reference: MamayaWiki, ASP.NET Core MVC / Razor.
- Supported integration: `integrations/aspnet`.

## Objective and boundaries

STRATA supplies presentation, semantics and local interaction. MamayaWiki retains authorization, persistence, editorial rules, canonical ordering, classification, review decisions, approval and publication.

## Non-negotiable principles

1. ASP.NET Core / Razor remains the supported platform adapter.
2. SSR-first: server HTML is authoritative; essential content is not hidden when `strata.js` fails to load.
3. Untrusted user/AI values are rendered as text, never interpreted as HTML.
4. The server filters lists, relationships, counts and links by authorization before STRATA receives them.
5. Strict CSP: no inline scripts, eval or required `style-src-attr 'unsafe-inline'`.
6. STRATA tokens, native semantics, visible focus, status indicators not based on color alone and reduced motion.
7. STRATA is not the source of truth for AI approval, editorial state, content versioning or access policy.

## Existing architecture

```text
MamayaWiki (ASP.NET Core MVC / Razor)
  ├─ Controllers / application services
  │    ├─ authorization and data filtering
  │    ├─ versioning and editorial state
  │    └─ URLs, cursors and audit
  ├─ Razor views (SSR HTML + antiforgery)
  │    └─ strata-* custom elements + light-DOM fallbacks
  └─ Static Web Assets / NuGet
       └─ StrataDesignSystem.Web
            ├─ strata.css
            ├─ strata-fonts.css
            ├─ strata.js
            ├─ strata-wiki.js
            └─ manifest.json
```

The ASP.NET integration ships two JS bundles (`strata.js` for all components, `strata-wiki.js` for the wiki profile only), `manifest.json` profile metadata, and a `StrataFormTagHelper` for `asp-for`/ModelState binding (verified end-to-end in `integrations/aspnet/sample`). Self-hosted fonts remain a documented rejection (ADR-0003).

## Release D — profile and adoption alignment

| ID   | Scope                                                                   | Current branch evidence                                                                                                                | Status                |
| ---- | ----------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| D-01 | Record separate wiki and media consumer profiles                        | ADR 0002 and component catalog guidance                                                                                                | Documented            |
| D-02 | Mark every canonical catalog item with profile metadata                 | `STRATA_COMPONENT_PROFILES` in `ComponentCatalog.ts` assigns all 102 canonical components to `wiki` (89), `media` (1) or `extra` (12)                                           | Implemented           |
| D-03 | Add `./wiki` and `./media` package subpaths                             | `@strata-design-system/components/wiki` and `/media` exports added                                                                     | Implemented           |
| D-04 | Build and measure `strata-wiki.js` excluding media                      | `strata-wiki.js` emitted (~112 kB vs ~659 kB for `strata.js`); `manifest.json` `profiles.wiki` lists its elements                      | Implemented           |
| D-05 | Add dashboard stats, code block, correction and editor frame components | `strata-code-block`, `strata-correction`, `strata-stat`, `strata-stat-group`, `strata-editor-frame` exported and cataloged             | Implemented           |
| D-06 | Add prose contract for sanitized versioned Markdown                     | Existing prose package exists; host sanitization remains a MamayaWiki concern                                                          | Partially documented  |
| D-07 | Add TagHelpers for ASP.NET ModelState                                   | `StrataFormTagHelper` binds `asp-for` → name/label/required/value and ModelState → `error`/`error-message`; verified in the sample app | Implemented           |
| D-08 | Font self-hosting opt-in                                                | Evaluated and rejected — design law keeps Google Fonts; see ADR-0003 and `integrations/aspnet/README.md`                               | Rejected (documented) |
| D-09 | Align history and organization-switching composition contracts         | Timeline + host-selected version + Diff; Popover/Menu or Entry + server-owned POST; documented in the MamayaWiki adoption guide         | Documented            |
| D-10 | Keep AuthCard as a reusable access composite                            | Shared by login, no-access and expired-session views; focused accessibility and slot-contract tests                                    | Implemented           |

Release D is implemented for profiles, subpaths, the wiki bundle, new components and TagHelpers; the current catalog split is 89 Wiki, 1 Media and 12 Extras. History and organization switching remain host-owned compositions. Self-hosted fonts remain intentionally rejected.

## Current integration contract

The host renders SSR content, loads the static bundle and sets typed properties from authorized DTOs through a static app module. Complex data is assigned as JS properties rather than encoded into arbitrary attributes. Markdown must be parsed and sanitized by the host before it is emitted as article markup inside `.strata-prose`.

See [ASP.NET integration](../integrations/aspnet/README.md), [MamayaWiki adoption next](consumers/mamayawiki-adoption-next.md), [ADR 0002](adr/0002-wiki-media-profiles.md), [ADR 0003](adr/0003-preserve-existing-font-provider-until-build-pipeline.md) and [ADR 0004](adr/0004-remote-github-editing-limitations.md).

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
            └─ manifest.json
```

The current ASP.NET integration documents the Google Fonts asset and the existing single `strata.js` bundle. A dedicated wiki bundle, optional self-hosted fonts and TagHelpers must not be presented as shipped until their package/sample outputs and tests exist.

## Release D — profile and adoption alignment

| ID | Scope | Current branch evidence | Status |
|---|---|---|---|
| D-01 | Record separate wiki and media consumer profiles | ADR 0002 and component catalog guidance | Documented |
| D-02 | Mark every canonical catalog item with profile metadata | Canonical inventory currently contains string entries, no profile field | Not implemented |
| D-03 | Add `./wiki` and `./media` package subpaths | Current package.json exports only root and styles.css | Not implemented |
| D-04 | Build and measure `strata-wiki.js` excluding media | ASP.NET build emits one `strata.js` | Not implemented |
| D-05 | Add dashboard stats, code block, correction and editor frame components | No corresponding public exports confirmed in current inventory | Not implemented |
| D-06 | Add prose contract for sanitized versioned Markdown | Existing prose package exists; host sanitization remains a MamayaWiki concern | Partially documented |
| D-07 | Add TagHelpers for ASP.NET ModelState and DTO JSON | Existing static assets support form properties; TagHelpers not verified | Not implemented |
| D-08 | Font self-hosting opt-in | Existing provider is Google Fonts only | Not implemented |

Release D in this branch is an architectural direction and a verified gap matrix, not a claim that all of the above runtime features have shipped.

## Current integration contract

The host renders SSR content, loads the static bundle and sets typed properties from authorized DTOs through a static app module. Complex data is assigned as JS properties rather than encoded into arbitrary attributes. Markdown must be parsed and sanitized by the host before it is emitted as article markup inside `.strata-prose`.

See [ASP.NET integration](../integrations/aspnet/README.md), [MamayaWiki adoption next](consumers/mamayawiki-adoption-next.md), [ADR 0002](adr/0002-wiki-media-profiles.md), [ADR 0003](adr/0003-preserve-existing-font-provider-until-build-pipeline.md) and [ADR 0004](adr/0004-remote-github-editing-limitations.md).

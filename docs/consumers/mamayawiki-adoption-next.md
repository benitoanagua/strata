# MamayaWiki adoption plan — STRATA wiki profile

This document maps host views to existing STRATA presentation capabilities. It does not authorize STRATA to own MamayaWiki domain rules, persistence, authorization, approval or publication.

| MamayaWiki view | STRATA composition | Host responsibility |
|---|---|---|
| Dashboard / home | `strata-stat-group` + `strata-stat` (planned API; verify catalog before use), `strata-entry`, `strata-audit-event`, `strata-badge` | Pending counts, oldest proposal and review backlog queries; authorization and URLs |
| Article | `strata-toc`, `strata-references`, `strata-prose`, `strata-correction` (planned API; verify before use), `strata-code-block` (planned API; verify before use) | Markdown parsing, sanitization, canonical source and server-rendered article HTML |
| AI proposal review | `strata-provenance`, `strata-copy-field`, `strata-review-checklist`, `strata-diff`, host action toolbar | AI provenance, review policy, optimistic concurrency, approval and persistence |
| History | `strata-timeline` + `strata-diff` | Canonical order, version metadata, audit retention |
| Search | `strata-search-result`, `strata-cursor-pagination`, `strata-facet-panel` | Ranking, filters, cursor calculation and access filtering |
| Editor | `strata-editor-frame` (planned API; verify before use) | Draft state, save endpoint, dirty guard policy, server preview and shortcuts |
| Audit | `strata-audit-event` | Immutable event creation, access control and retention |
| Forms | Existing form-associated STRATA controls; ASP.NET TagHelpers are not confirmed in this branch | Model binding, ModelState, antiforgery, validation and authorization |
| Asset delivery | ASP.NET static web asset bundle; a dedicated `strata-wiki.js` must be verified before use | Deployment, CSP headers and version pinning |

## Content safety

The host should parse Markdown with a server-side parser and sanitize to an explicit allowlist before emitting article markup inside `.strata-prose`. User and AI supplied values passed to Web Components remain text properties/attributes. Never pass untrusted HTML to Lit's `unsafeHTML` or DOM `innerHTML`.

## Bundle and CSP

Prefer a dedicated wiki export/bundle only after package export maps, build output and size budgets are covered by tests. Until then, consume the existing ASP.NET bundle and retain the documented Google Fonts CSP. The optional self-hosted font mode is not implemented by this plan.

## Migration sequence

1. Pin an aligned STRATA pre-release version and load the existing ASP.NET static assets.
2. Migrate history and proposal review using currently exported components.
3. Migrate search and audit after matching server contracts to the component properties.
4. Migrate article prose only after Markdown sanitization is implemented and tested in MamayaWiki.
5. Introduce the editor frame, wiki-specific bundle and TagHelpers only when their public APIs and host tests exist.

No MamayaWiki files are modified by this document.

# MamayaWiki adoption plan — STRATA wiki profile

This document maps host views to existing STRATA presentation capabilities. It does not authorize STRATA to own MamayaWiki domain rules, persistence, authorization, approval or publication.

| MamayaWiki view     | STRATA composition                                                                                                                                                                                       | Host responsibility                                                                          |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Dashboard / home    | `strata-stat-group` + `strata-stat`, `strata-entry`, `strata-audit-event`, `strata-badge`                                                                                                                | Pending counts, oldest proposal and review backlog queries; authorization and URLs           |
| Article             | `strata-toc`, `strata-references`, `strata-prose`, `strata-correction`, `strata-code-block`                                                                                                              | Markdown parsing, sanitization, canonical source and server-rendered article HTML            |
| AI proposal review  | `strata-provenance`, `strata-copy-field`, `strata-review-checklist`, `strata-diff`, host action toolbar                                                                                                  | AI provenance, review policy, optimistic concurrency, approval and persistence               |
| History             | `strata-timeline` + host-controlled version selection + `strata-diff` + host action controls                                                                                                             | Canonical order, version IDs, permissions, restore/preview, concurrency and audit retention  |
| Search              | `strata-search-result`, `strata-cursor-pagination`, `strata-facet-panel`                                                                                                                                 | Ranking, filters, cursor calculation and access filtering                                    |
| Authentication      | `strata-auth-card` + existing form-associated controls                                                                                                                                                   | Identity provider, authentication, authorization and redirect policy                         |
| Organization switch | Compact: `strata-popover` + `strata-menu` + `strata-menu-item`; full page: `strata-entry` + server-rendered POST form + `strata-button`                                                                  | Membership filtering, active organization, antiforgery, authorization and switching endpoint |
| Editor              | `strata-editor-frame`                                                                                                                                                                                    | Draft state, save endpoint, dirty guard policy, server preview and shortcuts                 |
| Audit               | `strata-audit-event`                                                                                                                                                                                     | Immutable event creation, access control and retention                                       |
| Forms               | Existing form-associated STRATA controls + `StrataFormTagHelper` (`asp-for` → name/label/required/value, ModelState → `error`/`error-message`; registered via `@addTagHelper *, StrataDesignSystem.Web`) | Model binding, ModelState, antiforgery, validation and authorization                         |
| Asset delivery      | ASP.NET static web asset bundle; `strata-wiki.js` (wiki profile only, ~112 kB vs ~659 kB) is shipped and listed in `manifest.json` `profiles.wiki`                                                       | Deployment, CSP headers and version pinning                                                  |

## History and version-selection contract

The history view is a host-owned composition, not a new STRATA version manager:

1. The host supplies the canonical, authorized event/version list to `strata-timeline`.
2. The host owns the selected version ID and renders selection state; Timeline remains a chronological presentation component.
3. The host supplies the chosen comparison payload to `strata-diff`. Diff compares content; it does not resolve version identity or infer editorial block semantics.
4. Preview and restore actions are ordinary host controls/forms. The host validates permissions, current version/concurrency tokens and persists the action.
5. The host records the resulting audit event and refreshes the timeline.

Do not add version persistence, restoration or authorization behavior to Timeline or Diff.

## Organization-switching contract

Do not introduce a ContextSwitcher wrapper around Select. For a compact quick switch, compose Popover + Menu + MenuItem and submit a host-owned navigation/form action. For a full organization list, use Entry rows in a server-rendered page with POST forms and Button. The server must filter the options to organizations the current user may access, validate the requested organization, apply antiforgery and redirect after success. STRATA receives only authorized display data and URLs; it never decides membership or authorization.

## Content safety

The host should parse Markdown with a server-side parser and sanitize to an explicit allowlist before emitting article markup inside `.strata-prose`. User and AI supplied values passed to Web Components remain text properties/attributes. Never pass untrusted HTML to Lit's `unsafeHTML` or DOM `innerHTML`.

## Bundle and CSP

Wiki consumers may load `@strata-design-system/components/wiki` (npm) or `strata-wiki.js` (ASP.NET); both are built, measured and covered by tests. The `@strata-design-system/components/catalog` subpath exposes the profile metadata for tooling without pulling element code. Retain the documented Google Fonts CSP; self-hosted fonts remain intentionally unimplemented (ADR-0003).

## Migration sequence

1. Pin an aligned STRATA pre-release version and load the existing ASP.NET static assets.
2. Migrate history and proposal review using currently exported components.
3. Migrate search and audit after matching server contracts to the component properties.
4. Migrate article prose only after Markdown sanitization is implemented and tested in MamayaWiki.
5. Introduce the editor frame, wiki-specific bundle and TagHelpers only when their public APIs and host tests exist.

No MamayaWiki files are modified by this document.

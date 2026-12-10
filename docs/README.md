# STRATA documentation

Maintained documentation for the current design system. The public component
registry, implementation metadata and executable tests are the source of truth
for current APIs and component status; this index intentionally excludes
migration notes, audit snapshots and temporary implementation reports.

## Product and architecture

- [Architecture](ARCHITECTURE.md) — package boundaries and repository layout
- [Component catalog](COMPONENT-CATALOG.md) — current component families
- [Catalog guide](CATALOG-GUIDE.md) — run and use the interactive catalog
- [Catalog layout contract](CATALOG-LAYOUT-CONTRACT.md) — truthful component previews
- [MamayaWiki architecture and expansion proposal](STRATA-MAMAYAWIKI-ARCHITECTURE.md) — traceability matrix and Release A
- [Editorial components](EDITORIAL-COMPONENTS.md) — editorial API mapping
- [Article navigation](ARTICLE-NAVIGATION.md) — reading and wiki navigation
- [ASP.NET Core integration](../integrations/aspnet/README.md) — static bundle for Razor/MVC under strict CSP
- [Integrations](../integrations/README.md) — supported ASP.NET Core adapter

## Design and component contracts

- [Design laws](DESIGN-LAWS.md) — visual system rules
- [Component contract](COMPONENT-CONTRACT.md) — required public API and behavior
- [Component UX contract](COMPONENT-UX-CONTRACT.md) — semantics, variants and states
- [Component sizing contract](COMPONENT-SIZING-CONTRACT.md) — width, height and overflow
- [Component checklist](COMPONENT-CHECKLIST.md) — requirements for Stable maturity
- [Foundations](foundations/) — color, scale, typography and iconography
- [ADR 0001 — editorial refinement](adr/0001-editorial-refinement.md) — warm ink/paper, accent ink, radius scale, floating-layer shadows, motion

## Engineering

- [Testing](TESTING.md) — test layers, ownership, naming and local/CI validation
- [Releasing](RELEASING.md) — versioning, Changesets and npm trusted publishing
- [Agent guardrails](AGENT-GUARDRAILS.md) — repository-specific implementation constraints

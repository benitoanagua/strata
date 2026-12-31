# ADR 0002 — Explicit wiki, media and extra component profiles

- Status: accepted
- Date: 2026-12-10

## Context

STRATA is consumed by editorial applications and knowledge/wiki interfaces, as well as by its own component catalog. A wiki host should be able to opt into a focused component surface without removing the broader library from existing consumers. Optional presentation widgets also need a clear home without being mistaken for core Wiki or Media requirements.

## Decision

Keep the root entry point backwards compatible and maintain explicit `wiki` and `media` export subpaths. Every canonical catalog item declares exactly one distribution profile: `wiki`, `media` or `extra`.

- `wiki` contains the core knowledge, navigation, forms, review, provenance, prose, history and audit components.
- `media` contains media-specific components. At present, Quote is the only canonical member.
- `extra` contains optional presentation and catalog-oriented widgets: Sticky, Card, Tile, ThemeToggle, Carousel, Slideshow, Grille, Logo, Ticker, RankedList, Gallery and ViewerSettings.

Extras remain available through their individual `./extras/<name>` package entrypoints. They are excluded from both `./wiki` and `./media`; there is no requirement to load a combined Extras bundle.

ContextSwitcher is a Select wrapper without a distinct context-management contract. It is no longer part of the canonical catalog or Wiki profile. Its implementation remains available through the backwards-compatible root bundle while consumers migrate to Select or host-owned context patterns.

The wiki profile remains the recommended entry point for MamayaWiki. Profile classification is about packaging and responsibility, not authorization, persistence, sanitization or domain ownership; those remain host responsibilities.

## Consequences

- Registry, profile and entrypoint synchronization must be covered by executable tests.
- The root entry remains available for compatibility; existing root exports are not removed by this profile decision.
- Profile-specific bundles and package subpaths must be built and measured before claiming a size reduction.
- Current canonical catalog: 103 components — 90 Wiki, 1 Media and 12 Extras.
- At the time of this decision, the package public version was `0.2.0-next.5`; use Changesets for subsequent package-visible API changes.

## Verification

The CI workflow is the source of truth for format, lint, typecheck, build, unit and package checks. Static source inspection alone is not a passing verification result.

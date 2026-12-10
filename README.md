# STRATA Design System

STRATA is an editorial design system for knowledge products, dashboards and long-form reading. Its visual language combines newspaper discipline — warm paper, ink, typography-led hierarchy, hairlines and double rules — with clear semantic color for review states and versioned change.

## Core laws

- **Ink on paper establishes structure.** Warm monochrome surfaces, editorial whitespace, hairlines and double rules remain the foundation.
- **Color is functional.** Accent, status, taxonomy and code/review colors communicate navigation, state and version changes; color is never the only signal. See `docs/DESIGN-LAWS.md`.
- **Typography leads hierarchy.** Source Serif 4 is the reading family, Source Sans 3 the interface family, and Source Code Pro is reserved for code and aligned data.
- **Physical scale determines structural weight.** Radius and border follow `micro → small → medium → large → hero`; resting elevation is zero.
- **Carbon Icons via Iconify** are the only icon collection (`carbon:*`).

## Wiki-first consumer direction

MamayaWiki is the reference knowledge product. The recommended component profile is **wiki**: article navigation, forms, dashboards, search, review, provenance, history and audit. Media-oriented components remain available as an opt-in family. See [the architecture](docs/ARCHITECTURE.md), [the component catalog](docs/COMPONENT-CATALOG.md) and [the MamayaWiki adoption plan](docs/consumers/mamayawiki-adoption-next.md).

The root entry point remains the compatibility path. Wiki-focused consumers can use the `@strata-design-system/components/wiki` subpath or, on ASP.NET Core, the slimmer `strata-wiki.js` bundle shipped inside `StrataDesignSystem.Web`.

## Architecture

```text
apps/catalog            # internal Svelte playground
packages/tokens         # design tokens
packages/core           # shared contracts and utilities
packages/components     # Lit Web Components
packages/prose          # editorial reading styles
packages/testing        # tests and catalog contracts
integrations/aspnet     # ASP.NET Core MVC / Razor assets and NuGet package
tooling                 # lint, token validation and release checks
docs
```

## Commands

```bash
pnpm install
pnpm catalog
pnpm check
pnpm test:visual
pnpm test:a11y
pnpm pack:nuget
```

## Documentation

Start at [`docs/README.md`](docs/README.md). Design laws, component contracts, integration guidance, ADRs and live specification changes are linked there.

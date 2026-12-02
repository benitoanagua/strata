# Contributing

1. `pnpm install`
2. Make your change; follow `docs/COMPONENT-CONTRACT.md` and `docs/DESIGN-LAWS.md`.
3. Run `pnpm check` (audit, format, lint, typecheck, tests, builds, package verification). For browser work also run `pnpm test:a11y` and `pnpm test:visual`.
4. If you touched a public package (`@strata-design-system/tokens`, `core`, `components`, `prose`), add a changeset with `pnpm changeset`. Never list private packages.
5. Open a pull request against `main`.

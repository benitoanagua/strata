# Releasing STRATA

Versions are managed by [Changesets](https://github.com/changesets/changesets). CI runs `changeset version` + `changeset publish` on `main` when a PR merges.

## Versioning

STRATA uses Semantic Versioning. Breaking public API changes are MAJOR,
additive backward-compatible features are MINOR and fixes are PATCH. Every
release must pass lint, typecheck, contract tests, accessibility tests, browser
tests and the production Svelte catalog build.

## Policy

- **Public packages** — `@strata-design-system/tokens`, `@strata-design-system/core`, `@strata-design-system/components`, `@strata-design-system/prose` — form a `fixed` group in `.changeset/config.json`: any changeset that touches one of them bumps all four to the same version, keeping the design system coherent.
- **Private packages** — `@strata/catalog`, `@strata/testing`, `@strata/integration-mediawiki`, `@strata/token-validator` — are `private: true` and excluded from versioning via `privatePackages.version: false`. Their `version` fields are informational only.
- `publishConfig.access: "public"` is set on every publishable package so scoped packages can be published to npm.
- `@strata/integration-mediawiki` is private; its `skin.json` version is injected from `package.json` at build time (`scripts/build.mjs` → `dist/Strata/skin.json`), so the two can never drift.

## Root CHANGELOG

`CHANGELOG.md` at the root is only an index pointing at the per-package changelogs. Do not hand-edit release notes there.

## Adding a changeset

Create `.changeset/<name>.md` by hand (the interactive `pnpm changeset` waits for an editor when the summary is empty):

```md
---
"@strata-design-system/tokens": patch
"@strata-design-system/core": patch
"@strata-design-system/components": patch
"@strata-design-system/prose": patch
---

Short summary of the change.
```

List only the public packages you actually changed; the fixed group handles the rest. Private packages must not appear in changesets. Use `patch` unless a minor or major bump is intended, and run `pnpm prettier --write .changeset` before committing (CI runs `prettier --check .`).

## Publishing pipeline

The `Release` job in `.github/workflows/ci.yml` runs only on `push` to `main`, after both `verify` and `visual` pass. It runs `changesets/action`, whose `publish` command is `pnpm release:publish`: build the workspace, `pnpm verify:packages` (pack each public package, check tarball contents, `publint`, `attw`, clean-install smoke test) and then `changeset publish`.

Publishing uses **npm trusted publishing (OIDC)**: no npm token and no OTP are stored in the repository.

- Each public package has a Trusted Publisher configured on npmjs.com (Settings → Trusted Publisher → GitHub Actions): owner `benitoanagua`, repository `strata`, workflow `ci.yml`, no environment, with "Allow `npm publish`". These values must match the workflow exactly; only the package owner can change them.
- The Release job needs `permissions: id-token: write`, Node 22 and `npm >= 11.5.1` (installed in a dedicated step) and `NPM_CONFIG_PROVENANCE: "true"`.
- Do **not** set `registry-url` in `actions/setup-node`, nor `NODE_AUTH_TOKEN` or `NPM_TOKEN`: the generated `.npmrc` would carry an empty token and npm would fail with `ENEEDAUTH` instead of using OIDC.
- Never publish by hand. A trusted publisher can only be configured on a package that already exists, so the very first version of a new package is the only manual publish.
- Provenance requires a public GitHub repository matching `repository.url`.

Requirements outside the repository:

- The `strata-design-system` organization on npm owns the `@strata-design-system` scope.
- GitHub Actions must be allowed to create pull requests (Settings → Actions → General).
- For maximum safety, set each package's Publishing access to "Require two-factor authentication and disallow bypass 2fa tokens".

## Release cycle (pre-mode)

While `.changeset/pre.json` exists, releases are prereleases on the `next` dist-tag:

1. Push a changeset to `main`. The Release job opens or updates the **Version Packages (next)** pull request; nothing is published yet.
2. That pull request is created by the bot, so its CI run may stay in `action_required` until approved in GitHub Actions.
3. Review the PR (only `package.json`, `CHANGELOG.md` and `.changeset/pre.json` should change) and merge it.
4. The push to `main` created by the merge runs the Release job again, which now publishes to npm.
5. Verify: `npm view @strata-design-system/tokens dist-tags` and `npm view <package>@<version> dist.attestations` (provenance).

A published version can never be republished: if a publish fails halfway, bump to the next `next.N`.

To leave pre-mode and promote a stable version, run `pnpm changeset pre exit`, commit, and follow the same PR cycle; verify installation from npm before moving `latest`.

## NuGet package (StrataDesignSystem.Web)

The `StrataDesignSystem.Web` NuGet package is built from `integrations/aspnet/nuget/` via `pnpm pack:nuget`. Its version is taken from `manifest.json strataVersion`, which mirrors the public npm package group — single source of truth.

### Manual prerequisites (one-time, done by the repo owner)

1. **Reserve the package ID on nuget.org.** Create a free account at <https://www.nuget.org> and push the first version manually (`dotnet nuget push … --api-key <key> --source https://api.nuget.org/v3/index.json`) to claim `StrataDesignSystem.Web`. A package must exist before Trusted Publishing can be configured.

2. **Create an API key.** On nuget.org → Account → API Keys → Create:
   - Name: `strata-ci`
   - Glob pattern: `StrataDesignSystem.Web`
   - Scopes: Push, Push new packages
   - Expiry: 1 year (renew annually)

3. **Add the GitHub secret.** Repository Settings → Secrets and variables → Actions → New repository secret:
   - Name: `NUGET_API_KEY`
   - Value: the API key from step 2.

4. _(Optional)_ Configure [nuget.org Trusted Publishing](https://learn.microsoft.com/nuget/nuget-org/publish-a-package#trusted-publisher) once it becomes generally available, to remove the long-lived API key.

### CI flow (automated)

- Every push/PR: `verify` job builds the .nupkg and uploads it as a GitHub Actions artifact (`nuget-package`).
- On `main` only, after `changesets/action` publishes to npm (`steps.changesets.outputs.published == 'true'`): the Release job runs `pnpm pack:nuget` again and pushes to nuget.org with `--skip-duplicate`.
- If `NUGET_API_KEY` is not set the step fails with a clear error rather than silently skipping.

### Local pack

```bash
pnpm pack:nuget
# Output: integrations/aspnet/nuget/artifacts/StrataDesignSystem.Web.<version>.nupkg
```

### Keeping npm and NuGet in sync

Both are released in the same CI run triggered by merging the Version Packages PR. The NuGet version equals `strataVersion` in `manifest.json`, which is the `@strata-design-system/components` version. They will always match.

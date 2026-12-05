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

1. **Create a Trusted Publishing policy on nuget.org** (no API key, no GitHub secret). Sign in at <https://www.nuget.org> → user menu → **Trusted Publishing → Create**:
   - Policy Name: `strata-release`
   - Package Owner: `benitoanagua` (the nuget.org username, also used as `user:` in the `NuGet/login@v1` step)
   - CI/CD Provider: **GitHub Actions**
   - Repository Owner: `benitoanagua`
   - Repository: `strata`
   - Workflow File: `ci.yml` (the file that contains the Release job)
   - Environment: _empty_ (the Release job does not use `environment:`)
   - Scopes: Push → **Push new packages and package versions**; do not check "Unlist" or "Stage"
   - Glob Patterns: `StrataDesignSystem.Web`

   The first CI push can claim the `StrataDesignSystem.Web` ID itself — **no manual push is needed to reserve the ID**. **If `ci.yml` is renamed/moved or the repository is renamed/transferred, update the policy to match**, otherwise `NuGet/login@v1` fails with "no matching policy". For private repositories the policy stays temporary for 7 days until the first successful login, then it becomes permanent.

2. _(Optional, manual)_ Reserve the `StrataDesignSystem.*` prefix on nuget.org (prefix reservation request) so future STRATA packages (`StrataDesignSystem.Abstractions`, …) are grouped under the owner's namespace.

### CI flow (automated)

- Every push/PR: `verify` job builds the .nupkg and uploads it as a GitHub Actions artifact (`nuget-package`).
- On `main` only, after `changesets/action` publishes to npm (`steps.changesets.outputs.published == 'true'`): the Release job runs `pnpm pack:nuget` again and pushes to nuget.org with `--skip-duplicate`.
- NuGet publish uses Trusted Publishing: the `NuGet login (OIDC → temporary API key)` step (`NuGet/login@v1`, requires `id-token: write`) exchanges the job's ID token for a short-lived API key matched by the `strata-release` policy on nuget.org. If it fails with 401/403 or "no matching policy", compare the policy (repository, workflow file, environment, user) with the actual run.
- Manual fallback (`workflow_dispatch`): the `nuget-publish` job in the same `ci.yml` builds and pushes the .nupkg via Trusted Publishing **without any API key**. It only runs on a manual dispatch on `main` (`verify`/`visual` are skipped in that case); on push/PR it never runs.

### If the NuGet push fails after npm was already published

A re-run of the Release job does **not** push to NuGet again: `published` is only `'true'` on the run that merges the Version PR, so a retry skips the NuGet step entirely. Recovery procedure — trigger the manual `nuget-publish` job (Trusted Publishing, no API key):

1. Actions → **CI** → **Run workflow** → branch `main` (or `gh workflow run ci.yml --ref main`). The workflow must stay named `ci.yml`: the `strata-release` policy on nuget.org is bound to that workflow file.
2. The run executes only the `Publish NuGet (manual)` job: install, `pnpm build`, `pnpm pack:nuget`, `NuGet/login@v1` (OIDC → temporary API key) and `dotnet nuget push ... --skip-duplicate`.
3. Watch the log: `setup-dotnet` 10.0.x and `pnpm pack:nuget` must pass and produce `StrataDesignSystem.Web.<version>.nupkg`; the login step must pass (if it fails with 401/403 or "no matching policy", compare the policy — repository `benitoanagua/strata`, workflow `ci.yml`, empty environment, nuget.org user `benitoanagua` — with the actual run; do not retry in a loop); the push must return 201/OK (or a duplicate notice if the version was already pushed).

> Note (secondary, last resort): if Trusted Publishing cannot be used at all, the .nupkg can still be pushed by hand with a **personal API key** created outside this flow (nuget.org → Account → API Keys → Create; scope "Push new packages and package versions", glob `StrataDesignSystem.Web`): `dotnet nuget push StrataDesignSystem.Web.<version>.nupkg --api-key <YOUR_KEY> --source https://api.nuget.org/v3/index.json --skip-duplicate`. Never commit or paste the key, and revoke it when done. Build the package on the commit the release points to (after the Version PR merge), e.g. from the `nuget-package` artifact of the `verify` job.

Never build the .nupkg **before** merging the Version PR: a locally packed .nupkg would carry the npm version that is already published but without the new components, and `--skip-duplicate` would then refuse the correct package later.

### Consuming the packages in pre-mode

- npm: install with the `next` dist-tag, e.g. `npm install @strata-design-system/components@next`.
- NuGet: `dotnet add package StrataDesignSystem.Web --prerelease` (or pin the exact version, e.g. `0.2.0-next.2`). Prerelease versions are not selected by floating versions, so use `--prerelease` or the exact version.

### Local pack

```bash
pnpm pack:nuget
# Output: integrations/aspnet/nuget/artifacts/StrataDesignSystem.Web.<version>.nupkg
```

### Keeping npm and NuGet in sync

Both are released in the same CI run triggered by merging the Version Packages PR. The NuGet version equals `strataVersion` in `manifest.json`, which is the `@strata-design-system/components` version. They will always match.

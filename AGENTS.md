# AGENTS.md

Rules for agents working in this repository.

## Never track images or binary artifacts

- **Do not commit images.** No PNG/JPG/SVG screenshots, snapshots, fixtures
  or binary assets in git — anywhere in the repo.
- STRATA stores no Playwright pixel baselines; browser specs only take
  screenshots as render smoke checks. `.gitignore` still covers `*-snapshots/`
  as a guard; `git rm --cached` any that slip in.
- Generated build artifacts (`dist/`, `resources/strata-*.css`,
  `integrations/*/theme/strata-*.css`) are also never committed.

## Design laws

- Grayscale-first; the single accent is optional and disabled by default.
- The rainbow exists only as taxonomy hues (`--strata-tag-*`) for tags/categories; a hue is always paired with its text label.
- Statuses are never color alone (icon, weight, underline or text required).
- No raw colors outside `packages/tokens`; no `box-shadow` except `none`;
  radii stay within the 0–2 px scale except the explicit lint allowlist.
- Fonts come only from Google Fonts/CDN — never font files or `@fontsource`.

## Verification

- `pnpm check` must be green before considering a task done.
- If something cannot be verified (Playwright browsers, Docker, MediaWiki),
  say so explicitly instead of claiming it passed.

## Releases

- Publish only through the CI `Release` job (`.github/workflows/ci.yml`) using
  npm trusted publishing (OIDC). **Never run `npm publish` or `pnpm publish`
  by hand.**
- Do not add `registry-url` to `actions/setup-node`, nor `NODE_AUTH_TOKEN` /
  `NPM_TOKEN`, in the Release job: an empty token disables OIDC (`ENEEDAUTH`).
  Keep `id-token: write`, Node 22 and `npm >= 11.5.1`.
- Do not suggest disabling npm 2FA.
- Create changesets by hand in `.changeset/<name>.md` (the interactive CLI
  waits for an editor). Use `patch` unless a minor/major is intended; list only
  the four public packages. Run `pnpm prettier --write .changeset` before
  committing.
- A published version can never be republished: bump to the next version.
- Details: `docs/RELEASING.md`.

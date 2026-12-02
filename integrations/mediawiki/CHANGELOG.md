# @strata/mediawiki-skin

## Unreleased

### Patch Changes

- MediaWiki skin compliance with the physical-form laws: `design-rules.mjs` now scans `integrations/mediawiki` and rejects raw colors (`#hex`, `rgb()`, `hsl()`) outside token definitions; generated `strata-*.css` sync artifacts are excluded. MediaWiki print styles use system colors (`Canvas`/`GrayText`) instead of hex.
- Harden the MediaWiki skin distribution: `dist/Strata/` build with version injection, Composer metadata (`mediawiki-skin` + `installer-name`), optional release zip, generated `skins.strata.fonts` JS module for Google Fonts (ResourceLoader CSS stays local; skins cannot edit `<head>`), packaging tests, and a `mediawiki:1.43` docker-compose smoke environment verified end-to-end.

## 1.1.0

### Minor Changes

- 343fda4: Add `packages/mediawiki-skin`: a MediaWiki 1.39+ skin built on STRATA tokens.

  - `skin.json` + `SkinMustache` templates (header, sidebar, parser output, catlinks, footer).
  - `resources/skin.css` styles `.mw-parser-output` (serif reading column at ~65–75ch), wikitable, infobox, TOC, references, sans sidebar/top menu, mono categories.
  - Fonts via Google Fonts (`strata-fonts.css`), light/dark via `prefers-color-scheme`, responsive breakpoints and `@media print`.
  - `scripts/sync-tokens.mjs` copies the built `@strata-design-system/tokens` stylesheets into `resources/` (gitignored artifacts).
  - Install and limits documented in `docs/MEDIAWIKI.md`.

### Patch Changes

- Updated dependencies [f4c602e]
- Updated dependencies [86d9456]
- Updated dependencies [b3695eb]
- Updated dependencies [14acb1b]
- Updated dependencies [4a25a52]
  - @strata-design-system/tokens@3.0.0

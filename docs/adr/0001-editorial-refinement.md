# ADR 0001 — Editorial refinement: ink on paper, second ink, radius scale, paper shadows and motion

- Status: accepted
- Release: next pre-release on the `next` channel (changeset `editorial-refinement`; pre mode keeps the 0.2.0 line, so the Version PR is expected to publish `0.2.0-next.5`)

## Context

STRATA read as flat and strictly monochrome: neutrals had zero chroma
(`#FFFFFF`, `#F7F7F7`, `#111111`), the accent was disabled by default, surfaces
were separated by barely distinguishable grays, the radius saturated at 2 px
from `medium` upwards, headings were capped at 24 px and elevation was
abolished everywhere. The goal is more sophistication **without losing the
essence**: filetes, typography-led hierarchy, the serif reading family and
"separation by space and hairline first".

## Decisions

Each decision below was taken with the most conventional option for an editorial
system; alternatives considered are listed.

1. **Warm neutrals (ink on paper).** Neutrals share one warm hue at very low
   chroma (page `#FAF8F3`, ink `#1B1915`; dark page `#15130F`, text `#EDE8DC`).
   _Alternatives:_ keep pure grays (rejected: cold, screen-like); cool tinted
   grays (rejected: loses the print heritage). A chroma budget is enforced by
   the token validator so the ramp cannot drift into a hue.
2. **A single accent, the second ink, enabled by default.** Fountain-pen blue
   (`#2C4A6E` / `#9DB6D6`) for links, focus ring, selection and active
   indicators only; contrast ≥ 7:1 on every surface. _Alternatives:_ oxblood red
   (rejected: collides with `status-error`); teal (rejected: reads as "success").
3. **Radius scale `0 / 2 / 4 / 8 / 12 px`**, monotonic with physical size and
   applied only where it signals affordance (touch/open); editorial structure
   stays at 0. _Alternatives:_ uniform 4 px (rejected: no hierarchy); pill
   shapes (rejected: not editorial; circles stay allowlisted).
4. **Paper shadows on floating layers only** (`--strata-shadow-popover`,
   `--strata-shadow-modal`): two soft layers tinted with the ink color, always
   with their hairline. Resting elevation stays 0 (`--strata-elevation-*` =
   `none`). A sticky-header shadow token was considered and dropped: it would be
   always-on without scroll-state detection. _Alternatives:_ shadows on cards
   (rejected: generic, contradicts the Editorial Law).
5. **Display type tier for editorial titles.** `display-large` 34 px and
   `display-medium` 28 px (narrow screens) for article titles only, in Source
   Serif 4 with `font-optical-sizing: auto` and `text-wrap: balance`. Interface
   headings remain ≤ 24 px.
6. **Motion Law.** Easing tokens (`--strata-ease-standard|enter|exit`), existing
   durations kept, links/filetes thicken instead of appearing, 0.5 px press,
   popovers rise 4 px while fading in. Under `prefers-reduced-motion` all
   `--strata-motion-*` collapse to `0ms`. Timers coupled to CSS (MessageBar and
   Drawer visibility delays, Modal exit) keep their durations; only curves
   changed there.

## Consequences

- All surfaces, borders and text colors change: consumers (MamayaWiki,
  MediaWiki skin, ASP.NET adapter) inherit the new look on upgrade. Visual
  baselines (`pnpm test:visual`) must be regenerated and reviewed.
- Laws 1, 3, 4 and 5 were rewritten and Law 8 (Motion) added in
  `docs/DESIGN-LAWS.md`; lint, validators and tests encode the new contract.
- Rollback: pin `@strata-design-system/*` to `0.2.0-next.4`, or revert this
  change. Setting `tokens.accent.enabled` to `false` removes the accent without
  touching anything else.

## Verification

All commands run on the feature branch before the PR:

- `pnpm check` — green (token validator, design-rule lint, icon audit,
  prettier, turbo lint/typecheck/test/build, catalog build,
  `verify:packages`).
- `pnpm test:visual` — green (407 Playwright tests). STRATA stores no pixel
  baselines by design (`AGENTS.md`); specs are render smoke checks, so there is
  no snapshot regeneration step.
- `pnpm test:a11y` — green, 0 critical axe violations.
- Extra axe sweep (local, not committed): `@axe-core/playwright` over 30 catalog
  routes × light/dark — **0 `color-contrast` violations**. Remaining serious
  findings (`nested-interactive`, `label-content-name-mismatch`,
  `heading-order`, `aria-allowed-role`) are pre-existing catalog markup issues
  unrelated to this change (demo fixtures nest interactive elements on
  purpose); none are color- or token-related.
- Browser audit via Playwright computed styles, geometry and pixel sampling
  (Chromium, light+dark, desktop 1280×900 and mobile 390×844):
  - Modal: `border-radius: 8px` (`radius-large`), `overflow: hidden`, hairline
    `border-strong`, `box-shadow: --strata-shadow-modal`; pixel sampling
    confirmed the 8 px corner arc clips header/body and the shadow renders as a
    soft falloff outside the border, in both themes.
  - Popover: `--strata-shadow-popover`, 4 px radius, `strata-popover-in`
    entry animation; `[hidden]` resolves to `display: none` (no residue);
    `animation: none` under `prefers-reduced-motion`.
  - Drawer: `--strata-shadow-modal` only under `:host([open])`; closed state
    computes `box-shadow: none`.
  - Alert `mode="snackbar"`: `--strata-shadow-popover` + `radius-medium`.
    Legacy `.strata-popover`/`.strata-drawer`/`.strata-bottom-sheet` in
    `StrataBase` carry the same tokens.
  - ArticleHeader: `h1` computes 34 px / `text-wrap: balance` / Source Serif 4
    on desktop, 28 px at ≤640 px.
  - Prose: links render the accent (`rgb(44,74,110)` light) with 1 px
    underline thickening to 2 px on hover; `::selection` uses
    `--strata-color-accent-link` at 22%; headings `text-wrap: balance`.
  - Focus: `:focus-visible` ring computes `rgb(44,74,110)` (accent) on
    controls; dark theme uses `#9DB6D6`.
  - Badge taxonomy hues verified per theme (e.g. red: ink `#9B2C2C` on tint
    `#FBEDED` light, `#E59A9A` on `#2D1A1A` dark), always with text label.
  - Overlay/slideshow surfaces resolve `--strata-color-white` to `#FAF8F3`.
  - `prefers-reduced-motion: reduce`: `--strata-motion-*` compute `0ms`,
    transitions `0s`, popover animation disabled.
  - Warm-paper pixels confirmed in captures (light ≈ `#FAF8F3`, dark ≈
    `#15130F`).
- ASP.NET bundle (`pnpm --filter @strata/integration-aspnet build`):
  `strata.css` 73,421 B → 76,067 B (+2,646 B), `strata.js` 565,762 B →
  568,402 B (+2,640 B) versus `0.2.0-next.4`. No `@import`; every hex lives
  inside a custom-property declaration; `box-shadow` resolves only to `none`
  or `--strata-shadow-popover|modal`.

Note on method: this environment has no image-capable reviewer, so "opening
the captures" was done as computed-style, geometry and pixel-sample checks
plus axe, which cover the same failure modes (clipped radii/shadows, wrong
surfaces, contrast, motion) deterministically.

## Additional decisions (beyond the patch)

1. **`docs/foundations/COLOR.md` accent section rewritten.** The patch updated
   the rest of the file but left "Accent (off by default)" claiming the accent
   ships disabled. Chosen: document the new default (enabled,
   `accent.enabled: false` opts out). Alternative — leave it — rejected: it
   would contradict Law 4 and the shipped tokens.
2. **`dark-mode.spec.ts` expectations updated to the new palette.** The spec
   hardcoded the old neutrals (`#1B1B1B`, `#111111`, `#F7F7F7`, `#FFFFFF`).
   Updated literals to the warm equivalents (`#1D1B16`, `#15130F`, `#F3F0E8`,
   `#EEEAE0`, `#FAF8F3`) and refreshed comments. This encodes the
   intentional palette change; it is not a relaxed assertion — surfaces must
   still differ across themes and never stay light in dark mode.
3. **`mobile-nav.spec.ts` scrim click retargeted.** With
   `prefers-reduced-motion` the new token collapse opens the drawer instantly,
   so the scrim's center now sits under the sidebar (z-index 50 > 40) and the
   click is intercepted — the test previously passed only because the 180 ms
   slide left the scrim exposed at click time. The fix clicks the actually
   visible strip at `(380, 700)`, also clear of the Playground edge handle
   (fixed, right edge, mid-height). Alternative — raising scrim z-index —
   rejected: it would cover the drawer itself. This is a test-only change; app
   behavior is correct.
4. **VitePress theme link fallback fixed.** `.vp-doc a` fell back to
   `var(--strata-color-ink)`, a variable that does not exist; changed to
   `var(--strata-color-text-primary)`. The accent link itself is unchanged.
   Alternative — adding an `--strata-color-ink` alias — rejected: one more
   token for a fallback that is nearly never used.
5. **No snapshot regeneration.** `*-snapshots/` directories are gitignored
   leftovers; the repo intentionally keeps no pixel baselines. Verification
   relied on the smoke specs plus the computed-style/pixel audit above.

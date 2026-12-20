# STRATA Color

STRATA is monotone first: ink on paper. The neutrals share one warm hue at very
low chroma: `ink #1B1915`, `mid #3A3731`, `soft #6B665C`, `pale #9A9487` and
`divisor #D2CDC1` on ivory paper `#FBFAF6`, mirrored for dark surfaces (page
`#15130F`, text `#EDE8DC`). One accent — the second ink, fountain-pen blue —
marks links, focus and selection.

Color works in two layers:

- **Layer A — visual identity.** Neutrals, paper/ink surfaces, borders,
  typography, primary actions and the editorial accent. This layer carries
  reading, structure, hierarchy and navigation.
- **Layer B — functional communication.** The semantic status family
  (error, warning, success, info). This layer carries state: validation,
  availability, priority and feedback. It is never decoration and never a
  substitute for the accent.

## Monotone

The ink/paper family establishes structure, hierarchy and reading order.
Hierarchy is carried by tone, size and weight — almost never by hue.

- `--strata-color-text-primary` / `text-secondary` — body and supporting text.
- `--strata-color-surface-page|default|raised|subtle|hover|selected` — paper, card and interactive-state surfaces.
- `--strata-color-action-primary` — primary actions (ink on paper, paper on ink).
- `--strata-color-border-subtle|strong` — hairlines and emphasis borders.
- `--strata-color-focus-ring` — focus indicator (the accent ink).
- `--strata-color-accent-link|focus` — the single accent: links, focus, selection.
- `--strata-color-overlay` / `overlay-foreground` — scrims and inverse ink for media, modals and tooltips (theme-independent).
- `--strata-color-black` / `--strata-color-white` — **deprecated** compatibility aliases resolving to the same values as `overlay` / `overlay-foreground`; new code must use the semantic roles.
- `--strata-shadow-popover|modal` — paper shadows for floating layers only.

## Semantic status palette

Four functional statuses exist — `error`, `warning`, `success`, `info` — and
each ships a coherent family of five roles, defined per theme in
`tokens.json → semantic.<theme>`:

| Role       | Token suffix               | Use                                                      |
| ---------- | -------------------------- | -------------------------------------------------------- |
| Foreground | `status<Status>`           | Text and icons on any surface.                           |
| Background | `status<Status>Background` | Tinted surface behind status content.                    |
| Border     | `status<Status>Border`     | Semantic border of a status surface.                     |
| Accent     | `status<Status>Accent`     | Solid indicator: marker dots, filetes, control outlines. |
| Strong     | `status<Status>Strong`     | High-emphasis variant: solid fills, pressed states.      |

Example: `--strata-color-status-error`, `--strata-color-status-error-background`,
`--strata-color-status-error-border`, `--strata-color-status-error-accent`,
`--strata-color-status-error-strong` (and the same for `warning`, `success`,
`info`).

CSS names are kebab-cased: `statusErrorBackground` →
`--strata-color-status-error-background`.

### How components consume the palette

Components never mix status colors themselves. The shared utility
`packages/components/src/utils/feedback-styles.ts` maps each tone
(`neutral`, `info`, `success`, `warning`, `error`) to five custom properties:

- `--strata-feedback-fg` — text and icons.
- `--strata-feedback-bg` — tinted surface.
- `--strata-feedback-border` — semantic border.
- `--strata-feedback-accent` — solid indicator / filete.
- `--strata-feedback-strong` — high-emphasis variant.

Alert, MessageBar, Badge and NotificationItem all compose
`feedbackToneStyles` and apply the `strata-feedback-tone--<tone>` class, so a
tone looks identical everywhere. `neutral` deliberately resolves to editorial neutrals —
use it for notices that carry no status semantics; do not confuse it with
`info`.

Non-feedback components (Diff rows, ReviewChecklist marks, form validation
borders, Button semantic colors) reference the `status*` tokens directly —
foreground for text, `-accent` for indicators and filetes, `-background` for
tinted regions, `-strong` for solid fills.

### Usage rules

| Context  | Treatment                                                                         |
| -------- | --------------------------------------------------------------------------------- |
| Error    | `status-error` text/icon, `-background` surface, `-border` edge, `-accent` filete |
| Warning  | Same roles with `status-warning`                                                  |
| Success  | Same roles with `status-success`                                                  |
| Info     | Same roles with `status-info` (blue; distinct from neutral)                       |
| Neutral  | `surface-subtle` + `text-primary`; no status hue                                  |
| Disabled | Neutrals with reduced emphasis; never a status color                              |
| Selected | `surface-selected` + accent indicator                                             |
| Focus    | `focus-ring` / `accent-focus`, independent of status                              |

**Statuses are never color alone.** Alert renders a distinct Carbon icon per
tone, Badge prefixes status tones with an icon, `strata-text-field` pairs
`error` with `aria-invalid`, a `role="alert"` message and an icon, and
NotificationItem keeps a text read/unread label — enforced by
`packages/components/test/status.test.ts`.

Light and dark palettes are designed independently: light uses soft tinted
surfaces with deep legible inks; dark uses dark tinted surfaces with luminous
inks — never an inversion of the light values.

## Contrast contract

Both `packages/tokens/validate.mjs` and `tooling/token-validator/check.mjs`
enforce WCAG contrast on the token pairs:

- Text (`textPrimary`, `textSecondary`) on every surface: **≥ 4.5:1**.
- Status foreground and strong roles on every surface **and** on their own
  background: **≥ 4.5:1**.
- Status accent on its background and on surfaces: **≥ 3:1**.
- Status border on its background: **≥ 2:1**.
- `focusRing` on `surfacePage`: **≥ 3:1** (also on default, raised, subtle).
- Label text on `actionPrimary`: **≥ 4.5:1**.

`focusRing` must also reach **≥ 3:1** on the default, raised and subtle
surfaces. When the accent is enabled (the default), `accent.*.link` must reach
**≥ 4.5:1** on all surfaces and `accent.*.focus` **≥ 3:1** on the page surface.

## Taxonomy hues (independent of status)

`tokens.tagHue` is the only other chromatic family: seven hues (red, orange,
yellow, green, blue, indigo, violet) plus `neutral`, exposed as
`--strata-tag-<hue>-ink` / `-tint`. They exist solely to tell tags, categories
and labels apart and are consumed only by tag-like components. Every ink must
reach 4.5:1 on its tint and on both surfaces (enforced by
`tooling/token-validator`). A hue never carries status meaning and a status
never borrows a taxonomy hue. `<html data-tag-hues="mono">` (or
`tagHue.enabled: false`) collapses them to the ink ramp.

## Monochrome aliases (deprecated)

The `monochrome` section of `tokens.json` is retained only as a compatibility
shim: `black` and `white` keep emitting `--strata-color-black` /
`--strata-color-white` for external consumers, but they are aliases of the
semantic `overlay` / `overlay-foreground` roles and new code must not use
them. The former `gray*` ramp was removed — it had no consumers and duplicated
the Sand primitive scale. The retired `strictMonochrome` status mode was
removed with the Radix foundations contract: statuses are always the
chromatic five-role family above, and the non-color cues (icons,
`aria-invalid`, text labels) are what keep them distinguishable regardless of
palette.

## Accent (on by default)

A single accent — the second ink, fountain-pen blue — lives in `tokens.json`
under `accent` and ships **enabled**: `--strata-color-accent-link` and
`--strata-color-accent-focus` are emitted for links, focus and selection, and
must satisfy the contrast contract above. Setting `accent.enabled` to `false`
removes the accent tokens; components degrade to ink-on-paper. Components
never reference accent tokens directly; consumers opt in. Disabling the accent
never disables the semantic status palette — functional color is not the
accent.

## Hardcoded colors

Functional and interface colors must come from the token system. Literal hex,
`rgb()`/`rgba()` or per-component `color-mix()` palettes for status colors are
not allowed. The only justified exceptions are self-contained scales with
their own meaning (data visualizations, syntax palettes already tokenized in
`syntax`/`syntaxDocs`, external brand assets).

**If a screen stays coherent with every non-gray pixel removed, it is behaving
correctly.**

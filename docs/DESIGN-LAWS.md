# STRATA Design Laws

## 1. Scale Law

**Physical scale determines structural weight — through filetes, space and a gentle radius, never resting elevation.**

`micro → small → medium → large → hero`

Radius grows monotonically with physical size: `0 / 2 / 4 / 8 / 12 px`. It is **affordance, not decoration**: things you touch or open (controls, overlays, cards, modals) soften; editorial structure (filetes, tables, prose blocks, full-bleed bands) stays at `micro` (0). Nested radii follow _inner = outer − padding_ and never exceed the parent. Borders are filetes of 0, 0.5 or 1 px, also monotonic.

**Control radius rule:** every interactive control (Button, IconButton, CloseButton, TextField, NumberField, Textarea, Select, DateField, SearchField, FileUpload, ThemeToggle, Tab, Switch track) uses the same radius in all its sizes — `--strata-radius-medium` (4 px). Size changes height, padding and typography, never the radius. The radius that grows with size is reserved for containers (Card, Modal, Drawer, media). Border thickness and color are identical across variants (default, filled, text, elevated, tonal) and between Button and IconButton. **Resting elevation is 0**: `--strata-elevation-*` always resolves to `none`, and separation comes from hairlines, whitespace and tonal surfaces, in the manner of the LaTeX CVs. Circular shapes are allowed only where geometry demands it, via an explicit allowlist enforced by `tooling/lint/design-rules.mjs`: the switch thumb (`.strata-switch__thumb`), carousel pagination dots (`.strata-carousel__dot`), button ripple and spinner effects, `.strata-spinner`, and card author avatars. Everything else uses the scale like any other control.

**Floating layers are the one exception to "no shadow".** A surface that physically floats above the page (popover, modal, drawer, snackbar) may cast a _paper shadow_ — two soft layers tinted with the ink color, always paired with its hairline, as one sheet laid over another. Shadows come only from `--strata-shadow-popover` and `--strata-shadow-modal`; literal shadows are forbidden, resting components never use them, and the lint enforces a file allowlist. Shadows never carry importance, only z-order.

## 2. Emphasis Law

**Semantic importance does not override physical scale.**

Primary actions use typography, contrast and semantic color before adding structural weight. A small button does not become a card because it is important.

## 3. Monotone Law

**One tonal family — ink on paper — establishes structure.**

Neutrals are not pure gray: they share a single warm hue at very low chroma, so the interface reads as ink on paper rather than as a screen. The ramp follows the ink of the editorial CVs, warmed: ink `#1B1915`, mid `#3A3731`, soft `#6B665C`, pale `#9A9487`, divisor `#CFC9BB`, on paper `#FAF8F3` (raised `#F3F0E8`, subtle `#EEEAE0`), mirrored for dark surfaces (page `#15130F`, text `#EDE8DC`). Hierarchy is carried by tone, size and weight, not hue. `tokens.monochrome` may not exceed a small chroma budget, enforced by `packages/tokens/validate.mjs`.

## 4. Accent Law

**Color is an exception, never a system.**

STRATA has no general-purpose spectrum. The seven-color family system was removed; there is no `spectrum` token group and components may not reference it. The only rainbow is the scoped **taxonomy exception** below.

- A **single accent — the second ink —** is enabled by default and defined in `tokens.accent` (fountain-pen blue: `#2C4A6E` light, `#9DB6D6` dark). It is reserved for links, the focus ring, text selection and the active-state indicator; it never fills surfaces or buttons. It emits `--strata-color-accent-link` / `--strata-color-accent-focus`, which must satisfy the WCAG AA contrast contract. Disabling it (`tokens.accent.enabled: false`) must leave the interface fully comprehensible.
- **Functional status colors** (`status-error`, `status-warning`, `status-success`) are the only other hues, deliberately desaturated. They are always accompanied by an icon, underline, weight or filete — never color alone.
- **Color is obligatory when its absence reduces clarity.** Semantic color must be used for destructive actions, success confirmation, warnings and states needing attention — including solid surfaces when the action warrants high emphasis. It is never decoration, never the sole signal, and never a reason to drain the weight of active variants into disabled-looking treatments. The full component-level rules live in `COMPONENT-UX-CONTRACT.md`.
- **Taxonomy exception (`tokens.tagHue`)**: seven hues (red, orange, yellow, green, blue, indigo, violet) plus `neutral` exist solely to tell tags, categories and labels apart. They are exposed as `--strata-tag-<hue>-ink` / `-tint`, consumed only by tag-like components (`strata-tag`, `strata-tag-list`, `strata-filter-bar`, comment role badges, entry/article kickers), and every ink must reach 4.5:1 on its tint and on both surfaces (enforced by `tooling/token-validator`). A hue never carries meaning alone: the label text is always rendered. `hue="auto"` derives a stable hue from the label. Set `<html data-tag-hues="mono">` (or `tagHue.enabled: false`) to collapse them to the ink ramp.
- If the accent, status and taxonomy colors can be removed without breaking comprehension, the interface is correct.
- **Syntax highlighting has two scopes.** Component UI code samples use `--strata-color-syntax-*` tokens (keyword/attr/string/comment) drawn from the grayscale ink ramp — distinction by shade, weight and style, never hue. **Catalog documentation code blocks are the documented exception**: they use the chromatic `tokens.syntaxDocs` palette (keyword/string/comment/number/function/tag/attrName per light/dark), still tokenized in `packages/tokens`, still contrast-checked ≥4.5:1 on `surfaceSubtle` by `tooling/token-validator`, and consumed only by the catalog's `CodeExample` block through Shiki `ThemeRegistration`s built from those tokens — never raw hex in component CSS. The palette is functional (it teaches code structure), fixed, and identical for every component; it is not a per-component or per-hue system.

Decision note: STRATA is _monotone-led with one spot ink_. The default theme emits one accent hue (the second ink), the three desaturated status colors and the scoped taxonomy hues; everything else is the warm ink/paper family.

## 5. Typography Law

**Typography carries hierarchy before containers do.**

Source Serif 4 is the reading family (body text). Source Sans 3 is the interface family (dashboards, menus, navigation). Source Code Pro is reserved for tags, numerical/data contexts and similar machine-like elements where tabular alignment improves scanning. Fonts are loaded from Google Fonts, never bundled in the repository.

Sizes come from `--strata-type-*` tokens only. Interface and section headings stay modest (≤24 px), medium weight, and may carry a hairline filete, mirroring the section titles of the LaTeX CVs. **One bounded exception — the display tier** (`display-large` 34 px, `display-medium` 28 px) exists only for editorial moments: article titles and landing headlines, always in Source Serif 4 with `font-optical-sizing: auto` and `text-wrap: balance`. It is never used for interface chrome. Reading measure is capped near 70 `ch`.

## 6. Iconography Law

Iconify is used directly. `@iconify-json/carbon` is the only permitted icon collection.

## 7. Editorial Law

Use whitespace, columns, metadata and simple dividers before adding another container. Dividers may be solid, double or dashed.

## 8. Motion Law

**Motion explains change; it never decorates.**

Durations are `--strata-motion-fast|normal|slow` (120/180/280 ms) and curves are `--strata-ease-standard` (state changes), `--strata-ease-enter` (things arriving) and `--strata-ease-exit` (things leaving, shorter than entry). Components must use these tokens, not literal curves for new work. The editorial signatures are: links and filetes that _draw_ or thicken instead of appearing, tonal hover rather than displacement, a 0.5 px press on buttons, and floating layers that rise a few pixels while fading in. Under `prefers-reduced-motion: reduce` every `--strata-motion-*` collapses to `0ms` and component animations are disabled.

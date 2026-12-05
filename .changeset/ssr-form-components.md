---
"@strata-design-system/tokens": minor
"@strata-design-system/core": minor
"@strata-design-system/components": minor
"@strata-design-system/prose": minor
---

feat(components): SSR-oriented components — textarea, empty-state, description-list, fieldset/form-row/form-actions, button confirm, DataTable light DOM

New components (all slot/light-DOM friendly and readable before `strata.js`
upgrades them, catalog maturity Beta):

- `strata-textarea`: form-associated multiline field (rows, resize,
  counter with aria-live=polite, hint, error/error-message, spellcheck,
  autocomplete); newlines preserved in value and FormData.
- `strata-empty-state`: optional carbon:* icon, title, description and
  actions slots; default/compact variants; no live region.
- `strata-description-list`: native dl/dt/dd ficha from server-rendered
  rows; horizontal from 720px, stacked on mobile; empty values show an
  accessible em dash.
- `strata-fieldset` (real fieldset/legend, disabled propagates to descendant
  form-associated controls), `strata-form-row` (1–3 responsive columns) and
  `strata-form-actions` (consistent action order on mobile).

Changed:

- `strata-button`: `confirm-title` / `confirm-message` / `confirm-label`
  open an accessible strata-modal before submitting (requestSubmit with the
  original submitter; formnovalidate, name/value preserved; no double
  submit; no window.confirm).
- `strata-data-table`: a server-rendered light-DOM `<table>` is slotted and
  wins over columns/rows props; styled via light-DOM DataTable.css.
- All form controls now bind the kebab-case `error-message` attribute
  (previously the attribute was `errormessage`, so Razor ModelState bindings
  did not work).

**Behavior change:** the reflected attribute of the `errorMessage` property
is now `error-message` instead of `errormessage`. Markup or JS that set
`errormessage="…"` must switch to `error-message="…"`. (0.x prerelease, but
worth flagging: this is what makes Razor `@ModelState` bindings work.)

# STRATA Component Contract

Every public component must define:

1. Purpose and anatomy.
2. Public properties/events.
3. Size and supported states.
4. Token usage only; no product hardcoded colors/radii/elevation.
5. Accessibility semantics and keyboard behavior.
6. Responsive/mobile behavior.
7. Catalog example with default, states and edge cases.
8. Unit/contract test.
9. Visual regression coverage when geometry or interaction is visual.

## Mandatory structural rule

`micro → small → medium → large → hero` must be monotonic for radius and border capacity. Resting elevation is 0 (`--strata-elevation-*` always resolves to `none`); separation comes from hairlines, whitespace and tonal surfaces — never a resting `box-shadow`. Floating layers alone may use `--strata-shadow-popover|modal`.

A component may choose `border: 0` for a particular variant, but it may not use a structural treatment heavier than its declared size.

## UX semantics

Variant, color, size and type are independent axes — see `COMPONENT-UX-CONTRACT.md` for the authoritative rules on variant roles, semantic color, interaction states, icons and catalog demos.

## Navigation

Selected navigation is communicated with color, typography and/or surface change. Do not add a decorative selected border.

## Icons

Use `iconify-icon` directly. `@iconify-json/carbon` is the only allowed collection. Do not introduce a second icon library or a STRATA icon registry unless an RFC is approved.

## Form association

All STRATA form controls (`strata-text-field`, `strata-textarea`, `strata-search-field`, `strata-number-field`, `strata-date-field`, `strata-select`, `strata-checkbox`, `strata-radio`, `strata-radio-group`, `strata-switch`, `strata-slider`, `strata-file-upload`) and `strata-button` are form-associated custom elements (`static formAssociated = true` with `ElementInternals`):

1. **Form submission (`FormData`)**: enabled controls with a `name` call `internals.setFormValue(...)` (`FormData` for `strata-file-upload`, `"on"` or `value` when checked for `Checkbox`/`Switch`/`Radio`, omitted when unchecked or disabled).
2. **Constraint validation**: controls call `internals.setValidity(...)` for native constraints (`required`, `pattern`, `minlength`/`maxlength`, `min`/`max`/`step`, `type` where applicable) and expose `form`, `validity`, `validationMessage`, `willValidate`, `checkValidity()`, `reportValidity()`, and `setCustomValidity()`.
3. **Validation UI**: invalid reported states (via `reportValidity()`, form submission, or explicit `error`/`errorMessage`) render the message inside a `role="alert"` zone with `carbon:error`, setting `aria-invalid="true"` and `aria-describedby`.
4. **Lifecycle callbacks**: every control implements `formResetCallback()`, `formDisabledCallback()`, and `formStateRestoreCallback()`.
5. **Submit/Reset actions**: `strata-button` with `type="submit"` validates and submits its associated `<form>` via `form.requestSubmit(submitter)` (preserving `submitter`, `name`/`value`, `formaction`, `formmethod`, and `formnovalidate`, while preventing double submission); `type="reset"` calls `form.reset()`; `type="button"` never submits; `disabled` and `loading` block both. With any `confirm-title`/`confirm-message`/`confirm-label` attribute present, a submit click first opens an accessible `strata-modal` (focus trap, Escape cancels, focus returns to the button) and only the modal's confirm button continues with `requestSubmit` — no `window.confirm`.
6. **SSR table markup**: `strata-data-table` slots a server-rendered light-DOM `<table>` when present (it wins over `columns`/`rows`/`footer`/`caption`); without JS it is a normal styled table. Variant attributes (`size`, `striped`, `hover`, `divider`, `vertical-align`, `responsive`) style both the slotted and prop-rendered paths; stacked layouts label cells via `data-label`.

## Internal text localization (i18n)

All user-visible internal strings (default `label`/`aria-label`/`title`, validation messages, overlay dismissals) resolve through the built-in STRATA i18n dictionary — never hardcoded English literals in templates.

- **Resolution order:** explicit host attribute/property → dictionary for the element's `lang` → built-in `en` → the message key.
- **Language:** the nearest `lang` attribute on the element or an ancestor wins, then `document.documentElement.lang`; region subtags reduce to their primary subtag (`es-MX` → `es`). Unknown languages fall back to `en`.
- **Built-in dictionaries:** `en` and `es` ship inside `@strata-design-system/core` (`src/i18n.ts`); there is no async loading or `fetch`.
- **Extension:** `registerStrataI18n(lang, partial)` merges host strings over the built-ins.
- **Guards:** `packages/components/test/i18n-literals.test.ts` fails on new hardcoded literals; `test/i18n.test.ts` covers `es`/`en` resolution and attribute precedence.
- **Behavior change:** several `label`-family properties now default to `""` and resolve their previous English text through the dictionary at render time; hosts that set the attribute/property are unaffected.

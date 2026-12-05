---
"@strata-design-system/tokens": minor
"@strata-design-system/core": minor
"@strata-design-system/components": minor
"@strata-design-system/prose": minor
---

Add native HTML form association (`formAssociated = true` and `ElementInternals`) across all eleven form controls (`TextField`, `SearchField`, `NumberField`, `DateField`, `Select`, `Checkbox`, `Radio`, `RadioGroup`, `Switch`, `Slider`, `FileUpload`) and `strata-button` (`type="submit|reset"` via `form.requestSubmit(submitter)` / `form.reset()`). (`strata-textarea` arrived later, see `ssr-form-components`.)

- Form controls now participate in `FormData` (including `FormData` file entries for `FileUpload`), expose `form`, `validity`, `validationMessage`, `willValidate`, `checkValidity()`, `reportValidity()`, and `setCustomValidity()`, implement `formResetCallback`, `formDisabledCallback`, and `formStateRestoreCallback`, and render native constraint validation errors in their accessible `role="alert"` error zone.
- `strata-button` adds `name`, `value`, `form`, `formaction`, `formmethod`, `formenctype`, `formtarget`, and `formnovalidate`, submits or resets its associated `<form>` without double-submitting, and blocks submission when `disabled`, `loading`, or form-disabled.
- Fixed-group minor release: note that `strata-checkbox`, `strata-switch`, `strata-radio`, and `strata-radio-group` now enforce single-selection / reset defaults captured on connect.

---
"@strata-design-system/components": patch
"@strata-design-system/core": patch
---

Replace the native visual interfaces of `strata-date-field` and `strata-select` with custom STRATA controls. `strata-date-field` now opens a localized calendar popover (month/year navigation, min/max-disabled days, full keyboard support) instead of the browser date picker, and `strata-select` renders a combobox trigger with a listbox popup (arrow/Home/End/Enter/Space/Escape navigation, disabled-option skipping, Carbon checkmark for the selected option). Public APIs, `StrataFormController` form association, `YYYY-MM-DD` values and `strata-input`/`strata-change` events are unchanged. Core gains the new `field.chooseDate`, `date.*` and `control.select` i18n strings (en/es).

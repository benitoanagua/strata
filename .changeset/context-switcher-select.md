---
"@strata-design-system/components": patch
---

Refactor `strata-context-switcher` to compose `strata-select` instead of rendering a native `<select>`: the context picker now uses the shared popup, keyboard navigation, form value handling and combobox/listbox accessibility of Select. The public contract (`label`, `value`, `name`, `options` with `label`/`value`/`disabled`, and the `strata-change` event with `{ value }`) is unchanged; Select's `strata-input` event now also bubbles through the switcher.

---
"@strata-design-system/core": patch
"@strata-design-system/components": patch
---

`strata-search-field` replaces the browser-native search cancel control with
a STRATA clear button (`carbon:close`, `type="button"`, localized
`field.clearSearch` aria-label). The button appears only when the field has a
value; activating it clears the value, syncs form-associated state and
validation, emits `strata-input` and `strata-change`, returns focus to the
input and never submits the parent form. WebKit search decorations
(`::-webkit-search-cancel-button` and friends) are suppressed via
`appearance: none`. New i18n key `field.clearSearch` (en/es) in core.

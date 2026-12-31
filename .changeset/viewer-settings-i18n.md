---
"@strata-design-system/components": patch
---

Localize `strata-viewer-settings` labels and option text through the built-in i18n dictionaries (`control.setting*` / `control.option*`) instead of hardcoded Spanish defaults and raw option values, so the control renders "Theme"/"dark" under `lang="en"` and "Tema"/"oscuro" under `lang="es"`. Custom `*Label` properties still win.

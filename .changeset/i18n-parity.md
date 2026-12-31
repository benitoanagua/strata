---
"@strata-design-system/components": patch
"@strata-design-system/core": patch
---

Se añaden claves traducidas (`field.clear`, `control.openCalendar`, `control.previousMonth`, `control.nextMonth`, `control.today`, `field.datePlaceholder`, `control.select`) al diccionario `es` y se añade una prueba de paridad `en`/`es` que falla si falta una clave en `es`. FileUpload y todos los componentes usan ahora el idioma resuelto (`lang`).

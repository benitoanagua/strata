---
"@strata/catalog": patch
---

`strata-catalog`: implement all Knowledge Workspace screens with functional navigation.

The Workspace scenario now includes all seven navigable sections: Resumen,
Base de conocimiento, Propuestas, Biblioteca de activos, Fuentes y
procedencia, Auditoría and Configuración. Each section opens from the
sidebar, shows its own content, and allows returning to the resumen.
Navigation highlights the active section and closes the mobile drawer
after selecting a section.

Demo data was extended with proposals (states: Borrador, Pendiente, En
revisión, Aprobada, Rechazada; priorities: Baja, Media, Alta) and audit
events (usuario, acción, elemento, tipo, fecha, hora). All screens use
STRATA public components exclusively: strata-app-shell, strata-menu,
strata-menu-item, strata-button, strata-badge, strata-avatar,
strata-search-field, strata-select, strata-checkbox, strata-empty-state,
strata-modal and strata-article-row-style lists. All styles use STRATA
semantic tokens; no arbitrary colors or primitive scales.

Verified with unit tests (70 catalog, 1717 components), typecheck, lint,
build and Gallery visual tests (20/20, light + dark).

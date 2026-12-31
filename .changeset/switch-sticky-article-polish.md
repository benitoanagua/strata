---
"@strata-design-system/components": patch
---

`strata-switch` adopta la silueta convencional de un toggle: pista píldora de 44×24 px con thumb circular de 18 px (antes un cuadrado de 20 px con radio medio que apenas se desplazaba). Estado OFF: pista `border-subtle` con knob claro (`overlay-foreground`, constante en ambos temas); ON: pista `action-primary`/`action-hover` con knob `action-foreground`. Hover, `:active` (respuesta breve con `scale`), `focus-visible`, disabled y `prefers-reduced-motion` redefinidos. El `label` ahora se muestra visiblemente junto a la pista (patrón de `strata-checkbox`) y acepta contenido slotted; sigue siendo el nombre accesible del `role="switch"`.

`strata-sticky` ya no falla en DOMs sin `window.matchMedia` (entornos de test y webviews antiguos): la consulta `min-width` se omite de forma defensiva.

`strata-page-layout` detecta un `strata-sticky` asignado a `aside-start` y estira ese rail a toda la altura de la fila (`data-sticky-start`): el posicionamiento sticky está limitado por el bloque contenedor y un rail de altura automática no dejaba recorrido al elemento fijado. Los rails sin `strata-sticky` conservan su tamaño compacto.

`strata-article-nav` suaviza el hover con una transición de `background` según los tokens de motion.

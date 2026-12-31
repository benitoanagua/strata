---
"@strata-design-system/components": patch
"@strata-design-system/core": patch
---

`strata-card`: la región `media` ahora es estrictamente opcional y reactiva — sin contenido asignado no se renderiza ningún contenedor, altura ni placeholder; con media presente se distinguen los estados `loading`, `ready` y `error`, y una imagen que falla muestra un fallback controlado (icono + texto traducido) que nunca aparece en tarjetas sin media. Nueva propiedad `media-ratio` para fijar la proporción del marco (`cover`); `auto` conserva la proporción intrínseca. Las orientaciones (`vertical`, `horizontal`, `horizontal-reverse`, `media-bottom`) se reescribieron con orden explícito y `::slotted`, los medios horizontales recortan a la altura del contenido mediante posicionamiento absoluto e `object-fit: cover`, y el colapso a vertical usa container queries a 40 rem. La variante `elevated` usa el tono `surface-raised` en lugar de sombra (las superficies en reposo no proyectan sombra) y el media hereda radios escalados por `size`. Se añade la clave i18n `card.mediaUnavailable` (en/es) y el icono `carbon:image` al catálogo permitido.

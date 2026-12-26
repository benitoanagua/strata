---
"@strata-design-system/components": patch
---

`strata-heading-anchors` deja de ser un componente público independiente. Su capacidad (generación de IDs de encabezado y anclajes permanentes `#`) se integra de forma transversal en `strata-prose`, que ahora aplica anclajes a los encabezados de su contenido automáticamente. La generación de IDs sigue siendo una única utilidad interna (`collectHeadings` / `applyHeadingAnchors`) compartida por `strata-toc`, `strata-prose` y el sistema editorial. Se eliminan las exportaciones públicas, el registro de catálogo y el componente `strata-heading-anchors`.

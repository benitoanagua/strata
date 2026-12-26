# STRATA Iteración 3 — Inspección visual manual (borrador)

## Estado inicial (ac1a577)

- Rama `improvements`, HEAD `ac1a577`, árbol limpio, sincronizado con `origin/improvements`.
- `pnpm audit` (tooling): token-validator, design-rules, icon-rules → PASS.
- `typecheck`: PASS.

## Diagnóstico visual inicial

### Hallazgos corregidos (antes → después)

| Elemento                         | Antes                                                 | Después                                                                                                                                                   | Justificación                                                            |
| -------------------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `strata-provenance` marcadores   | círculo único, color-only                             | forma diferenciada por relación (origen círculo mayor; contrastado rectángulo redondeado; derivado diamante; adjunto cuadrado) + chip de relación tintado | doble código (forma+color), legible en escala de grises, jerarquía clara |
| `strata-provenance` relación     | texto secundario sin fondo                            | chip `strata-relation-chip` con fondo `--_tint` e ink `--_ink`                                                                                            | identidad cromática moderada, acompañante no dominante                   |
| `.gallery .ph` / `.scenario .ph` | `surface-hover` (teal) estático                       | `surface-subtle` (sand)                                                                                                                                   | §3.1: no usar surfaceHover como superficie estática                      |
| `.element-tag`                   | `surface-hover` (teal) estático                       | `surface-subtle` (sand)                                                                                                                                   | idem                                                                     |
| Kanban `.priority` chip          | `surface-hover` (teal) estático                       | `surface-subtle` (sand)                                                                                                                                   | idem                                                                     |
| Kanban `.kanban-status` borde    | 2px `border-strong`                                   | 1px `border-strong`                                                                                                                                       | §1: bordes 0/0.5/1px                                                     |
| `--strata-color-text-tertiary`   | usado en 3 sitios (styles.css ×2, WikiArticle.svelte) | `text-secondary` (token definido)                                                                                                                         | token inexistente → deuda técnica eliminada                              |

### Contraste de chip de relación (verificado matemáticamente)

- light: blue 6.30, green 6.15, violet 6.52, orange 6.01 (tinta sobre tinte) → superan 4.5:1 WCAG AA
- dark: todos > 7.3 → superan 4.5:1

### Técnica pendiente (documentada como deuda)

- `iconSize` / `icon` duplicado en tokens.json: `iconSize` no tiene consumidores en componentes; `icon` sí (`--strata-icon-medium` en Share). No se tocó el contrato de tokens para evitar regresiones; queda como deuda técnica.
- `picsum.photos` en `componentRegistry.ts` (card/tile feature_image): flake externo confirmado; fuera de alcance de esta iteración; se documenta como deuda sin modificar para evitar regresiones.

## Escenarios revisados (seis)

1. workspace (Espacio de conocimiento)
2. editorial-article (Artículo editorial)
3. wiki-article (Artículo wiki)
4. social (Interacción social)
5. data (Componentes de datos)
6. sortable-kanban (Flujo Kanban)

Light/Dark y responsive revisados por escenario. Los tratamientos cromáticos se mantienen en Sand para superficies y Teal solo para interacción/selección/enlaces.

## Tests ejecutados

- `test:a11y`: 4/4 PASS (cabecera axe violations críticas)
- `test:visual`: en ejecución al momento de esta nota (562 tests)
- `typecheck`: PASS
- `format`: PASS (prettier)

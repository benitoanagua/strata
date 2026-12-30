import { css } from "lit";

/**
 * Estructura compartida de lista cronológica (timeline).
 *
 * La utilizan `strata-timeline` (acontecimientos genéricos) y la composición
 * de Timeline con `strata-audit-event` (historiales de auditoría). Cada
 * componente aporta su propio contenido de ítem; esta hoja solo provee el
 * contenedor `ol`, los `li`, el marcador y la línea de continuidad, para no
 * duplicar estructura ni estilos entre componentes.
 *
 * Los marcadores aceptan personalización mediante variables:
 *   --strata-timeline-marker-size   tamaño del marcador (default 9px)
 *   --strata-timeline-marker-color  color de fondo del marcador
 */
export const timelineListStyles = css`
  ol {
    display: grid;
    list-style: none;
    margin: 0;
    padding: 0;
  }
  li {
    display: grid;
    grid-template-columns: var(--strata-timeline-marker-size, 9px) minmax(
        0,
        1fr
      );
    gap: var(--strata-space-3);
    padding: 0 0 var(--strata-space-3);
    position: relative;
  }
  li:last-child {
    padding-bottom: 0;
    border-bottom: 0;
  }
  li:last-child::after {
    content: none;
  }
  /* Línea de continuidad temporal entre eventos. Se centra sobre el
     marcador usando la columna Grid como única referencia geométrica:
     el eje de la línea está en el centro de la primera columna,
     que tiene el mismo ancho que el marcador. */
  li::after {
    content: "";
    position: absolute;
    inset-inline-start: calc(var(--strata-timeline-marker-size, 9px) / 2);
    top: calc(var(--strata-timeline-marker-size, 9px) / 2 + 5px);
    bottom: 0;
    width: 1px;
    background: var(--strata-color-border-subtle);
    z-index: 0;
  }
  /* Marcador del acontecimiento: círculo perfecto, inalterable por grid,
     flexbox, line-height o contenido. Se sitúa en la primera columna
     Grid sin márgenes horizontales; el eje del marcador y el de la línea
     comparten exactamente la misma posición horizontal. */
  .marker {
    display: block;
    width: var(--strata-timeline-marker-size, 9px);
    height: var(--strata-timeline-marker-size, 9px);
    aspect-ratio: 1 / 1;
    margin: 5px 0 0 0;
    border-radius: 50%;
    background: var(
      --strata-timeline-marker-color,
      var(--strata-color-action-primary)
    );
    box-sizing: border-box;
    flex-shrink: 0;
    z-index: 1;
  }
  /* Contenedor del contenido del ítem. */
  .timeline-content {
    min-width: 0;
    padding-bottom: var(--strata-space-3);
    border-bottom: var(--strata-border-small) solid
      var(--strata-color-border-subtle);
  }
`;

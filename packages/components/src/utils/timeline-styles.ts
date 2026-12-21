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
    grid-template-columns: 16px minmax(0, 1fr);
    gap: 10px;
    padding: 0 0 16px 4px;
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
     marcador (3px de margen izquierdo + la mitad del tamaño del marcador). */
  li::after {
    content: "";
    position: absolute;
    left: calc(3px + var(--strata-timeline-marker-size, 9px) / 2);
    top: calc(var(--strata-timeline-marker-size, 9px) / 2 + 5px);
    bottom: 0;
    width: 1px;
    background: var(--strata-color-border-subtle);
  }
  /* Marcador del acontecimiento: círculo perfecto, inalterable por grid,
     flexbox, line-height o contenido. */
  .marker {
    display: block;
    width: var(--strata-timeline-marker-size, 9px);
    height: var(--strata-timeline-marker-size, 9px);
    aspect-ratio: 1;
    margin: 5px 0 0 3px;
    border-radius: 50%;
    background: var(
      --strata-timeline-marker-color,
      var(--strata-color-action-primary)
    );
    box-sizing: border-box;
    flex-shrink: 0;
  }
  /* Contenedor del contenido del ítem. */
  .timeline-content {
    min-width: 0;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--strata-color-border-subtle);
  }
`;

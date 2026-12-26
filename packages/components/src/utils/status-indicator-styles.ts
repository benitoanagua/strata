import { css } from "lit";

/**
 * StatusIndicator — única primitiva geométrica de estado de STRATA.
 *
 * Representa exclusivamente los cuatro estados semánticos y nada más:
 *
 * | data-status | geometría  | significado |
 * |-------------|------------|-------------|
 * | warning     | triángulo  | advertencia |
 * | error       | cuadrado   | error       |
 * | success     | círculo    | éxito       |
 * | info        | rombo      | información |
 *
 * Reglas:
 * - Geometría pura CSS: `clip-path`/`border-radius`, sin SVG, iconos,
 *   fuentes ni JavaScript.
 * - Todas las formas comparten la misma caja (`--strata-status-indicator-size`,
 *   8px por defecto); `clip-path` inscribe cada silueta para que las
 *   dimensiones ópticas sean idénticas — un cuadrado rotado 45° sobresaldría
 *   de su caja y se leería ~40% más grande que el círculo.
 * - El color es `currentColor`: cada contexto aporta su tinta semántica
 *   (on-solid ink dentro de un badge sólido, `status*`/`feedback-accent`
 *   sobre superficies), así el indicador siempre contrasta con su fondo
 *   sin duplicar lógica de color.
 * - Es decorativo por contrato: el consumidor lo marca `aria-hidden` y el
 *   estado se comunica con texto. Nunca usar para taxonomía/hue.
 */
export const statusIndicatorStyles = css`
  .strata-status-indicator {
    --_si-size: var(--strata-status-indicator-size, 8px);
    display: inline-block;
    flex: none;
    width: var(--_si-size);
    height: var(--_si-size);
    aspect-ratio: 1 / 1;
    box-sizing: border-box;
    background: currentColor;
  }
  .strata-status-indicator[data-status="success"] {
    border-radius: 50%;
  }
  /* Cuadrado con esquinas discretamente redondeadas (radius-small = 2px). */
  .strata-status-indicator[data-status="error"] {
    border-radius: var(--strata-radius-small);
  }
  .strata-status-indicator[data-status="warning"] {
    clip-path: polygon(50% 0%, 100% 100%, 0% 100%);
  }
  /* Rombo inscrito en la misma caja (misma técnica que Provenance). */
  .strata-status-indicator[data-status="info"] {
    clip-path: polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%);
  }
`;

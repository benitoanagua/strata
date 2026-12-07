/**
 * Positions a floating panel relative to a trigger element.
 *
 * The panel is rendered with `position: fixed` (top layer friendly) so it is
 * never clipped by an ancestor `overflow: hidden`. It returns the `left` /
 * `top` offsets plus a `placement` hint (`below` | `above`) after applying:
 *   - flip: if there is not enough room below the trigger, move above it;
 *   - clamp: keep the panel inside the viewport (with a small gutter).
 *
 * All measures are in pixels.
 */
export interface PlacementResult {
  left: number;
  top: number;
  placement: "below" | "above";
}

const GUTTER = 8;

export function positionPanel({
  trigger,
  panel,
  prefer = "below",
}: {
  trigger: HTMLElement;
  panel: HTMLElement;
  prefer?: "below" | "above";
}): PlacementResult {
  const triggerRect = trigger.getBoundingClientRect();
  const panelRect = panel.getBoundingClientRect();
  const viewportWidth = document.documentElement.clientWidth;
  const viewportHeight = document.documentElement.clientHeight;

  const belowTop = triggerRect.bottom + GUTTER;
  const aboveTop = triggerRect.top - panelRect.height - GUTTER;

  let placement = prefer;
  let top = prefer === "below" ? belowTop : aboveTop;

  // Flip when the preferred side does not fit but the opposite does.
  if (placement === "below") {
    if (belowTop + panelRect.height > viewportHeight && aboveTop >= GUTTER) {
      placement = "above";
      top = aboveTop;
    }
  } else {
    if (aboveTop < GUTTER && belowTop + panelRect.height <= viewportHeight) {
      placement = "below";
      top = belowTop;
    }
  }

  // Clamp vertically to the viewport.
  if (top < GUTTER) top = GUTTER;
  if (top + panelRect.height > viewportHeight - GUTTER) {
    top = viewportHeight - panelRect.height - GUTTER;
  }

  // Center horizontally on the trigger, clamped to the viewport.
  let left = triggerRect.left + triggerRect.width / 2 - panelRect.width / 2;
  if (left < GUTTER) left = GUTTER;
  if (left + panelRect.width > viewportWidth - GUTTER) {
    left = viewportWidth - panelRect.width - GUTTER;
  }

  // El panel vive en document.body (fuera del shadow DOM), por lo que el
  // posicionamiento y el modo fixed deben aplicarse en línea.
  panel.style.position = "fixed";
  panel.style.left = `${left}px`;
  panel.style.top = `${top}px`;

  return { left, top, placement };
}

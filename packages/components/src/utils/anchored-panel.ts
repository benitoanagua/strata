/**
 * Shared positioning for panels anchored to a trigger (select popups, date
 * pickers, popovers). The panel uses `position: fixed` so ancestor `overflow`
 * containers cannot clip it; coordinates come from the anchor's viewport rect
 * and are recomputed on scroll/resize while open.
 */

export interface AnchorRect {
  top: number;
  right: number;
  bottom: number;
  left: number;
  width: number;
  height: number;
}

export interface PositionAnchoredPanelOptions {
  /** Gap between the anchor and the panel, in px. Default 4. */
  gap?: number;
  /** Minimum distance from the viewport edges, in px. Default 8. */
  margin?: number;
  /** Explicit panel width; defaults to the panel's own width. */
  width?: number;
  /** Horizontal alignment of the panel against the anchor. Default "start". */
  align?: "start" | "center" | "end";
  /** Preferred side of the anchor; flips when space is insufficient. */
  side?: "below" | "above";
  /** Height estimate used for flip decisions before layout (offsetHeight 0). */
  fallbackHeight?: number;
  /** Also write the resolved width to `panel.style.width` (match-trigger panels). */
  applyWidth?: boolean;
}

const OPPOSITE_ALIGN = {
  start: "end",
  end: "start",
  center: "center",
} as const;

function alignedLeft(
  anchor: AnchorRect,
  width: number,
  align: "start" | "center" | "end",
): number {
  if (align === "end") return anchor.right - width;
  if (align === "center") return anchor.left + (anchor.width - width) / 2;
  return anchor.left;
}

function fitsHorizontally(
  left: number,
  width: number,
  viewportWidth: number,
  margin: number,
): boolean {
  return left >= margin && left + width <= viewportWidth - margin;
}

/**
 * Position `panel` (already `position: fixed` at top/left 0) relative to
 * `anchor`'s viewport rect. Writes `style.top`/`style.left` via CSSOM — not a
 * style attribute — because strict CSP without `style-src-attr 'unsafe-inline'`
 * blocks inline style attributes.
 */
export function positionAnchoredPanel(
  anchor: AnchorRect,
  panel: HTMLElement,
  options: PositionAnchoredPanelOptions = {},
): void {
  if (typeof window === "undefined") return;
  const gap = options.gap ?? 4;
  const margin = options.margin ?? 8;
  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const width = Math.max(0, options.width ?? panel.offsetWidth);
  const height = panel.offsetHeight || options.fallbackHeight || 0;
  const align = options.align ?? "start";

  let left = alignedLeft(anchor, width, align);
  if (!fitsHorizontally(left, width, viewportWidth, margin)) {
    const flipped = alignedLeft(anchor, width, OPPOSITE_ALIGN[align]);
    if (fitsHorizontally(flipped, width, viewportWidth, margin)) {
      left = flipped;
    }
  }
  const maxLeft = Math.max(margin, viewportWidth - width - margin);
  left = Math.min(Math.max(left, margin), maxLeft);

  const spaceBelow = viewportHeight - anchor.bottom - gap;
  const spaceAbove = anchor.top - gap;
  let top =
    options.side === "above"
      ? anchor.top - height - gap
      : options.side === "below"
        ? anchor.bottom + gap
        : spaceBelow < height && spaceAbove > spaceBelow
          ? anchor.top - height - gap
          : anchor.bottom + gap;
  top = Math.max(margin, top);

  panel.style.top = `${top}px`;
  panel.style.left = `${left}px`;
  if (options.applyWidth) panel.style.width = `${width}px`;
}

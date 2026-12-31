import { css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import {
  disposeFloating,
  floatingLayer,
  floatingLayerRoot,
  renderFloating,
} from "../../utils/floating-layer.js";

export type StrataTooltipSide = "top" | "bottom" | "left" | "right";
export type StrataTooltipAlign = "start" | "center" | "end";

/** Gap between the trigger rect and the bubble, in px. */
const GAP = 6;
/** Minimum distance the bubble keeps from the viewport edges, in px. */
const VIEWPORT_MARGIN = 8;
/** Hide delay after the pointer/focus leaves; short so chains feel snappy. */
const HIDE_DELAY = 100;

/**
 * `strata-tooltip` — compact capsule hint anchored to its slotted trigger.
 *
 * The bubble renders in a body-level floating layer (see
 * `utils/floating-layer.ts`), so ancestor `overflow`, `transform` or
 * `contain` boxes can never clip or trap it while it stays glued to the
 * trigger's viewport rect. It flips to the opposite side when the preferred
 * one lacks room and is clamped inside the viewport.
 */
@customElement("strata-tooltip")
export class StrataTooltip extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: inline-flex;
      }
      .strata-tooltip {
        position: relative;
        display: inline-flex;
      }
      .strata-tooltip__bubble {
        position: fixed;
        top: 0;
        left: 0;
        z-index: var(--strata-z-popover);
        /* Click-through: the hint never intercepts pointer input. */
        pointer-events: none;
        box-sizing: border-box;
        width: max-content;
        max-width: min(16rem, calc(100vw - 16px));
        padding: 3px 10px;
        border-radius: 9999px;
        background: var(--strata-color-overlay);
        color: var(--strata-color-overlay-foreground);
        font: var(--strata-type-label-small) var(--strata-font-sans);
        text-align: center;
        white-space: normal;
        opacity: 0;
        transform: translateY(3px);
        transition:
          opacity var(--strata-motion-fast) var(--strata-ease-standard),
          transform var(--strata-motion-fast) var(--strata-ease-standard);
      }
      .strata-tooltip__bubble[data-open="true"] {
        opacity: 1;
        transform: none;
      }
      @media (prefers-reduced-motion: reduce) {
        .strata-tooltip__bubble {
          transition: none;
        }
      }
    `,
  ];

  /** Tooltip text content */
  @property() text = "";

  /** Preferred side: top, bottom, left or right (flips when needed) */
  @property({ type: String }) position: StrataTooltipSide = "top";

  /** Alignment along the trigger edge */
  @property({ type: String }) align: StrataTooltipAlign = "center";

  /** Delay before the bubble appears, in ms */
  @property({ type: Number }) delay = 150;

  @state() private visible = false;

  private showTimer: number | undefined;
  private hideTimer: number | undefined;
  private bubbleEl: HTMLElement | null = null;
  private layerRendered = false;

  private syncPositionListeners() {
    if (typeof window === "undefined") return;
    if (this.visible) {
      window.addEventListener("scroll", this.boundReposition, true);
      window.addEventListener("resize", this.boundReposition);
    } else {
      window.removeEventListener("scroll", this.boundReposition, true);
      window.removeEventListener("resize", this.boundReposition);
    }
  }

  private readonly boundReposition = () => this.positionBubble();

  override disconnectedCallback() {
    window.clearTimeout(this.showTimer);
    window.clearTimeout(this.hideTimer);
    this.showTimer = undefined;
    this.hideTimer = undefined;
    this.syncPositionListeners();
    disposeFloating(this);
    super.disconnectedCallback();
  }

  private show = () => {
    window.clearTimeout(this.hideTimer);
    this.hideTimer = undefined;
    if (this.visible || this.showTimer !== undefined) return;
    this.showTimer = window.setTimeout(
      () => {
        this.showTimer = undefined;
        this.visible = true;
        this.syncPositionListeners();
        this.updateBubble();
      },
      Math.max(0, this.delay),
    );
  };

  private hide = () => {
    window.clearTimeout(this.showTimer);
    this.showTimer = undefined;
    if (this.hideTimer !== undefined) return;
    this.hideTimer = window.setTimeout(() => {
      this.hideTimer = undefined;
      this.visible = false;
      this.syncPositionListeners();
      this.updateBubble();
    }, HIDE_DELAY);
  };

  private handleKeydown = (event: KeyboardEvent) => {
    if (event.key === "Escape" && this.visible) {
      event.stopPropagation();
      this.hide();
    }
  };

  /** (Re)renders the bubble into the floating layer and repositions it. */
  private updateBubble() {
    if (typeof document === "undefined") return;
    if (!this.layerRendered && !this.visible) return;
    this.layerRendered = true;
    const root =
      floatingLayerRoot(this) ?? floatingLayer(this, tooltipCss()).host;
    renderFloating(this, tooltipCss(), this.bubbleTemplate());
    this.bubbleEl = root.querySelector<HTMLElement>(".strata-tooltip__bubble");
    if (this.visible) this.positionBubble();
  }

  protected override updated() {
    if (this.layerRendered) this.updateBubble();
  }

  private bubbleTemplate() {
    return html`
      <div
        class="strata-tooltip__bubble"
        role="tooltip"
        aria-hidden=${this.visible ? "false" : "true"}
        data-open=${this.visible ? "true" : nothing}
      >
        ${this.text}
      </div>
    `;
  }

  /** Viewport rect of the slotted trigger inside this component's shadow. */
  private triggerRect(): DOMRect | null {
    const trigger = this.renderRoot.querySelector(".strata-tooltip");
    return trigger?.getBoundingClientRect() ?? null;
  }

  /**
   * Places the bubble against the trigger rect: preferred `position` side,
   * flipped when it lacks room, `align` along that edge, and finally clamped
   * inside the viewport margins.
   */
  private positionBubble() {
    const bubble = this.bubbleEl;
    const rect = this.triggerRect();
    if (!bubble || !rect || !this.visible) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const bw = bubble.offsetWidth;
    const bh = bubble.offsetHeight;
    if (!bw || !bh) return;

    const space = {
      top: rect.top - GAP - VIEWPORT_MARGIN,
      bottom: vh - rect.bottom - GAP - VIEWPORT_MARGIN,
      left: rect.left - GAP - VIEWPORT_MARGIN,
      right: vw - rect.right - GAP - VIEWPORT_MARGIN,
    };

    let side = this.position;
    const opposite: Record<StrataTooltipSide, StrataTooltipSide> = {
      top: "bottom",
      bottom: "top",
      left: "right",
      right: "left",
    };
    const need = side === "top" || side === "bottom" ? bh : bw;
    const have = space[side];
    const oppositeHave = space[opposite[side]];
    if (have < need && oppositeHave > have) side = opposite[side];

    const clamp = (value: number, viewport: number, box: number) =>
      Math.min(
        Math.max(value, VIEWPORT_MARGIN),
        Math.max(VIEWPORT_MARGIN, viewport - box - VIEWPORT_MARGIN),
      );

    let x = 0;
    let y = 0;
    if (side === "top" || side === "bottom") {
      const aligned =
        this.align === "start"
          ? rect.left
          : this.align === "end"
            ? rect.right - bw
            : rect.left + (rect.width - bw) / 2;
      x = clamp(aligned, vw, bw);
      y = side === "top" ? rect.top - bh - GAP : rect.bottom + GAP;
      y = clamp(y, vh, bh);
    } else {
      const aligned =
        this.align === "start"
          ? rect.top
          : this.align === "end"
            ? rect.bottom - bh
            : rect.top + (rect.height - bh) / 2;
      y = clamp(aligned, vh, bh);
      x = side === "left" ? rect.left - bw - GAP : rect.right + GAP;
      x = clamp(x, vw, bw);
    }

    // CSSOM writes: strict CSP blocks inline style attributes.
    bubble.style.left = `${x}px`;
    bubble.style.top = `${y}px`;
    bubble.dataset.side = side;
  }

  render() {
    return html`
      <span
        class="strata-tooltip"
        @mouseenter=${this.show}
        @mouseleave=${this.hide}
        @focusin=${this.show}
        @focusout=${this.hide}
        @keydown=${this.handleKeydown}
      >
        <slot></slot>
      </span>
    `;
  }
}

/**
 * Stylesheet adopted by the body's floating layer. Only the component's own
 * css block is shared document-wide — `strataComponentStyles` carries global
 * resets that must never leak out of the shadow root.
 */
function tooltipCss(): string {
  return (StrataTooltip.styles as unknown as Array<{ cssText?: string }>)
    .filter((style) => (style as unknown) !== strataComponentStyles)
    .map((style) => style.cssText ?? "")
    .join("\n");
}

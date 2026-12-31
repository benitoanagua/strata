import { css, html, nothing } from "lit";
import { customElement, property, query } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { focusRingStyles } from "../../utils/interaction-styles.js";
import { createUniqueId } from "../../utils/formAssociated.js";
import {
  composedContains,
  deepActiveElement,
  isTopOverlay,
  pushOverlay,
  removeOverlay,
} from "../../utils/overlay.js";
import { positionAnchoredPanel } from "../../utils/anchored-panel.js";
import { floatingLayerOwnsEvent } from "../../utils/floating-layer.js";
import { emitStrataEvent } from "../../events.js";

/**
 * Floating content associated with an optional trigger. Opens by click or
 * hover/focus, and can also be controlled through the `open` property.
 *
 * The panel uses `position: fixed` and is repositioned from the trigger's
 * viewport rect, so ancestor `overflow` containers cannot clip it. It prefers
 * to open below the trigger, end-aligned, and flips above or shifts
 * horizontally when the viewport lacks room.
 */
@customElement("strata-popover")
export class StrataPopover extends StrataElement {
  static styles = [
    strataComponentStyles,
    focusRingStyles,
    css`
      :host {
        display: inline-block;
      }
      .strata-popover-anchor {
        position: relative;
        display: inline-block;
      }
      .strata-popover {
        position: fixed;
        top: 0;
        left: 0;
        z-index: var(--strata-z-popover);
        width: max-content;
        min-width: 220px;
        max-width: min(360px, calc(100vw - 16px));
        max-height: min(480px, calc(100vh - 16px));
        overflow-y: auto;
        border: 1px solid var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-medium);
        background: var(--strata-color-surface-raised);
        box-shadow: var(--strata-shadow-popover);
        animation: strata-popover-in var(--strata-motion-normal)
          var(--strata-ease-enter);
      }
      .strata-popover[hidden] {
        display: none;
      }
      @keyframes strata-popover-in {
        from {
          opacity: 0;
          transform: translateY(-4px);
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .strata-popover {
          animation: none;
        }
      }
      .strata-popover__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--strata-space-3);
        padding: var(--strata-space-3) var(--strata-space-4);
        border-bottom: 1px solid var(--strata-color-border-subtle);
      }
      .strata-popover__body {
        padding: var(--strata-space-4);
      }
      .strata-popover__trigger {
        min-height: 36px;
        padding: var(--strata-space-2) var(--strata-space-3);
        border: 1px solid var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-small);
        background: var(--strata-color-surface-page);
        color: var(--strata-color-text-primary);
        font: var(--strata-type-label-medium) var(--strata-font-sans);
      }
      .strata-popover__trigger:hover {
        background: var(--strata-color-surface-hover);
      }
    `,
  ];

  @property({ type: Boolean, reflect: true }) open = false;
  private hoverCloseTimer: ReturnType<typeof setTimeout> | undefined;
  @property({ type: String }) label = "";
  @property({ type: String }) trigger: "click" | "hover" = "click";
  @property({ type: String, attribute: "trigger-label" }) triggerLabel = "";
  @property({ type: Boolean, attribute: "close-on-outside" }) closeOnOutside =
    true;
  /** Show an explicit close button in the header. Off by default: Escape,
   * outside click and trigger toggle are the conventional dismissals. */
  @property({ type: Boolean, reflect: true }) closable = false;

  @query(".strata-popover__trigger") private triggerEl?: HTMLButtonElement;
  @query(".strata-popover") private panelEl?: HTMLElement;

  private readonly panelId = createUniqueId("strata-popover-panel");
  private wasOpen = false;
  /** Prior ARIA values on a slotted trigger, restored on disconnect. */
  private mirroredTrigger: {
    element: HTMLElement;
    values: Record<string, string | null>;
  } | null = null;
  private boundReposition = () => this.reposition();
  private repositionFrame: number | undefined;

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener("pointerdown", this.handleOutside, true);
    document.addEventListener("keydown", this.handleKeydown);
  }

  disconnectedCallback() {
    document.removeEventListener("pointerdown", this.handleOutside, true);
    document.removeEventListener("keydown", this.handleKeydown);
    this.removeRepositionListeners();
    if (this.repositionFrame !== undefined) {
      cancelAnimationFrame(this.repositionFrame);
      this.repositionFrame = undefined;
    }
    removeOverlay(this);
    this.restoreTriggerAria();
    if (this.hoverCloseTimer) clearTimeout(this.hoverCloseTimer);
    super.disconnectedCallback();
  }

  /**
   * Mirror dialog semantics onto a slotted custom trigger. The default
   * trigger button already carries them in the template; consumer-provided
   * triggers cannot be reached by the shadow-root template, so the attributes
   * are applied to the assigned element and restored on disconnect.
   */
  private syncTriggerAria() {
    const slot = this.renderRoot.querySelector<HTMLSlotElement>(
      'slot[name="trigger"]',
    );
    const assigned = slot?.assignedElements({ flatten: true })[0];
    const trigger =
      assigned instanceof HTMLElement ? assigned : (this.triggerEl ?? null);
    if (!trigger || trigger === this.triggerEl) {
      this.restoreTriggerAria();
      return;
    }
    if (this.mirroredTrigger?.element !== trigger) {
      this.restoreTriggerAria();
      const values: Record<string, string | null> = {};
      for (const name of ["aria-haspopup", "aria-expanded", "aria-controls"]) {
        values[name] = trigger.getAttribute(name);
      }
      this.mirroredTrigger = { element: trigger, values };
    }
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-expanded", String(this.open));
    trigger.setAttribute("aria-controls", this.panelId);
  }

  private restoreTriggerAria() {
    const mirrored = this.mirroredTrigger;
    if (!mirrored) return;
    this.mirroredTrigger = null;
    for (const [name, value] of Object.entries(mirrored.values)) {
      if (value === null) mirrored.element.removeAttribute(name);
      else mirrored.element.setAttribute(name, value);
    }
  }

  protected updated(changed: Map<string, unknown>) {
    this.syncTriggerAria();
    if (changed.has("open")) {
      if (this.open) {
        // Register on the shared overlay stack while open so Escape only
        // reaches the topmost surface (a popover above a drawer/modal, or
        // vice versa), and track scroll/resize to keep the panel anchored.
        pushOverlay(this);
        this.addRepositionListeners();
        this.emitOpen();
      } else {
        removeOverlay(this);
        this.removeRepositionListeners();
        if (this.wasOpen) this.emitClose();
      }
      this.wasOpen = this.open;
    }
    if (this.open) {
      this.reposition();
      // The first measurement can run before surrounding layout settles
      // (fonts, sibling sections); re-check on the next frame.
      if (this.repositionFrame !== undefined)
        cancelAnimationFrame(this.repositionFrame);
      this.repositionFrame = requestAnimationFrame(() => {
        this.repositionFrame = undefined;
        if (this.open) this.reposition();
      });
    }
  }

  private addRepositionListeners() {
    if (typeof window === "undefined") return;
    window.addEventListener("scroll", this.boundReposition, true);
    window.addEventListener("resize", this.boundReposition);
  }

  private removeRepositionListeners() {
    if (typeof window === "undefined") return;
    window.removeEventListener("scroll", this.boundReposition, true);
    window.removeEventListener("resize", this.boundReposition);
  }

  private emitOpen() {
    emitStrataEvent(this, "popover-open");
  }

  private emitClose() {
    emitStrataEvent(this, "popover-close");
  }

  /** The element that opened the popover: slotted trigger or default button. */
  private triggerElement(): HTMLElement | null {
    const slot = this.renderRoot.querySelector<HTMLSlotElement>(
      'slot[name="trigger"]',
    );
    const assigned = slot?.assignedElements({ flatten: true })[0];
    if (assigned instanceof HTMLElement) return assigned;
    return this.triggerEl ?? null;
  }

  /**
   * The panel uses `position: fixed` so ancestor `overflow` containers cannot
   * clip it; coordinates come from the trigger's viewport rect and are
   * recomputed on scroll/resize while open.
   */
  private reposition() {
    const panel = this.panelEl;
    const trigger = this.triggerElement();
    if (!this.open || !panel || !trigger || typeof window === "undefined")
      return;
    positionAnchoredPanel(trigger.getBoundingClientRect(), panel, {
      gap: 8,
      margin: 8,
      align: "end",
    });
  }

  private toggle = () => {
    this.open = !this.open;
  };

  private handleOutside = (event: Event) => {
    if (!this.open || !this.closeOnOutside) return;
    // Portaled floating layers (select popups, tooltips) owned by content
    // inside this popover count as inside for outside-dismissal.
    const path = event.composedPath();
    if (!path.includes(this) && !floatingLayerOwnsEvent(event, this))
      this.open = false;
  };

  private handleKeydown = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !this.open || !isTopOverlay(this)) return;
    event.preventDefault();
    this.open = false;
    this.triggerElement()?.focus();
  };

  private isFocusWithin(): boolean {
    // Deepest focused node across shadow boundaries, compared on the
    // composed tree so focus inside slotted custom-element internals counts.
    return composedContains(this, deepActiveElement(this.ownerDocument));
  }

  private openOnHover = () => {
    if (this.trigger !== "hover") return;
    if (this.hoverCloseTimer) clearTimeout(this.hoverCloseTimer);
    this.open = true;
  };
  private closeOnHover = () => {
    if (this.trigger !== "hover") return;
    if (this.hoverCloseTimer) clearTimeout(this.hoverCloseTimer);
    this.hoverCloseTimer = setTimeout(() => {
      // Focus may have moved from the trigger into the panel (or hover may
      // still cover it): only close once neither applies.
      if (this.matches(":hover") || this.isFocusWithin()) return;
      this.open = false;
    }, 140);
  };

  render() {
    return html`<div
      class="strata-popover-anchor"
      @click=${this.trigger === "click" ? this.toggle : undefined}
      @mouseenter=${this.openOnHover}
      @mouseleave=${this.closeOnHover}
      @focusin=${this.openOnHover}
      @focusout=${this.closeOnHover}
    >
      <slot name="trigger">
        <button
          class="strata-popover__trigger"
          type="button"
          aria-haspopup="dialog"
          aria-expanded=${this.open}
          aria-controls=${this.panelId}
        >
          ${this.triggerLabel || this.t("control.openPopover")}
        </button>
      </slot>
      <div
        id=${this.panelId}
        class="strata-popover"
        role="dialog"
        aria-label=${this.label || this.t("control.popover")}
        @click=${(event: Event) => event.stopPropagation()}
        @strata-close=${() => (this.open = false)}
        ?hidden=${!this.open}
      >
        ${
          this.closable || this.label
            ? html`<header class="strata-popover__header">
                <strong>${this.label || this.t("control.popover")}</strong>${
                  this.closable
                    ? html`<strata-close-button
                        label=${this.t("overlay.closePopover")}
                      ></strata-close-button>`
                    : nothing
                }
              </header>`
            : nothing
        }
        <div class="strata-popover__body"><slot></slot></div>
      </div>
    </div>`;
  }
}

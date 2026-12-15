import { css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { focusRingStyles } from "../../utils/interaction-styles.js";
import {
  isTopOverlay,
  pushOverlay,
  removeOverlay,
} from "../../utils/overlay.js";

/**
 * Floating content associated with an optional trigger. Opens by click or
 * hover/focus, and can also be controlled through the `open` property.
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
        position: absolute;
        top: calc(100% + 8px);
        right: 0;
        z-index: 80;
        min-width: 220px;
        max-width: min(360px, 90vw);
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
        gap: 12px;
        padding: 10px 12px;
        border-bottom: 1px solid var(--strata-color-border-subtle);
      }
      .strata-popover__body {
        padding: 12px;
      }
      .strata-popover__trigger {
        min-height: 36px;
        padding: 7px 12px;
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

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener("pointerdown", this.handleOutside, true);
    document.addEventListener("keydown", this.handleKeydown);
  }

  disconnectedCallback() {
    document.removeEventListener("pointerdown", this.handleOutside, true);
    document.removeEventListener("keydown", this.handleKeydown);
    removeOverlay(this);
    if (this.hoverCloseTimer) clearTimeout(this.hoverCloseTimer);
    super.disconnectedCallback();
  }

  protected updated(changed: Map<string, unknown>) {
    // Register on the shared overlay stack while open so Escape only reaches
    // the topmost surface (a popover above a drawer/modal, or vice versa).
    if (changed.has("open")) {
      if (this.open) pushOverlay(this);
      else removeOverlay(this);
    }
  }

  private toggle = () => {
    this.open = !this.open;
  };

  private handleOutside = (event: Event) => {
    if (!this.open || !this.closeOnOutside) return;
    if (!event.composedPath().includes(this)) this.open = false;
  };

  private handleKeydown = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !this.open || !isTopOverlay(this)) return;
    event.preventDefault();
    this.open = false;
    this.renderRoot
      .querySelector<HTMLElement>(".strata-popover__trigger")
      ?.focus();
  };

  private openOnHover = () => {
    if (this.trigger !== "hover") return;
    if (this.hoverCloseTimer) clearTimeout(this.hoverCloseTimer);
    this.open = true;
  };
  private closeOnHover = () => {
    if (this.trigger !== "hover") return;
    if (this.hoverCloseTimer) clearTimeout(this.hoverCloseTimer);
    this.hoverCloseTimer = setTimeout(() => {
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
        >
          ${this.triggerLabel || this.t("control.openPopover")}
        </button>
      </slot>
      <div
        class="strata-popover"
        role="dialog"
        aria-label=${this.label || this.t("control.popover")}
        @click=${(event: Event) => event.stopPropagation()}
        @strata-close=${() => (this.open = false)}
        @mouseenter=${this.openOnHover}
        @mouseleave=${this.closeOnHover}
        @focusin=${this.openOnHover}
        @focusout=${this.closeOnHover}
        ?hidden=${!this.open}
      >
        <header class="strata-popover__header">
          <strong>${this.label || this.t("control.popover")}</strong
          ><strata-close-button
            label=${this.t("overlay.closePopover")}
          ></strata-close-button>
        </header>
        <div class="strata-popover__body"><slot></slot></div>
      </div>
    </div>`;
  }
}

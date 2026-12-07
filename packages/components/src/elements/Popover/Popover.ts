import { css, html, render } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { createUniqueId } from "../../utils/formAssociated.js";
import { positionPanel } from "../../utils/position.js";

/**
 * Floating content associated with a single trigger. Opens/closes on click,
 * closes on outside interaction or Escape, and returns focus to the trigger.
 * The panel is portaled to `document.body` and positioned with `position:
 * fixed` so it is never clipped by an ancestor `overflow: hidden`.
 */
@customElement("strata-popover")
export class StrataPopover extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: inline-flex;
        gap: var(--strata-space-2);
        align-items: center;
      }
      .strata-popover__trigger {
        display: inline-grid;
        place-items: center;
        min-height: var(--strata-control-height-medium);
        padding: 6px 12px;
        border: var(--strata-border-medium) solid
          var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-medium);
        background: var(--strata-color-surface-page);
        color: var(--strata-color-text-primary);
        font: var(--strata-type-label-medium) var(--strata-font-sans);
        cursor: pointer;
      }
      .strata-popover__trigger:hover {
        background: var(--strata-color-surface-hover);
      }
      .strata-popover__trigger:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 2px;
      }
      .strata-popover__trigger[aria-expanded="true"] {
        background: var(--strata-color-surface-selected);
      }
      .strata-popover {
        position: fixed;
        z-index: 100;
        min-width: 220px;
        max-width: min(360px, 90vw);
        border: var(--strata-border-medium) solid
          var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-medium);
        background: var(--strata-color-surface-raised);
        box-shadow: var(--strata-shadow-popover);
        color: var(--strata-color-text-primary);
        font: var(--strata-type-body-medium) var(--strata-font-sans);
        display: flex;
        flex-direction: column;
        overflow: auto;
      }
      .strata-popover[hidden] {
        display: none;
      }
      .strata-popover__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding: 10px 12px;
        border-bottom: var(--strata-border-small) solid
          var(--strata-color-border-subtle);
      }
      .strata-popover__body {
        padding: 12px;
        min-width: 0;
      }
      .strata-popover__message {
        min-width: 0;
        overflow-wrap: anywhere;
      }
    `,
  ];

  @property({ type: Boolean, reflect: true }) open = false;
  @property({ type: String }) label = "";
  @property({ type: String, attribute: "trigger-label" }) triggerLabel = "";
  @property({ type: Boolean, attribute: "close-on-outside" }) closeOnOutside =
    true;

  private popup?: HTMLElement;
  private popupAnchor?: HTMLElement;
  private readonly popupId = createUniqueId("strata-popover-panel");
  private readonly boundPositionPanel = () => {
    if (this.popup && this.popupAnchor)
      this.positionPanel(this.popup, this.popupAnchor);
  };

  override connectedCallback() {
    super.connectedCallback();
    document.addEventListener("pointerdown", this.handleOutside, true);
    document.addEventListener("keydown", this.handleEscape, true);
  }

  disconnectedCallback() {
    this.removePopup();
    document.removeEventListener("pointerdown", this.handleOutside, true);
    document.removeEventListener("keydown", this.handleEscape, true);
    super.disconnectedCallback();
  }

  private toggle = () => {
    this.open = !this.open;
  };

  private handleOutside = (event: Event) => {
    if (!this.open || !this.closeOnOutside) return;
    if (!this.popup) return;
    const path = event.composedPath();
    if (!path.includes(this) && !path.includes(this.popup)) this.open = false;
  };

  private handleEscape = (event: KeyboardEvent) => {
    if (event.key === "Escape" && this.open) {
      event.preventDefault();
      event.stopPropagation();
      this.open = false;
      this.triggerEl()?.focus();
    }
  };

  private triggerEl(): HTMLElement | null {
    return this.renderRoot.querySelector<HTMLElement>(
      ".strata-popover__trigger",
    );
  }

  protected override updated(changed: Map<string, unknown>) {
    if (changed.has("open")) {
      if (this.open) {
        this.renderPopup();
      } else {
        this.removePopup();
      }
    }
  }

  private renderPopup() {
    this.removePopup();
    const anchor = this.triggerEl();
    if (!anchor) return;

    const panel = document.createElement("div");
    panel.id = this.popupId;
    panel.className = "strata-popover";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-label", this.label || this.t("control.popover"));
    this.popup = panel;
    this.popupAnchor = anchor;
    document.body.appendChild(panel);

    render(
      html`<header class="strata-popover__header">
          <strong>${this.label || this.t("control.popover")}</strong
          ><strata-close-button
            label=${this.t("overlay.closePopover")}
            @strata-close=${() => (this.open = false)}
          ></strata-close-button>
        </header>
        <div class="strata-popover__body">
          <div class="strata-popover__message"><slot></slot></div>
        </div>`,
      panel,
    );

    this.boundPositionPanel();
    window.addEventListener("resize", this.boundPositionPanel);
    window.addEventListener("scroll", this.boundPositionPanel);
    panel.addEventListener("click", (event) => event.stopPropagation());
  }

  private removePopup() {
    window.removeEventListener("resize", this.boundPositionPanel);
    window.removeEventListener("scroll", this.boundPositionPanel);
    if (this.popup) {
      this.popup.remove();
      this.popup = undefined;
    }
    this.popupAnchor = undefined;
  }

  private positionPanel = (panel: HTMLElement, anchor: HTMLElement) => {
    const { left, top } = positionPanel({ trigger: anchor, panel });
    panel.style.left = `${left}px`;
    panel.style.top = `${top}px`;
  };

  render() {
    return html`<button
      type="button"
      class="strata-popover__trigger"
      aria-haspopup="dialog"
      aria-expanded=${this.open}
      @click=${this.toggle}
    >
      ${this.triggerLabel || this.t("control.openPopover")}
      <iconify-icon
        icon="carbon:chevron-down"
        aria-hidden="true"
      ></iconify-icon>
    </button>`;
  }
}

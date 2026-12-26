import { css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import "../Button/Button.js";

/** Read-only value with an explicit copy action. */
@customElement("strata-copy-field")
export class StrataCopyField extends StrataElement {
  static styles = [
    css`
      ${strataComponentStyles}
      :host {
        display: block;
      }
      .field {
        display: grid;
        grid-template-columns: minmax(0, 1fr) auto;
        gap: 8px;
        align-items: stretch;
      }
      .value {
        min-width: 0;
        height: var(--strata-control-height);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        padding: 11px 10px;
        border: 1px solid var(--strata-color-border-strong);
        border-radius: var(--strata-radius-medium);
        background: var(--strata-color-surface-subtle);
        font: var(--strata-type-label-medium) var(--strata-font-mono);
        display: flex;
        align-items: center;
      }
      /* strata-button renders into light DOM; its host element has no
         explicit height, so force it to fill the grid cell to match the
         value field's control height exactly. The descendant selector keeps
         this layout rule ahead of the button's own host styles, which the
         button adopts into this shadow root when composed here. Flex makes
         the inner control a stretched flex item so its real height — not a
         line-box strut — determines the painted button box. */
      .field > strata-button {
        display: flex;
        height: 100%;
        width: 100%;
        contain: content;
      }
      .status {
        min-height: 1.3em;
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-small) var(--strata-font-sans);
      }
      .status--success {
        color: var(--strata-color-status-success);
      }
      .status--error {
        color: var(--strata-color-status-error);
      }
    `,
  ];

  @property({ type: String }) label = "";
  @property({ type: String }) value = "";
  @property({ type: String, attribute: "copy-label" }) copyLabel = "";
  @property({ type: String, attribute: "copied-label" }) copiedLabel = "";
  @property({ type: Boolean, reflect: true }) disabled = false;
  @state() private status = "";
  @state() private _statusKind: "success" | "error" | "" = "";

  private get buttonDisabled(): boolean {
    return this.disabled || !this.value;
  }

  private get buttonSize(): "small" | "medium" | "large" {
    switch (this.size) {
      case "micro":
      case "small":
        return "small";
      case "large":
      case "hero":
        return "large";
      default:
        return "medium";
    }
  }

  private async copy() {
    if (this.disabled || !this.value) return;

    try {
      if (globalThis.navigator?.clipboard?.writeText) {
        await globalThis.navigator.clipboard.writeText(this.value);
      } else {
        const field = document.createElement("textarea");
        field.value = this.value;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.append(field);
        field.select();
        const copied = document.execCommand("copy");
        field.remove();
        if (!copied) throw new Error("Clipboard unavailable");
      }

      this.status = this.copiedLabel || this.t("common.copied");
      this._statusKind = "success";
      this.dispatchEvent(
        new CustomEvent("strata-copy", {
          bubbles: true,
          composed: true,
          detail: { value: this.value },
        }),
      );
    } catch {
      this._statusKind = "error";
      this.status = this.t("common.copyValueFailed");
      this.dispatchEvent(
        new CustomEvent("strata-copy-error", {
          bubbles: true,
          composed: true,
        }),
      );
    }
  }

  render() {
    return html`
      <div class="field">
        <code
          class="value"
          aria-label=${this.label || this.t("common.value")}
          title=${this.value}
        >
          ${this.value}<slot></slot>
        </code>
        <strata-button
          variant="elevated"
          size=${this.buttonSize}
          color="primary"
          ?disabled=${this.buttonDisabled}
          label=${this.copyLabel || this.t("common.copy")}
          @click=${this.copy}
        ></strata-button>
      </div>
      <div
        class=${`status${this._statusKind ? " status--" + this._statusKind : ""}`}
        role="status"
        aria-live="polite"
      >
        ${this.status}
      </div>
    `;
  }
}

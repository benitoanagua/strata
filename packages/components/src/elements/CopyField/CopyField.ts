import { css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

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
        align-items: center;
      }
      .value {
        min-width: 0;
        height: var(--strata-control-height-medium);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        padding: 11px 10px;
        border: 1px solid var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-small);
        background: var(--strata-color-surface-subtle);
        font: var(--strata-type-label-medium) var(--strata-font-mono);
        display: flex;
        align-items: center;
      }
      button {
        height: var(--strata-control-height-medium);
        padding: 8px 12px;
        border: 1px solid var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-small);
        background: var(--strata-color-surface-default);
        color: var(--strata-color-text-primary);
      }
      button:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 2px;
      }
      .status {
        min-height: 1.3em;
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-small) var(--strata-font-sans);
      }
    `,
  ];

  @property({ type: String }) label = "";
  @property({ type: String }) value = "";
  @property({ type: String, attribute: "copy-label" }) copyLabel = "";
  @property({ type: String, attribute: "copied-label" }) copiedLabel = "";
  @property({ type: Boolean, reflect: true }) disabled = false;
  @state() private status = "";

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
      this.dispatchEvent(
        new CustomEvent("strata-copy", {
          bubbles: true,
          composed: true,
          detail: { value: this.value },
        }),
      );
    } catch {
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
        <button
          type="button"
          ?disabled=${this.disabled || !this.value}
          @click=${this.copy}
        >
          ${this.copyLabel || this.t("common.copy")}
        </button>
      </div>
      <div class="status" role="status" aria-live="polite">${this.status}</div>
    `;
  }
}

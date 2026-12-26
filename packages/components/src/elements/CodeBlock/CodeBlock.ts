import { css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

import "../Button/Button.js";

/**
 * Read-only code snippet. `code` is always rendered as text — markup inside
 * it is never parsed. An optional filename/language label and a copy action
 * (clipboard + `strata-copy` event) are provided. The Copy action is a real
 * `strata-button` (not a native button), so it inherits every Button state:
 * hover, active, focus-visible and disabled.
 */
@customElement("strata-code-block")
export class StrataCodeBlock extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: block;
      }
      .block {
        border: 1px solid var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-small);
        overflow: hidden;
        background: var(--strata-color-surface-subtle);
      }
      .head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 6px 10px;
        border-bottom: 1px solid var(--strata-color-border-subtle);
        font: var(--strata-type-label-small) var(--strata-font-mono);
        color: var(--strata-color-text-secondary);
      }
      .head .meta {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      /* Keep the real strata-button from flex-shrinking so it stays aligned
         to the right of the header next to the filename/language label. */
      .head > strata-button {
        flex: none;
      }
      pre {
        margin: 0;
        padding: 12px;
        overflow: auto;
        font: var(--strata-type-reading-small) var(--strata-font-mono);
        color: var(--strata-color-text-primary);
      }
      .status {
        min-height: 1.3em;
        padding: 0 10px 6px;
        font: var(--strata-type-label-small) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
      }
      .status--success {
        color: var(--strata-color-status-success);
      }
      .status--error {
        color: var(--strata-color-status-error);
      }
    `,
  ];

  @property({ type: String }) code = "";
  @property({ type: String }) language = "";
  @property({ type: String }) filename = "";
  @property({ type: String }) label = "";
  @property({ type: Boolean }) copyable = true;
  @state() private status = "";
  @state() private _statusKind: "success" | "error" | "" = "";
  @state() private copying = false;

  private get meta(): string {
    return this.filename || this.language;
  }

  private async copy() {
    if (!this.code || this.copying) return;
    this.copying = true;
    try {
      if (globalThis.navigator?.clipboard?.writeText) {
        await globalThis.navigator.clipboard.writeText(this.code);
      } else {
        const field = document.createElement("textarea");
        field.value = this.code;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.append(field);
        field.select();
        const copied = document.execCommand("copy");
        field.remove();
        if (!copied) throw new Error("Clipboard unavailable");
      }
      this.status = this.t("common.copied");
      this._statusKind = "success";
      this.dispatchEvent(
        new CustomEvent("strata-copy", {
          bubbles: true,
          composed: true,
          detail: { value: this.code },
        }),
      );
    } catch {
      this._statusKind = "error";
      this.status = this.t("common.copyFailed");
    } finally {
      this.copying = false;
    }
  }

  render() {
    const meta = this.meta;
    return html`
      <div class="block">
        ${
          meta || this.copyable
            ? html`<div class="head">
                <span class="meta">${meta}</span>
                ${
                  this.copyable
                    ? html`<strata-button
                        variant="outlined"
                        size="small"
                        icon="carbon:copy"
                        label=${this.t("common.copy")}
                        aria-label=${`${this.t("common.copy")}: ${
                          meta || this.t("control.codeBlock")
                        }`}
                        ?disabled=${this.copying}
                        @click=${this.copy}
                      ></strata-button>`
                    : nothing
                }
              </div>`
            : nothing
        }
        <pre
          tabindex="0"
          aria-label=${this.label || this.t("control.codeBlock")}
        ><code>${this.code}</code></pre>
        ${
          this.status
            ? html`<div
                class=${`status${
                  this._statusKind ? " status--" + this._statusKind : ""
                }`}
                role="status"
              >
                ${this.status}
              </div>`
            : nothing
        }
      </div>
    `;
  }
}

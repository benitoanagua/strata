import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

/**
 * Chrome frame for host-owned editors (wiki, CMS). Provides a titled header
 * with a text status indicator and named slots; it owns no persistence,
 * authorization or save logic — the host wires those through the slots.
 */
@customElement("strata-editor-frame")
export class StrataEditorFrame extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: block;
      }
      .frame {
        border: 1px solid var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-small);
        overflow: hidden;
        background: var(--strata-color-surface-default);
      }
      .head {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
        padding: 10px 12px;
        border-bottom: 1px solid var(--strata-color-border-subtle);
        background: var(--strata-color-surface-subtle);
      }
      .title {
        margin: 0;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font: var(--strata-type-title-small) var(--strata-font-sans);
      }
      .status {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font: var(--strata-type-label-small) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
      }
      .status::before {
        content: "";
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--strata-color-text-secondary);
      }
      .status[data-state="dirty"]::before {
        background: var(--strata-color-status-warning);
      }
      .status[data-state="saving"]::before {
        background: var(--strata-color-action-primary);
      }
      .actions {
        display: flex;
        gap: 8px;
        margin-inline-start: auto;
        flex-wrap: wrap;
      }
      .body {
        padding: 12px;
      }
    `,
  ];

  @property({ type: String }) title = "";
  @property({ type: Boolean }) dirty = false;
  @property({ type: Boolean }) saving = false;
  @property({ type: String }) label = "";

  private get statusText(): string {
    if (this.saving) return this.t("editor.saving");
    if (this.dirty) return this.t("editor.unsavedChanges");
    return "";
  }

  private get statusState(): string {
    if (this.saving) return "saving";
    if (this.dirty) return "dirty";
    return "clean";
  }

  render() {
    const status = this.statusText;
    return html`
      <section
        class="frame"
        aria-label=${this.label || this.title || this.t("editor.frame")}
      >
        <header class="head">
          <h2 class="title">${this.title}</h2>
          ${
            status
              ? html`<span class="status" data-state=${this.statusState}
                  >${status}</span
                >`
              : nothing
          }
          <div class="actions"><slot name="actions"></slot></div>
        </header>
        <div class="body"><slot></slot></div>
      </section>
    `;
  }
}

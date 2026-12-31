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
      /* El texto de estado coincide cromáticamente con el punto indicador:
         nunca un indicador coloreado con etiqueta monocromática.
         "saving" es una operación en curso, no una selección/interacción,
         por tanto usa info (azul), nunca Teal. */
      .status[data-state="dirty"] {
        color: var(--strata-color-status-warning);
      }
      .status[data-state="dirty"]::before {
        background: var(--strata-color-status-warning-accent);
      }
      .status[data-state="saving"] {
        color: var(--strata-color-status-info);
      }
      .status[data-state="saving"]::before {
        background: var(--strata-color-status-info-accent);
      }
      .actions {
        display: flex;
        gap: 8px;
        margin-inline-start: auto;
        flex-wrap: wrap;
        align-items: center;
      }
      /*
       * Compatibility for native <button> slotted into actions: mirrors the
       * filled/primary strata-button treatment so plain markup does not fall
       * back to the browser's default button. Custom elements such as
       * <strata-button> are unaffected (the button type selector does not
       * match them) and remain the recommended contract.
       */
      ::slotted(button) {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 40px;
        padding: 8px 16px;
        gap: 8px;
        border: 0;
        border-radius: var(--strata-radius-medium);
        background: var(--strata-color-action-primary);
        color: var(--strata-color-surface-page);
        font: var(--strata-type-label-large) var(--strata-font-sans);
        cursor: pointer;
        transition:
          background-color var(--strata-motion-normal)
            var(--strata-ease-standard),
          transform var(--strata-motion-fast) var(--strata-ease-standard);
      }
      ::slotted(button:hover) {
        background: color-mix(
          in srgb,
          var(--strata-color-action-primary) 85%,
          var(--strata-color-surface-page)
        );
      }
      ::slotted(button:active) {
        transform: translateY(0.5px);
      }
      ::slotted(button:focus-visible) {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 2px;
      }
      ::slotted(button:disabled) {
        opacity: 0.45;
        cursor: not-allowed;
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

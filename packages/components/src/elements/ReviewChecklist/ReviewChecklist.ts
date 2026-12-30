import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { arrayProp } from "../../utils/array-prop.js";
import { registerStrataIcons } from "../../iconify.js";
import { feedbackToneIcons } from "../../utils/feedback-styles.js";

// Registra los iconos de Carbon (idempotente).
registerStrataIcons();

export type StrataReviewCheckStatus =
  "pending" | "passed" | "failed" | "not-applicable";

export interface StrataReviewCheck {
  id?: string;
  label: string;
  description?: string;
  status: StrataReviewCheckStatus;
  blocking?: boolean;
}

/** Displays server-authoritative review checks; it never changes approval state. */
@customElement("strata-review-checklist")
export class StrataReviewChecklist extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      ul {
        display: grid;
        gap: 10px;
        list-style: none;
        margin: 0;
        padding: 0;
      }
      li {
        display: grid;
        grid-template-columns: 20px minmax(0, 1fr) auto;
        gap: 8px;
        align-items: start;
        padding: 6px 0;
        border-bottom: 1px solid var(--strata-color-border-subtle);
      }
      li:last-child {
        border-bottom: 0;
      }
      li:hover {
        background: var(--strata-color-surface-hover);
      }
      /* Indicador: silueta compacta y estable, sin contenedor circular
         decorativo que compita con el símbolo. El tamaño sigue el token de
         iconografía del sistema y el color comunica el estado. */
      .mark {
        width: var(--strata-icon-small);
        height: var(--strata-icon-small);
        min-width: var(--strata-icon-small);
        min-height: var(--strata-icon-small);
        box-sizing: border-box;
        aspect-ratio: 1 / 1;
        flex-shrink: 0;
        display: grid;
        place-items: center;
      }
      .mark iconify-icon {
        font-size: 1em;
        width: 1em;
        height: 1em;
        display: inline-block;
      }
      /* Passed: verde semántico, check visible, sin contenedor. */
      [data-status="passed"] .mark {
        color: var(--strata-color-status-success);
      }
      [data-status="passed"] .status {
        color: var(--strata-color-status-success);
      }
      /* Pending: ámbar suave, claramente distinto de un error. */
      [data-status="pending"] .mark {
        color: var(--strata-color-status-warning);
      }
      [data-status="pending"] .status {
        color: var(--strata-color-status-warning);
      }
      /* Pending bloqueante: ámbar con mayor énfasis, sin confundirse con
         error. */
      [data-status="pending"][data-blocking="true"] .mark {
        color: var(--strata-color-status-warning-strong);
      }
      [data-status="pending"][data-blocking="true"] .status {
        color: var(--strata-color-status-warning-strong);
      }
      /* Failed: rojo semántico, iconografía de error, nunca confundido con
         pending. */
      [data-status="failed"] .mark {
        color: var(--strata-color-status-error);
      }
      [data-status="failed"] .status {
        color: var(--strata-color-status-error);
      }
      /* Not applicable: neutro, menor prominencia, siempre legible. */
      [data-status="not-applicable"] .mark {
        color: var(--strata-color-text-secondary);
      }
      [data-status="not-applicable"] .status {
        color: var(--strata-color-text-secondary);
      }
      strong {
        display: block;
        font: var(--strata-type-label-medium) var(--strata-font-sans);
      }
      p {
        margin: 3px 0 0;
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-reading-small) var(--strata-font-serif);
      }
      .status {
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-small) var(--strata-font-sans);
      }
      .summary {
        margin: 0 0 12px;
        font: var(--strata-type-label-medium) var(--strata-font-sans);
        display: flex;
        align-items: baseline;
        gap: 6px;
      }
      /* Contador de bloqueos: tratamiento cromático sutil, no una alerta
         completa. Permite reconocer rápido si la revisión está bloqueada. */
      .summary--blocking {
        color: var(--strata-color-status-warning);
        padding-inline-start: 10px;
        border-inline-start: 1px solid var(--strata-color-status-warning-border);
        background: var(--strata-color-status-warning-background);
        border-radius: var(--strata-radius-small);
      }
    `,
  ];

  @property({ type: String }) label = "";
  @property({ attribute: false }) items: StrataReviewCheck[] = [];

  private statusLabel(status: StrataReviewCheckStatus) {
    const labels: Record<StrataReviewCheckStatus, string> = {
      pending: this.t("common.pending"),
      passed: this.t("common.passed"),
      failed: this.t("common.failed"),
      "not-applicable": this.t("common.notApplicable"),
    };
    return labels[status];
  }

  private markIcon(status: StrataReviewCheckStatus): string {
    if (status === "passed") return feedbackToneIcons.success;
    if (status === "failed") return feedbackToneIcons.error;
    if (status === "not-applicable") return feedbackToneIcons.neutral;
    // Pending (bloqueante o no) usa el icono de advertencia.
    return feedbackToneIcons.warning;
  }

  render() {
    const items = arrayProp<StrataReviewCheck>(this.items);
    const blocking = items.filter(
      (item) =>
        item.blocking &&
        item.status !== "passed" &&
        item.status !== "not-applicable",
    ).length;

    return html`
      <section aria-label=${this.label || this.t("common.reviewChecklist")}>
        <p class=${`summary${blocking ? " summary--blocking" : ""}`}>
          ${items.length} ·
          ${
            blocking
              ? this.t("common.blockingItems", { count: blocking })
              : this.t("common.noBlockingItems")
          }
        </p>
        ${
          items.length
            ? html`
                <ul>
                  ${items.map(
                    (item) => html`
                      <li data-status=${item.status}>
                        <span
                          class="mark"
                          aria-hidden="true"
                          data-blocking=${
                            item.blocking && item.status === "pending"
                              ? "true"
                              : nothing
                          }
                        >
                          <iconify-icon
                            icon=${this.markIcon(item.status)}
                            aria-hidden="true"
                          ></iconify-icon>
                        </span>
                        <div>
                          <strong>${item.label}</strong>
                          ${
                            item.description
                              ? html`<p>${item.description}</p>`
                              : nothing
                          }
                        </div>
                        <span
                          class="status ${
                            item.blocking &&
                            (item.status === "pending" ||
                              item.status === "failed")
                              ? "blocking"
                              : ""
                          }"
                        >
                          ${this.statusLabel(item.status)}
                          ${item.blocking ? " · " + this.t("common.blocking") : ""}
                        </span>
                      </li>
                    `,
                  )}
                </ul>
              `
            : html`<slot></slot>`
        }
      </section>
    `;
  }
}

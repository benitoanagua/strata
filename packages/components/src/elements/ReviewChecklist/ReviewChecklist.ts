import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { arrayProp } from "../../utils/array-prop.js";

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
        gap: 12px;
        list-style: none;
        margin: 0;
        padding: 0;
      }
      li {
        display: grid;
        grid-template-columns: 20px minmax(0, 1fr) auto;
        gap: 8px;
        align-items: start;
      }
      .mark {
        width: 18px;
        height: 18px;
        display: grid;
        place-items: center;
        border: 1px solid var(--strata-color-border-strong);
        border-radius: 50%;
        font: var(--strata-type-label-small) var(--strata-font-mono);
      }
      [data-status="passed"] .mark {
        color: var(--strata-color-status-success-accent);
        border-color: var(--strata-color-status-success-accent);
      }
      [data-status="failed"] .mark {
        color: var(--strata-color-status-error-accent);
        border-color: var(--strata-color-status-error-accent);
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
      .blocking {
        color: var(--strata-color-status-error);
      }
      .summary {
        margin: 0 0 12px;
        font: var(--strata-type-label-medium) var(--strata-font-sans);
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
        <p class="summary">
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
                        <span class="mark" aria-hidden="true">
                          ${
                            item.status === "passed"
                              ? "✓"
                              : item.status === "failed"
                                ? "!"
                                : "·"
                          }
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
                            item.blocking && item.status === "failed"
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

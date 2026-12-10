import { css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

/** Plain-text comparison; supplied markup is never parsed or rendered. */
@customElement("strata-diff")
export class StrataDiff extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      .diff {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }
      .pane {
        min-width: 0;
        border: 1px solid var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-small);
        overflow: hidden;
      }
      h3 {
        margin: 0;
        padding: 8px 10px;
        background: var(--strata-color-surface-subtle);
        font: var(--strata-type-label-medium) var(--strata-font-sans);
      }
      pre {
        overflow: auto;
        margin: 0;
        padding: 12px;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        font: var(--strata-type-reading-small) var(--strata-font-mono);
      }
      .old {
        border-inline-start: var(--strata-border-medium) solid
          var(--strata-color-status-error);
      }
      .new {
        border-inline-start: var(--strata-border-medium) solid
          var(--strata-color-status-success);
      }
      .unified {
        display: grid;
        gap: 8px;
      }
      .unified p {
        margin: 0;
        padding: 8px 10px;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        font: var(--strata-type-reading-small) var(--strata-font-mono);
      }
      .removed {
        border-inline-start: var(--strata-border-medium) solid
          var(--strata-color-status-error);
      }
      .added {
        border-inline-start: var(--strata-border-medium) solid
          var(--strata-color-status-success);
      }
      @media (max-width: 640px) {
        .diff {
          grid-template-columns: 1fr;
        }
      }
    `,
  ];

  @property({ type: String }) old = "";
  @property({ type: String, attribute: "new" }) newText = "";
  @property({ type: String }) mode: "side-by-side" | "unified" = "side-by-side";
  @property({ type: String, attribute: "old-label" }) oldLabel = "";
  @property({ type: String, attribute: "new-label" }) newLabel = "";
  @property({ type: String }) label = "";

  render() {
    const before = this.oldLabel || this.t("common.before");
    const after = this.newLabel || this.t("common.after");

    if (this.mode === "unified") {
      return html`
        <section
          class="unified"
          aria-label=${this.label || this.t("common.comparison")}
        >
          <p class="removed"><strong>${before}:</strong> ${this.old}</p>
          <p class="added"><strong>${after}:</strong> ${this.newText}</p>
        </section>
      `;
    }

    return html`
      <section
        class="diff"
        aria-label=${this.label || this.t("common.comparison")}
      >
        <div class="pane old">
          <h3>${before}</h3>
          <pre>${this.old}</pre>
        </div>
        <div class="pane new">
          <h3>${after}</h3>
          <pre>${this.newText}</pre>
        </div>
      </section>
    `;
  }
}

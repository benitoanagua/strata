import { css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { safeHref } from "../../utils/items.js";
import { statusIndicatorStyles } from "../../utils/status-indicator-styles.js";

/**
 * Editorial correction record for published wiki/article content. It is a
 * transparency mechanism, not an alert: it reports that information was
 * rectified, when, by whom, what changed and which content was affected.
 * The host owns the editorial history — multiple independent records can be
 * rendered side by side; the component never stores or versions anything.
 *
 * Composition contract:
 * - default slot: explanation of the rectification (rich host markup).
 * - `previous` / `corrected` slots: optional before/after values.
 * - `reference` slot: optional link/markup to the affected content; when
 *   present it wins over the `href` convenience prop.
 */
@customElement("strata-correction")
export class StrataCorrection extends StrataElement {
  static styles = [
    strataComponentStyles,
    statusIndicatorStyles,
    css`
      :host {
        display: block;
        /* The inner .correction wrapper is an inline-size query container:
           size containment gives it zero intrinsic width, so without an
           explicit width the host collapses to ~0 inside shrink-to-fit
           contexts (flex stages, floats, auto grid tracks). The component
           is a block-level editorial record — it always claims the full
           inline size its host offers. */
        width: 100%;
        box-sizing: border-box;
        min-width: 0;
      }
      /* The wrapper is the query container so the panel responds to the
         space the host gives it, not to the viewport. */
      .correction {
        container-type: inline-size;
        container-name: strata-correction;
        min-width: 0;
      }
      .panel {
        border: var(--strata-border-small) solid
          var(--strata-color-border-subtle);
        border-inline-start: var(--strata-border-medium) solid
          var(--strata-color-status-warning-accent);
        border-radius: var(--strata-radius-medium);
        padding: var(--strata-space-4) var(--strata-space-5);
        background: var(--strata-color-surface-subtle);
        display: grid;
        gap: var(--strata-space-3);
        align-content: start;
      }
      .head {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: var(--strata-space-1) var(--strata-space-3);
      }
      .mark {
        --strata-status-indicator-size: 12px;
        align-self: center;
        color: var(--strata-color-status-warning-accent);
      }
      .head h3 {
        margin: 0;
        font: var(--strata-type-label-large) var(--strata-font-sans);
        font-weight: 600;
        color: var(--strata-color-text-primary);
      }
      .meta {
        font: var(--strata-type-label-small) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
      }
      .body {
        font: var(--strata-type-reading-small) var(--strata-font-serif);
        color: var(--strata-color-text-primary);
      }
      .body ::slotted(*) {
        margin-top: 0;
      }
      /* Before/after record: labels carry the meaning, values differ only in
         typographic weight — never red/green, the record is neutral. */
      .body,
      .compare,
      .foot {
        min-width: 0;
      }
      .compare {
        display: grid;
        gap: var(--strata-space-3);
        padding-top: var(--strata-space-3);
        border-top: var(--strata-border-small) solid
          var(--strata-color-border-subtle);
      }
      .compare[hidden],
      .compare-item[hidden],
      .foot[hidden] {
        display: none;
      }
      .compare-item {
        display: grid;
        gap: var(--strata-space-1);
        min-width: 0;
      }
      .compare-label {
        font: var(--strata-type-label-small) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
      }
      .compare-value {
        font: var(--strata-type-body-small) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
        overflow-wrap: anywhere;
      }
      .compare-item--corrected .compare-value {
        color: var(--strata-color-text-primary);
      }
      .foot {
        font: var(--strata-type-label-small) var(--strata-font-sans);
      }
      .foot a {
        color: var(--strata-color-accent-link);
      }
      .foot ::slotted(*) {
        margin: 0;
      }

      /* Wide container: the before/after values sit side by side. 36rem is
         the narrowest width that still gives each column a readable
         measure; below it the record stacks. */
      @container strata-correction (min-width: 36rem) {
        .compare {
          grid-template-columns: repeat(2, minmax(0, 1fr));
          column-gap: var(--strata-space-6);
        }
        .compare-item--corrected {
          border-inline-start: var(--strata-border-small) solid
            var(--strata-color-border-subtle);
          padding-inline-start: var(--strata-space-4);
        }
      }
      @container strata-correction (max-width: 30rem) {
        .panel {
          padding: var(--strata-space-3) var(--strata-space-4);
        }
      }
    `,
  ];

  @property({ type: String }) label = "";
  @property({ type: String }) date = "";
  @property({ type: String }) author = "";
  @property({ type: String, attribute: "date-time" }) dateTime = "";
  @property({ type: String }) href = "";
  @state() private hasPrevious = false;
  @state() private hasCorrected = false;
  @state() private hasReference = false;

  private track(name: "hasPrevious" | "hasCorrected" | "hasReference") {
    return (event: Event) => {
      this[name] = (event.target as HTMLSlotElement)
        .assignedNodes()
        .some(
          (node) =>
            node.nodeType === Node.ELEMENT_NODE ||
            Boolean(node.textContent?.trim()),
        );
    };
  }

  render() {
    const link = safeHref(this.href);
    const hasCompare = this.hasPrevious || this.hasCorrected;
    return html`
      <div class="correction">
        <aside
          class="panel"
          aria-label=${this.label || this.t("editorial.correction")}
        >
          <header class="head">
            <span
              class="mark strata-status-indicator"
              data-status="warning"
              aria-hidden="true"
            ></span>
            <h3>${this.label || this.t("editorial.correction")}</h3>
            ${
              this.date || this.author
                ? html`<span class="meta"
                    >${
                      this.date
                        ? html`<time datetime=${this.dateTime || this.date}
                            >${this.date}</time
                          >`
                        : nothing
                    }${this.date && this.author ? " · " : nothing}${
                      this.author
                    }</span
                  >`
                : nothing
            }
          </header>
          <div class="body"><slot></slot></div>
          <div class="compare" ?hidden=${!hasCompare}>
            <div
              class="compare-item compare-item--previous"
              ?hidden=${!this.hasPrevious}
            >
              <span class="compare-label"
                >${this.t("editorial.correction.previous")}</span
              >
              <div class="compare-value">
                <slot
                  name="previous"
                  @slotchange=${this.track("hasPrevious")}
                ></slot>
              </div>
            </div>
            <div
              class="compare-item compare-item--corrected"
              ?hidden=${!this.hasCorrected}
            >
              <span class="compare-label"
                >${this.t("editorial.correction.corrected")}</span
              >
              <div class="compare-value">
                <slot
                  name="corrected"
                  @slotchange=${this.track("hasCorrected")}
                ></slot>
              </div>
            </div>
          </div>
          <footer class="foot" ?hidden=${!this.hasReference && !link}>
            <slot
              name="reference"
              @slotchange=${this.track("hasReference")}
            ></slot>
            ${
              link && !this.hasReference
                ? html`<a href=${link}
                    >${this.t("editorial.correction.reference")}</a
                  >`
                : nothing
            }
          </footer>
        </aside>
      </div>
    `;
  }
}

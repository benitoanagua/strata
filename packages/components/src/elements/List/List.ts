import { css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

/**
 * A lightweight collection of `strata-list-item` rows — documents, users,
 * notifications, records. The list owns spacing, density, dividers and
 * ordering; each item owns its own regions (leading, content, trailing,
 * actions).
 *
 * `ordered` numbers the rows visually (each item reads its position from
 * the list) and exposes `aria-posinset`/`aria-setsize` to assistive
 * technology. `divided` draws a hairline between rows, `density="compact"`
 * tightens vertical rhythm, and `variant` offers opt-in surface treatments.
 */
@customElement("strata-list")
export class StrataList extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: block;
        min-width: 0;
        container-type: inline-size;
      }
      .strata-list {
        display: grid;
        grid-template-columns: repeat(var(--_cols, 1), minmax(0, 1fr));
        gap: var(--strata-space-2);
        min-width: 0;
      }
      :host([divided]) .strata-list {
        gap: 0;
      }
      ::slotted(strata-list-item) {
        min-width: 0;
      }
      /* Card variants already pad the item host; the row keeps zero
         inline padding so hover surfaces and content share one edge. */
      :host([variant="surface"]) ::slotted(strata-list-item),
      :host([variant="bordered"]) ::slotted(strata-list-item) {
        --_item-padding-x: 0px;
      }
      :host([variant="surface"]) ::slotted(strata-list-item) {
        padding: var(--strata-space-3);
        border: 1px solid var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-medium);
        background: var(--strata-color-surface-raised);
      }
      :host([variant="bordered"]) ::slotted(strata-list-item) {
        padding: var(--strata-space-3);
        border: 1px solid var(--strata-color-border-subtle);
        background: var(--strata-color-surface-page);
      }
      :host([variant="bordered"]) ::slotted(strata-list-item:first-child) {
        border-radius: var(--strata-radius-medium) var(--strata-radius-medium) 0
          0;
      }
      :host([variant="bordered"]) ::slotted(strata-list-item:last-child) {
        border-radius: 0 0 var(--strata-radius-medium)
          var(--strata-radius-medium);
      }
      :host([divided]) ::slotted(strata-list-item:not(:last-child)) {
        border-bottom: 1px solid var(--strata-color-border-subtle);
      }
      :host([density="compact"]) ::slotted(strata-list-item) {
        --_item-padding: var(--strata-space-2);
      }
      @container (max-width: 34rem) {
        .strata-list {
          grid-template-columns: 1fr;
        }
      }
    `,
  ];
  @property({ type: Boolean, reflect: true }) divided = false;
  @property({ type: Boolean, reflect: true }) ordered = false;
  @property({ type: String, reflect: true }) variant:
    "plain" | "surface" | "bordered" = "plain";
  @property({ type: String, reflect: true }) density:
    "comfortable" | "compact" = "comfortable";
  @property({ type: Number }) columns = 1;
  @property({ type: String }) label = "";

  private handleSlotChange = (event: Event) => {
    const slot = event.target as HTMLSlotElement;
    for (const el of slot.assignedElements({ flatten: true })) {
      (el as { reindex?: () => void }).reindex?.();
    }
  };

  protected override updated() {
    const columns = Math.min(4, Math.max(1, Math.floor(this.columns) || 1));
    this.renderRoot
      .querySelector<HTMLElement>(".strata-list")
      ?.style.setProperty("--_cols", String(columns));
    // `ordered` changes do not fire slotchange; refresh positions anyway.
    this.renderRoot
      .querySelector("slot")
      ?.assignedElements({ flatten: true })
      .forEach((el) => (el as { reindex?: () => void }).reindex?.());
  }
  render() {
    return html`<div
      class="strata-list"
      role="list"
      aria-label=${this.label || this.t("control.list")}
    >
      <slot @slotchange=${this.handleSlotChange}></slot>
    </div>`;
  }
}

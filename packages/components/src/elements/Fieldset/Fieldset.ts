import { html, css, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { createUniqueId } from "../../utils/formAssociated.js";

/**
 * Form grouping with a real `<fieldset>/<legend>` (accessible group name).
 *
 * `disabled` is propagated manually to descendant form-associated STRATA
 * controls via their `formDisabledCallback` — slotted controls are light-DOM
 * children of this host, so the shadow fieldset's native disabled state does
 * not reach them across the shadow boundary.
 */
@customElement("strata-fieldset")
export class StrataFieldset extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: block;
        min-width: 0;
      }
      fieldset {
        display: grid;
        gap: 12px;
        min-width: 0;
        margin: 0;
        padding: 0;
        border: 0;
      }
      legend {
        margin-bottom: 4px;
        padding: 0;
        font: var(--strata-type-label-medium) var(--strata-font-sans);
        font-weight: 700;
        color: var(--strata-color-text-primary);
      }
      .strata-fieldset__hint {
        margin: -6px 0 0;
        font: var(--strata-type-label-medium) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
      }
      :host([disabled]) fieldset {
        opacity: 0.45;
      }
    `,
  ];

  @property() legend = "";
  @property() hint = "";
  @property({ type: Boolean, reflect: true }) disabled = false;

  private readonly hintId = createUniqueId("strata-fs-hint");

  protected override updated(changed: Map<string, unknown>) {
    if (changed.has("disabled")) this.propagateDisabled();
  }

  private propagateDisabled() {
    for (const el of this.querySelectorAll("*")) {
      const cb = (
        el as unknown as { formDisabledCallback?: (d: boolean) => void }
      ).formDisabledCallback;
      if (typeof cb === "function") cb.call(el, this.disabled);
    }
  }

  private handleSlotChange = () => {
    this.propagateDisabled();
  };

  render() {
    return html`<fieldset ?disabled=${this.disabled}>
      <legend>${this.legend || html`<slot name="legend"></slot>`}</legend>
      ${
        this.hint
          ? html`<p id=${this.hintId} class="strata-fieldset__hint">
              ${this.hint}
            </p>`
          : nothing
      }
      <slot
        aria-describedby=${this.hint ? this.hintId : nothing}
        @slotchange=${this.handleSlotChange}
      ></slot>
    </fieldset>`;
  }
}

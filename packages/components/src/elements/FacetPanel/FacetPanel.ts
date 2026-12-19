import { css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { safeHref } from "../../utils/items.js";
import { arrayProp } from "../../utils/array-prop.js";

export interface StrataFacetOption {
  label: string;
  value: string;
  count?: number;
}
export interface StrataFacet {
  name: string;
  label: string;
  options: StrataFacetOption[];
}

@customElement("strata-facet-panel")
export class StrataFacetPanel extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: block;
      }
      form {
        display: grid;
        gap: var(--strata-space-3);
      }
      fieldset {
        border: 0;
        margin: 0;
        padding: 0;
        display: grid;
        gap: var(--strata-space-2);
      }
      legend {
        font: var(--strata-type-label-large) var(--strata-font-sans);
        font-weight: 600;
        margin-bottom: 8px;
      }
      label {
        display: flex;
        align-items: center;
        gap: 8px;
        font: var(--strata-type-label-medium) var(--strata-font-sans);
      }
      input {
        accent-color: var(--strata-color-action-primary);
      }
      .count {
        margin-inline-start: auto;
        color: var(--strata-color-text-secondary);
        font-variant-numeric: tabular-nums;
      }
      button {
        justify-self: start;
        min-height: 40px;
        padding: 8px 14px;
        border: 1px solid var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-small);
        background: var(--strata-color-surface-raised);
        color: inherit;
      }
      button:focus-visible,
      input:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 2px;
      }
    `,
  ];
  @property({ type: String }) label = "";
  @property({ attribute: false }) facets: StrataFacet[] = [];
  @property({ attribute: false }) selected: Record<string, string[]> = {};
  @property({ type: String }) action = "";
  @property({ type: String }) method: "get" | "post" = "get";
  @property({ type: String, attribute: "submit-label" }) submitLabel = "";
  render() {
    const action = safeHref(this.action);
    const facets = arrayProp<StrataFacet>(this.facets);
    return html`<form
      action=${action || ""}
      method=${this.method}
      aria-label=${this.label || this.t("control.filter")}
    >
      ${facets.map(
        (f) =>
          html`<fieldset>
            <legend>${f.label}</legend>
            ${f.options.map(
              (o) =>
                html`<label
                  ><input
                    type="checkbox"
                    name=${f.name}
                    value=${o.value}
                    .checked=${(this.selected[f.name] || []).includes(o.value)}
                  />
                  <span>${o.label}</span
                  >${o.count === undefined ? "" : html`<span class="count">${o.count}</span>`}</label
                >`,
            )}
          </fieldset>`,
      )}
      <slot></slot>
      <button type="submit">
        ${this.submitLabel || this.t("facet.apply")}
      </button>
    </form>`;
  }
}

import { css, html } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { safeHref } from "../../utils/items.js";
import { arrayProp } from "../../utils/array-prop.js";
import "../Checkbox/Checkbox.js";
import "../Button/Button.js";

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
      .count {
        margin-inline-start: auto;
        color: var(--strata-color-text-secondary);
        font-variant-numeric: tabular-nums;
      }
      button:focus-visible {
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
            ${f.options.map((o) => {
              const checked = (this.selected[f.name] || []).includes(o.value);
              return html`<strata-checkbox
                name=${f.name}
                value=${o.value}
                ?checked=${checked}
                @strata-change=${(event: Event) => this.toggleOption(f.name, o.value, event)}
              >
                ${o.label}
                ${
                  o.count === undefined
                    ? ""
                    : html`<span class="count">${o.count}</span>`
                }
              </strata-checkbox>`;
            })}
          </fieldset>`,
      )}
      <slot></slot>
      <strata-button
        type="submit"
        variant="filled"
        size="small"
        label=${this.submitLabel || this.t("facet.apply")}
      ></strata-button>
    </form>`;
  }

  private toggleOption(facetName: string, value: string, event: Event) {
    // Checkbox emits a bubbling change event; the panel normalizes it into
    // one aggregate event so consumers never receive both child and parent.
    event.stopPropagation();
    const selected = new Set(this.selected[facetName] || []);
    if (selected.has(value)) selected.delete(value);
    else selected.add(value);
    this.selected = { ...this.selected, [facetName]: [...selected] };
    this.dispatchEvent(
      new CustomEvent("strata-change", {
        bubbles: true,
        composed: true,
        detail: { facet: facetName, value, selected: this.selected },
      }),
    );
  }
}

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

// Nombres de propiedad reservados de Object.prototype. Usarlos como nombre de
// facet no debe alterar el prototipo del objeto `selected` ni fallar al leer
// la selección durante el render.
const DANGEROUS_FACET_NAMES = new Set([
  "__proto__",
  "constructor",
  "prototype",
  "toString",
  "valueOf",
  "hasOwnProperty",
  "isPrototypeOf",
  "propertyIsEnumerable",
  "toLocaleString",
]);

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
  /** Lee los valores seleccionados de un facet de forma segura. Nunca expone
   *  el prototipo de `selected` (por ejemplo, `__proto__`) ni valores que no
   *  sean un array. */
  private selectedValues(facetName: string): string[] {
    const value = this.selected[facetName];
    return Array.isArray(value) ? value : [];
  }

  private isValidFacet(value: unknown): value is StrataFacet {
    if (value === null || typeof value !== "object") return false;
    const entry = value as Record<string, unknown>;
    const name = entry.name;
    if (
      typeof name !== "string" ||
      name === "" ||
      DANGEROUS_FACET_NAMES.has(name)
    )
      return false;
    if (typeof entry.label !== "string") return false;
    if (!Array.isArray(entry.options)) return false;
    return true;
  }

  private isValidOption(value: unknown): value is StrataFacetOption {
    if (value === null || typeof value !== "object") return false;
    const entry = value as Record<string, unknown>;
    return typeof entry.value === "string" && typeof entry.label === "string";
  }

  render() {
    const action = safeHref(this.action);
    const facets = arrayProp<StrataFacet>(this.facets);
    return html`<form
      action=${action || ""}
      method=${this.method === "post" ? "post" : "get"}
      aria-label=${this.label || this.t("control.filter")}
      @submit=${this.handleSubmit}
    >
      ${facets
        .filter((f) => this.isValidFacet(f))
        .map((f) => {
          const selected = this.selectedValues(f.name);
          return html`<fieldset>
            <legend>${f.label}</legend>
            ${f.options
              .filter((o) => this.isValidOption(o))
              .map((o) => {
                const checked = selected.includes(o.value);
                return html`<strata-checkbox
                  name=${f.name}
                  value=${o.value}
                  ?checked=${checked}
                  @strata-input=${this.stopChildEvent}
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
          </fieldset>`;
        })}
      <slot></slot>
      <strata-button
        type="submit"
        variant="filled"
        size="small"
        label=${this.submitLabel || this.t("facet.apply")}
      ></strata-button>
    </form>`;
  }

  private stopChildEvent(event: Event) {
    // Child input/change events are implementation details; consumers listen
    // to the panel's single aggregate strata-change event.
    event.stopPropagation();
  }

  private handleSubmit(event: Event) {
    // A missing/unsafe action must never fall through to the current page URL.
    if (!safeHref(this.action)) event.preventDefault();
    this.dispatchEvent(
      new CustomEvent("strata-submit", {
        bubbles: true,
        composed: true,
        detail: { selected: { ...this.selected } },
      }),
    );
  }

  private toggleOption(facetName: string, value: string, event: Event) {
    // Checkbox emits a bubbling change event; the panel normalizes it into
    // one aggregate event so consumers never receive both child and parent.
    event.stopPropagation();
    // Los nombres reservados de Object.prototype nunca se escriben en
    // `selected`, aunque lleguen desde un checkbox mal formado.
    if (DANGEROUS_FACET_NAMES.has(facetName)) return;
    const current = Object.prototype.hasOwnProperty.call(
      this.selected,
      facetName,
    )
      ? this.selected[facetName]
      : [];
    const selected = new Set(Array.isArray(current) ? current : []);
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

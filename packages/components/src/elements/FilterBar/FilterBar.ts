import { css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { emitValueEvent } from "../../events.js";
import { parseItems } from "../../utils/items.js";
import "../Badge/Badge.js";

export interface StrataFilterFacet {
  name: string;
  label: string;
  options: string[];
}
export interface StrataFilterState {
  category: string;
  view: "list" | "grid";
  sort: "asc" | "desc";
  search?: string;
  filters?: Record<string, string>;
}
@customElement("strata-filter-bar")
export class StrataFilterBar extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--strata-space-3) var(--strata-space-4);
        min-width: 0;
      }
      .filters,
      .tools,
      .facets {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--strata-space-2);
        min-width: 0;
      }
      .filters {
        flex: 1 1 240px;
      }
      ul {
        display: flex;
        flex-wrap: wrap;
        gap: var(--strata-space-2);
        margin: 0;
        padding: 0;
        list-style: none;
      }
      .tools {
        gap: 2px;
      }
      .tool {
        display: inline-grid;
        place-items: center;
        width: 2rem;
        height: 2rem;
        border: 0;
        border-radius: var(--strata-radius-small);
        background: transparent;
        color: var(--strata-color-text-secondary);
        cursor: pointer;
      }
      .tool:hover,
      .tool[aria-pressed="true"] {
        background: var(--strata-color-surface-selected);
        color: var(--strata-color-text-primary);
      }
      .tool:focus-visible,
      input:focus-visible,
      select:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 2px;
      }
      .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        padding: 0;
        margin: -1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }
      .search {
        min-width: 10rem;
        max-width: 16rem;
        height: 2.25rem;
        padding-inline: var(--strata-space-3);
        border: 1px solid var(--strata-color-border);
        border-radius: var(--strata-radius-small);
        background: var(--strata-color-surface-page);
        color: var(--strata-color-text-primary);
        font: var(--strata-type-label-medium) var(--strata-font-sans);
      }
      select {
        min-height: 2.25rem;
        max-width: 100%;
        padding-inline: var(--strata-space-3);
        border: 1px solid var(--strata-color-border);
        border-radius: var(--strata-radius-small);
        background: var(--strata-color-surface-page);
        color: var(--strata-color-text-primary);
        font: var(--strata-type-label-medium) var(--strata-font-sans);
      }
      /* mode="form": declarative GET bar — the light-DOM form is laid out as
         a single aligned row on desktop and stacks on narrow screens. */
      :host([mode="form"]) {
        display: block;
      }
      :host([mode="form"]) .strata-filter-bar--form {
        display: contents;
      }
      ::slotted(form[method="get" i]) {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        gap: var(--strata-space-2) var(--strata-space-3);
      }
      ::slotted(fieldset) {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        gap: var(--strata-space-2) var(--strata-space-3);
        margin: 0;
        padding: 0;
        border: 0;
      }
      ::slotted(legend) {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
      }
      @media (max-width: 640px) {
        ::slotted(form[method="get" i]),
        ::slotted(fieldset) {
          flex-direction: column;
          align-items: stretch;
        }
      }
    `,
  ];
  @property({ type: String }) label = "";
  @property() items: string | unknown[] = "";
  @property({ type: String }) value = "";
  @property({ type: String, reflect: true }) view: "list" | "grid" = "list";
  @property({ type: String }) sort: "asc" | "desc" = "desc";
  @property({ type: String, attribute: "all-label" }) allLabel = "";
  @property({ type: Boolean }) hues = true;
  @property({ type: Boolean, attribute: "hide-tools" }) hideTools = false;
  /**
   * `form` renders a declarative GET filter bar: the light-DOM `<form
   * method="get">` is the source of truth and works without JS; STRATA
   * controls are slotted as children. `controls` (default) is the JS-driven
   * chip/facet UI.
   */
  @property({ type: String, reflect: true }) mode: "controls" | "form" =
    "controls";
  @property({ type: Boolean }) searchable = false;
  @property({ type: String }) search = "";
  @property() facets: string | StrataFilterFacet[] = "";
  @property() filterValues: string | Record<string, string> = {};
  @property({ type: String, attribute: "search-placeholder" })
  searchPlaceholder = "";
  @state() private facetState: Record<string, string> = {};

  private get parsedFacets(): StrataFilterFacet[] {
    if (Array.isArray(this.facets)) return this.facets;
    try {
      const parsed = JSON.parse(this.facets || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  private get selectedFacets(): Record<string, string> {
    if (typeof this.filterValues === "object") return this.filterValues;
    try {
      const parsed = JSON.parse(this.filterValues || "{}");
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return this.facetState;
    }
  }
  private set(
    patch: Partial<{
      value: string;
      view: "list" | "grid";
      sort: "asc" | "desc";
      search: string;
      filters: Record<string, string>;
    }>,
  ) {
    if (patch.filters) this.filterValues = patch.filters;
    Object.assign(this, patch);
    emitValueEvent(this, "strata-change", {
      category: this.value,
      view: this.view,
      sort: this.sort,
      search: this.search,
      filters: this.selectedFacets,
    } satisfies StrataFilterState);
  }
  private chip(label: string, value: string) {
    return html`<li>
      <strata-badge
        label=${label}
        hue=${this.hues && value ? "auto" : "neutral"}
        interactive
        ?pressed=${this.value === value}
        @click=${() => this.set({ value })}
      ></strata-badge>
    </li>`;
  }
  private onFacetChange(name: string, event: Event) {
    const value = (event.target as HTMLSelectElement).value;
    this.set({ filters: { ...this.selectedFacets, [name]: value } });
  }
  render() {
    if (this.mode === "form") {
      return html`<div class="strata-filter-bar--form"><slot></slot></div>`;
    }
    const items = parseItems(this.items);
    const facets = this.parsedFacets;
    return html`
      <div
        class="filters"
        role="group"
        aria-label=${this.label || this.t("control.filter")}
      >
        <ul>
          ${this.chip(this.allLabel || this.t("control.all"), "")}${items.map((item) => this.chip(item.label, item.label))}
        </ul>
      </div>
      ${this.searchable ? html`<input class="search" type="search" aria-label=${this.searchPlaceholder || this.t("field.search")} placeholder=${this.searchPlaceholder || this.t("field.search")} .value=${this.search} @input=${(e: Event) => this.set({ search: (e.target as HTMLInputElement).value })} />` : nothing}
      ${
        facets.length
          ? html`<div
              class="facets"
              role="group"
              aria-label=${this.t("control.additionalFilters")}
            >
              ${facets.map(
                (facet) =>
                  html`<label
                    ><span class="sr-only">${facet.label}</span
                    ><select
                      aria-label=${facet.label}
                      .value=${this.selectedFacets[facet.name] || ""}
                      @change=${(e: Event) => this.onFacetChange(facet.name, e)}
                    >
                      <option value="">
                        ${this.t("control.allOption", { label: facet.label })}
                      </option>
                      ${facet.options.map((option) => html`<option value=${option}>${option}</option>`)}
                    </select></label
                  >`,
              )}
            </div>`
          : nothing
      }
      ${
        this.hideTools
          ? nothing
          : html`<div
              class="tools"
              role="group"
              aria-label=${this.t("control.viewAndOrder")}
            >
              <button
                type="button"
                class="tool"
                aria-label=${this.t("control.listView")}
                aria-pressed=${String(this.view === "list")}
                @click=${() => this.set({ view: "list" })}
              >
                <iconify-icon icon="carbon:list-bulleted"></iconify-icon>
              </button>
              <button
                type="button"
                class="tool"
                aria-label=${this.t("control.gridView")}
                aria-pressed=${String(this.view === "grid")}
                @click=${() => this.set({ view: "grid" })}
              >
                <iconify-icon icon="carbon:grid"></iconify-icon>
              </button>
              <button
                type="button"
                class="tool"
                aria-label=${this.t("control.sortAscending")}
                aria-pressed=${String(this.sort === "asc")}
                @click=${() => this.set({ sort: "asc" })}
              >
                <iconify-icon icon="carbon:sort-ascending"></iconify-icon>
              </button>
              <button
                type="button"
                class="tool"
                aria-label=${this.t("control.sortDescending")}
                aria-pressed=${String(this.sort === "desc")}
                @click=${() => this.set({ sort: "desc" })}
              >
                <iconify-icon icon="carbon:sort-descending"></iconify-icon>
              </button>
            </div>`
      }
    `;
  }
}

/** Short public alias; the original tag remains supported for compatibility. */
@customElement("strata-filters")
export class StrataFilters extends StrataFilterBar {}

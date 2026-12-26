import { css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { emitValueEvent } from "../../events.js";
import { parseItems } from "../../utils/items.js";
import "../Badge/Badge.js";
import "../SearchField/SearchField.js";
import "../Select/Select.js";
import "../IconButton/IconButton.js";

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
      .facets,
      .criteria {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--strata-space-2);
        min-width: 0;
      }
      /* Search + facet selects form one criteria cluster: every control sits
         on the same 40px line with the same 8px rhythm. */
      .criteria {
        flex: 0 1 auto;
      }
      .filters {
        flex: 1 1 240px;
      }
      /* Chip group mirrors the .strata-badge-group contract (StrataFoundation):
         flex gap owns row/column separation — never line-height — so wrapped
         rows keep a constant rhythm at any width. */
      ul {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        align-content: flex-start;
        gap: var(--strata-space-2);
        margin: 0;
        padding: 0;
        list-style: none;
        min-width: 0;
      }
      .tools {
        gap: 2px;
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
      .search-field {
        display: block;
        flex: 1 1 10rem;
        min-width: 10rem;
        max-width: 16rem;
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
  private chip(label: string, value: string, disabled = false) {
    return html`<li>
      <strata-badge
        label=${label}
        hue=${this.hues && value ? "auto" : "neutral"}
        interactive
        ?pressed=${this.value === value}
        ?disabled=${disabled}
        @click=${() => {
          if (!disabled) this.set({ value });
        }}
      ></strata-badge>
    </li>`;
  }
  private onFacetChange(name: string, event: CustomEvent<{ value: string }>) {
    const value = event.detail.value;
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
          ${this.chip(this.allLabel || this.t("control.all"), "")}${items.map((item) => this.chip(item.label, item.label, item.disabled === true))}
        </ul>
      </div>
      ${
        this.searchable || facets.length
          ? html`<div class="criteria">
              ${
                this.searchable
                  ? html`<strata-search-field
                      class="search-field"
                      label=${this.searchPlaceholder || this.t("field.search")}
                      placeholder=${
                        this.searchPlaceholder || this.t("field.search")
                      }
                      .value=${this.search}
                      @strata-input=${(e: CustomEvent<{ value: string }>) =>
                        this.set({ search: e.detail.value })}
                    ></strata-search-field>`
                  : nothing
              }
              ${
                facets.length
                  ? html`<div
                      class="facets"
                      role="group"
                      aria-label=${this.t("control.additionalFilters")}
                    >
                      ${facets.map(
                        (facet) =>
                          html`<strata-select
                            label=${facet.label}
                            hide-label
                            .options=${["", ...facet.options]}
                            .value=${this.selectedFacets[facet.name] || ""}
                            @strata-change=${(
                              e: CustomEvent<{ value: string }>,
                            ) => this.onFacetChange(facet.name, e)}
                          ></strata-select>`,
                      )}
                    </div>`
                  : nothing
              }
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
              <strata-icon-button
                size="small"
                label=${this.t("control.listView")}
                icon="carbon:list-bulleted"
                ?pressed=${this.view === "list"}
                @click=${() => this.set({ view: "list" })}
              ></strata-icon-button>
              <strata-icon-button
                size="small"
                label=${this.t("control.gridView")}
                icon="carbon:grid"
                ?pressed=${this.view === "grid"}
                @click=${() => this.set({ view: "grid" })}
              ></strata-icon-button>
              <strata-icon-button
                size="small"
                label=${this.t("control.sortAscending")}
                icon="carbon:sort-ascending"
                ?pressed=${this.sort === "asc"}
                @click=${() => this.set({ sort: "asc" })}
              ></strata-icon-button>
              <strata-icon-button
                size="small"
                label=${this.t("control.sortDescending")}
                icon="carbon:sort-descending"
                ?pressed=${this.sort === "desc"}
                @click=${() => this.set({ sort: "desc" })}
              ></strata-icon-button>
            </div>`
      }
    `;
  }
}

/** Short public alias; the original tag remains supported for compatibility. */
@customElement("strata-filters")
export class StrataFilters extends StrataFilterBar {}

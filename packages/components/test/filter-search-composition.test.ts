import { afterEach, beforeAll, describe, expect, it } from "vitest";
import { installFormInternalsPolyfill } from "./helpers/form-internals-polyfill.js";
import "../src/elements/index.js";
import { StrataFilterBar } from "../src/elements/FilterBar/FilterBar.js";
import { StrataFacetPanel } from "../src/elements/FacetPanel/FacetPanel.js";

beforeAll(() => {
  installFormInternalsPolyfill();
});

afterEach(() => {
  document.body.innerHTML = "";
});

describe("FilterBar and SearchField composition", () => {
  it("uses the shared SearchField and forwards its input value in the existing filter state", async () => {
    const bar = document.createElement("strata-filter-bar") as StrataFilterBar;
    bar.searchable = true;
    bar.search = "initial";
    document.body.append(bar);
    await bar.updateComplete;

    const search = bar.shadowRoot!.querySelector(
      "strata-search-field",
    ) as HTMLElement & {
      value: string;
      updateComplete: Promise<unknown>;
    };
    expect(search).toBeTruthy();
    expect(search.value).toBe("initial");

    const events: CustomEvent[] = [];
    bar.addEventListener("strata-change", (event) =>
      events.push(event as CustomEvent),
    );
    search.dispatchEvent(
      new CustomEvent("strata-input", {
        bubbles: true,
        composed: true,
        detail: { value: "updated" },
      }),
    );
    await bar.updateComplete;

    expect(bar.search).toBe("updated");
    expect(events).toHaveLength(1);
    expect(events[0].detail).toMatchObject({
      value: {
        search: "updated",
        filters: {},
      },
    });
  });
});

describe("FacetPanel multi-value contract", () => {
  it("keeps multiple selected values for the same facet", async () => {
    const panel = document.createElement(
      "strata-facet-panel",
    ) as StrataFacetPanel;
    panel.facets = [
      {
        name: "status",
        label: "Status",
        options: [
          { label: "Open", value: "open" },
          { label: "Closed", value: "closed" },
        ],
      },
    ];
    panel.selected = { status: ["open", "closed"] };
    document.body.append(panel);
    await panel.updateComplete;

    const checkboxes = Array.from(
      panel.shadowRoot!.querySelectorAll("strata-checkbox"),
    ) as (HTMLElement & { checked: boolean })[];
    expect(checkboxes).toHaveLength(2);
    expect(checkboxes.every((cb) => cb.checked)).toBe(true);
    expect(checkboxes.map((cb) => cb.getAttribute("name"))).toEqual([
      "status",
      "status",
    ]);
    expect(checkboxes.map((cb) => cb.getAttribute("value"))).toEqual([
      "open",
      "closed",
    ]);
  });
});

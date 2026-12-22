import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/index.js";

type FilterBar = HTMLElement & {
  items: string;
  facets: unknown;
  filterValues: unknown;
  searchable: boolean;
  hideTools: boolean;
  view: "list" | "grid";
  sort: "asc" | "desc";
  updateComplete: Promise<unknown>;
};

async function mountFilterBar(
  attrs: Record<string, unknown> = {},
): Promise<FilterBar> {
  const el = document.createElement("strata-filter-bar") as FilterBar;
  for (const [k, v] of Object.entries(attrs)) {
    (el as unknown as Record<string, unknown>)[k] = v;
  }
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("strata-filter-bar", () => {
  it("registra el custom element strata-filter-bar", () => {
    expect(customElements.get("strata-filter-bar")).toBeDefined();
    expect(customElements.get("strata-filters")).toBeDefined();
  });

  it("renderiza chips de categoría con strata-badge (todos + ítems)", async () => {
    const el = await mountFilterBar({ items: "Arte|Ciencia|Historia" });
    const chips = el.shadowRoot!.querySelectorAll<HTMLElement>("strata-badge");
    // "All" + 3 ítems = 4 chips
    expect(chips).toHaveLength(4);
    expect((chips[1] as any).label).toBe("Arte");
    expect((chips[2] as any).label).toBe("Ciencia");
    expect((chips[3] as any).label).toBe("Historia");
    el.remove();
  });

  it("usa variant='filter' en los badges de categoría", async () => {
    const el = await mountFilterBar({ items: "Arte|Ciencia" });
    const chips = el.shadowRoot!.querySelectorAll<HTMLElement>("strata-badge");
    for (const chip of chips) {
      expect(chip.getAttribute("variant")).toBe("filter");
    }
    el.remove();
  });

  it("usa strata-select para facetas (no select nativo)", async () => {
    const el = await mountFilterBar({
      facets: JSON.stringify([
        { name: "status", label: "Estado", options: ["Borrador", "Publicado"] },
      ]),
    });
    const nativeSelect = el.shadowRoot?.querySelector("select");
    expect(nativeSelect).toBeNull();
    const strataSelect = el.shadowRoot?.querySelector("strata-select");
    expect(strataSelect).toBeTruthy();
    el.remove();
  });

  it("emite strata-change al seleccionar una faceta mediante strata-select", async () => {
    const el = await mountFilterBar({
      facets: JSON.stringify([
        { name: "status", label: "Estado", options: ["Borrador", "Publicado"] },
      ]),
    });
    const changes: unknown[] = [];
    el.addEventListener("strata-change", (e) => {
      changes.push((e as CustomEvent).detail.value);
    });
    const strataSelect = el.shadowRoot?.querySelector("strata-select")!;
    strataSelect.dispatchEvent(
      new CustomEvent("strata-change", {
        bubbles: true,
        composed: true,
        detail: { value: "Publicado" },
      }),
    );
    await el.updateComplete;
    // El objeto de estado completo debe aparecer entre los cambios capturados
    expect(
      changes.some(
        (c) =>
          typeof c === "object" &&
          c !== null &&
          "filters" in c &&
          (c as unknown as { filters: Record<string, string> }).filters
            .status === "Publicado" &&
          (c as unknown as { search: string }).search === "",
      ),
    ).toBe(true);
    el.remove();
  });

  it("cambia la vista mediante strata-icon-button", async () => {
    const el = await mountFilterBar();
    const changes: unknown[] = [];
    el.addEventListener("strata-change", (e) => {
      changes.push((e as CustomEvent).detail.value);
    });
    const gridButton = el.shadowRoot?.querySelector(
      'strata-icon-button[icon="carbon:grid"]',
    ) as HTMLElement;
    gridButton.click();
    await el.updateComplete;
    expect(
      changes.some(
        (c) =>
          typeof c === "object" &&
          c !== null &&
          (c as unknown as { view: string }).view === "grid",
      ),
    ).toBe(true);
    el.remove();
  });

  it("cambia el orden mediante strata-icon-button", async () => {
    const el = await mountFilterBar();
    const changes: unknown[] = [];
    el.addEventListener("strata-change", (e) => {
      changes.push((e as CustomEvent).detail.value);
    });
    const ascButton = el.shadowRoot?.querySelector(
      'strata-icon-button[icon="carbon:sort-ascending"]',
    ) as HTMLElement;
    ascButton.click();
    await el.updateComplete;
    expect(
      changes.some(
        (c) =>
          typeof c === "object" &&
          c !== null &&
          (c as unknown as { sort: string }).sort === "asc",
      ),
    ).toBe(true);
    el.remove();
  });

  it("usa strata-search-field cuando searchable=true", async () => {
    const el = await mountFilterBar({ searchable: true });
    const searchField = el.shadowRoot?.querySelector("strata-search-field");
    expect(searchField).toBeTruthy();
    el.remove();
  });

  it("no renderiza strata-search-field cuando searchable=false (default)", async () => {
    const el = await mountFilterBar();
    const searchField = el.shadowRoot?.querySelector("strata-search-field");
    expect(searchField).toBeNull();
    el.remove();
  });

  it("emite evento strata-change con estado completo al hacer clic en un chip", async () => {
    const el = await mountFilterBar({ items: "Arte|Ciencia" });
    let detail: unknown;
    el.addEventListener("strata-change", (e) => {
      detail = (e as CustomEvent).detail.value;
    });
    // chips[0] = "All", chips[1] = "Arte", chips[2] = "Ciencia"
    const chips = el.shadowRoot!.querySelectorAll<HTMLElement>("strata-badge");
    (chips[2] as HTMLElement).click();
    await el.updateComplete;
    expect(detail).toMatchObject({
      category: "Ciencia",
      view: "list",
      sort: "desc",
      search: "",
      filters: {},
    });
    el.remove();
  });
});

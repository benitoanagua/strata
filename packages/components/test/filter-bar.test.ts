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

  it("usa el Badge base interactivo en los chips de categoría", async () => {
    const el = await mountFilterBar({ items: "Arte|Ciencia" });
    const chips = el.shadowRoot!.querySelectorAll<HTMLElement>("strata-badge");
    for (const chip of chips) {
      // No existe una variante visual paralela: los chips son el Badge
      // estándar en modo interactivo.
      expect(chip.hasAttribute("variant")).toBe(false);
      expect((chip as any).interactive).toBe(true);
    }
    el.remove();
  });

  it("renderiza los chips como badges interactivos (button + aria-pressed)", async () => {
    const el = await mountFilterBar({ items: "Arte|Ciencia", value: "Arte" });
    const chips = el.shadowRoot!.querySelectorAll<HTMLElement>("strata-badge");
    const pressedStates: string[] = [];
    for (const chip of chips) {
      const badge = chip as HTMLElement & {
        interactive: boolean;
        updateComplete: Promise<unknown>;
      };
      expect(badge.interactive).toBe(true);
      await badge.updateComplete;
      const control = badge.shadowRoot!.querySelector("button");
      // El chip es un <button> real: Enter/Espacio y foco visible nativos.
      expect(control).toBeTruthy();
      expect(control!.classList.contains("strata-badge--interactive")).toBe(
        true,
      );
      pressedStates.push(control!.getAttribute("aria-pressed")!);
    }
    // "Todos" (value="") + Arte seleccionado + Ciencia sin seleccionar.
    expect(pressedStates).toEqual(["false", "true", "false"]);
    el.remove();
  });

  it("conmuta aria-pressed al seleccionar y volver a Todos", async () => {
    const el = await mountFilterBar({ items: "Arte|Ciencia" });
    const chips = el.shadowRoot!.querySelectorAll<HTMLElement>("strata-badge");
    const pressedOf = async (index: number) => {
      const badge = chips[index] as HTMLElement & {
        updateComplete: Promise<unknown>;
      };
      await badge.updateComplete;
      return badge
        .shadowRoot!.querySelector("button")!
        .getAttribute("aria-pressed");
    };
    // Estado inicial: "Todos" seleccionado.
    expect(await pressedOf(0)).toBe("true");
    expect(await pressedOf(1)).toBe("false");
    // Seleccionar Arte.
    chips[1].click();
    await el.updateComplete;
    expect(await pressedOf(0)).toBe("false");
    expect(await pressedOf(1)).toBe("true");
    // Volver a "Todos".
    chips[0].click();
    await el.updateComplete;
    expect(await pressedOf(0)).toBe("true");
    expect(await pressedOf(1)).toBe("false");
    el.remove();
  });

  it("soporta categorías deshabilitadas sin emitir strata-change", async () => {
    const el = await mountFilterBar({
      items: JSON.stringify([
        { label: "Arte" },
        { label: "Ciencia", disabled: true },
      ]),
    });
    const chips = el.shadowRoot!.querySelectorAll<HTMLElement>("strata-badge");
    const disabledChip = chips[2] as HTMLElement & {
      disabled: boolean;
      updateComplete: Promise<unknown>;
    };
    expect(disabledChip.disabled).toBe(true);
    await disabledChip.updateComplete;
    const button = disabledChip.shadowRoot!.querySelector("button")!;
    expect(button.disabled).toBe(true);
    let fired = false;
    el.addEventListener("strata-change", () => {
      fired = true;
    });
    disabledChip.click();
    button.click();
    await el.updateComplete;
    expect(fired).toBe(false);
    el.remove();
  });

  it("resuelve tonos de taxonomía vía hue=auto sobre tokens semánticos", async () => {
    const el = await mountFilterBar({ items: "Arte|Ciencia" });
    const chips = el.shadowRoot!.querySelectorAll<HTMLElement>("strata-badge");
    // "Todos" no lleva tono; las categorías usan hue="auto".
    expect((chips[0] as any).hue).toBe("neutral");
    expect((chips[1] as any).hue).toBe("auto");
    for (const chip of [chips[1], chips[2]]) {
      const badge = chip as HTMLElement & {
        updateComplete: Promise<unknown>;
      };
      await badge.updateComplete;
      const control = badge.shadowRoot!.querySelector("[data-hue]")!;
      expect(control.getAttribute("data-hue")).not.toBe("neutral");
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

  it("agrupa búsqueda y facetas en un cluster criteria con selects hide-label", async () => {
    const el = await mountFilterBar({
      searchable: true,
      facets: JSON.stringify([
        { name: "status", label: "Estado", options: ["Borrador", "Publicado"] },
      ]),
    });
    const criteria = el.shadowRoot!.querySelector(".criteria")!;
    expect(criteria).toBeTruthy();
    expect(criteria.querySelector("strata-search-field")).toBeTruthy();
    const facets = criteria.querySelector(".facets")!;
    expect(facets).toBeTruthy();
    const select = facets.querySelector("strata-select")!;
    // La etiqueta del faceto sigue nombrando el control pero no ocupa una
    // fila visible que desalinee la barra.
    expect(select.getAttribute("label")).toBe("Estado");
    expect(select.hasAttribute("hide-label")).toBe(true);
    el.remove();
  });

  it("no renderiza el cluster criteria sin búsqueda ni facetas", async () => {
    const el = await mountFilterBar();
    expect(el.shadowRoot!.querySelector(".criteria")).toBeNull();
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

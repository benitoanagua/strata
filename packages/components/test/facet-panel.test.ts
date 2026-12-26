import { afterEach, describe, expect, it, vi } from "vitest";
import "../src/elements/index.ts";

type FacetPanelElement = HTMLElement & {
  facets: Array<{
    name: string;
    label: string;
    options: Array<{ label: string; value: string; count?: number }>;
  }>;
  selected: Record<string, string[]>;
  updateComplete: Promise<unknown>;
};

async function mount(): Promise<FacetPanelElement> {
  const panel = document.createElement(
    "strata-facet-panel",
  ) as FacetPanelElement;
  panel.facets = [
    {
      name: "status",
      label: "Status",
      options: [
        { label: "Draft", value: "draft", count: 3 },
        { label: "Published", value: "published", count: 8 },
      ],
    },
    {
      name: "type",
      label: "Type",
      options: [{ label: "Article", value: "article" }],
    },
  ];
  document.body.append(panel);
  await panel.updateComplete;
  await Promise.all(
    [...(panel.shadowRoot?.querySelectorAll("strata-checkbox") ?? [])].map(
      (checkbox) =>
        (checkbox as HTMLElement & { updateComplete: Promise<unknown> })
          .updateComplete,
    ),
  );
  return panel;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("strata-facet-panel", () => {
  it("renders semantic fieldsets and checkbox options", async () => {
    const panel = await mount();
    expect(panel.shadowRoot?.querySelector("form[aria-label]")).toBeTruthy();
    expect(panel.shadowRoot?.querySelectorAll("fieldset")).toHaveLength(2);
    expect(panel.shadowRoot?.querySelectorAll("strata-checkbox")).toHaveLength(
      3,
    );
    expect(panel.shadowRoot?.textContent).toContain("Draft");
    expect(panel.shadowRoot?.textContent).toContain("Published");
    panel.remove();
  });

  it("emits exactly one aggregate change for each checkbox interaction", async () => {
    const panel = await mount();
    const changes = vi.fn();
    const inputs = vi.fn();
    panel.addEventListener("strata-change", changes);
    panel.addEventListener("strata-input", inputs);
    const checkbox = panel.shadowRoot?.querySelector(
      "strata-checkbox",
    ) as HTMLElement & { updateComplete: Promise<unknown> };
    checkbox.shadowRoot?.querySelector<HTMLInputElement>("input")?.click();
    await checkbox.updateComplete;
    await panel.updateComplete;

    expect(changes).toHaveBeenCalledTimes(1);
    expect(inputs).not.toHaveBeenCalled();
    expect((changes.mock.calls[0][0] as CustomEvent).detail).toEqual({
      facet: "status",
      value: "draft",
      selected: { status: ["draft"] },
    });
    expect(panel.selected.status).toEqual(["draft"]);
    panel.remove();
  });

  it("supports toggling multiple values and removing a selected value", async () => {
    const panel = await mount();
    const checkbox = (value: string) =>
      [...(panel.shadowRoot?.querySelectorAll("strata-checkbox") ?? [])].find(
        (item) => item.getAttribute("value") === value,
      ) as HTMLElement & {
        updateComplete: Promise<unknown>;
      };

    for (const value of ["draft", "published"]) {
      checkbox(value)
        .shadowRoot?.querySelector<HTMLInputElement>("input")
        ?.click();
      await checkbox(value).updateComplete;
      await panel.updateComplete;
    }
    expect(panel.selected.status).toEqual(["draft", "published"]);

    checkbox("draft")
      .shadowRoot?.querySelector<HTMLInputElement>("input")
      ?.click();
    await checkbox("draft").updateComplete;
    await panel.updateComplete;
    expect(panel.selected.status).toEqual(["published"]);
    panel.remove();
  });

  it("does not submit an unsafe action URL", async () => {
    const panel = await mount();
    panel.setAttribute("action", "javascript:alert(1)");
    await panel.updateComplete;
    expect(
      panel.shadowRoot?.querySelector("form")?.getAttribute("action"),
    ).toBe("");
    panel.remove();
  });

  it("ignora facets con nombres de propiedad reservados (__proto__, constructor, toString)", async () => {
    const panel = document.createElement(
      "strata-facet-panel",
    ) as FacetPanelElement;
    panel.facets = [
      {
        name: "__proto__",
        label: "Proto",
        options: [{ label: "X", value: "x" }],
      },
      {
        name: "constructor",
        label: "Ctor",
        options: [{ label: "Y", value: "y" }],
      },
      { name: "toString", label: "TS", options: [{ label: "Z", value: "z" }] },
      {
        name: "status",
        label: "Status",
        options: [{ label: "Draft", value: "draft" }],
      },
    ];
    document.body.append(panel);
    await panel.updateComplete;
    expect(panel.shadowRoot?.querySelectorAll("fieldset")).toHaveLength(1);
    expect(panel.shadowRoot?.querySelectorAll("strata-checkbox")).toHaveLength(
      1,
    );
    // La lectura de la selección no expone el prototipo ni falla.
    expect(panel.selected).toEqual({});
    panel.remove();
  });

  it("ignora facets con estructura incompleta", async () => {
    const panel = document.createElement(
      "strata-facet-panel",
    ) as FacetPanelElement;
    panel.facets = [
      { label: "Sin nombre", options: [{ label: "A", value: "a" }] },
      { name: "x", options: [{ label: "A", value: "a" }] },
      { name: "y", label: "Y" },
      { name: "z", label: "Z", options: "no-es-array" as any },
      { name: "ok", label: "OK", options: [{ label: "A", value: "a" }] },
    ] as any;
    document.body.append(panel);
    await panel.updateComplete;
    expect(panel.shadowRoot?.querySelectorAll("fieldset")).toHaveLength(1);
    expect(panel.shadowRoot?.querySelectorAll("strata-checkbox")).toHaveLength(
      1,
    );
    panel.remove();
  });

  it("ignora opciones con estructura incompleta o no objetos", async () => {
    const panel = document.createElement(
      "strata-facet-panel",
    ) as FacetPanelElement;
    panel.facets = [
      {
        name: "status",
        label: "Status",
        options: [
          { label: "A", value: "a" },
          { value: "b" },
          { label: "C" },
          { label: "D", value: "d" },
          "string-option",
          null,
        ] as any,
      },
    ];
    document.body.append(panel);
    await panel.updateComplete;
    expect(panel.shadowRoot?.querySelectorAll("strata-checkbox")).toHaveLength(
      2,
    );
    panel.remove();
  });

  it("no falla con facets vacíos ni selected con valores no array", async () => {
    const panel = document.createElement(
      "strata-facet-panel",
    ) as FacetPanelElement;
    panel.facets = [];
    panel.selected = { status: "draft" as unknown as string[] };
    document.body.append(panel);
    await panel.updateComplete;
    expect(panel.shadowRoot?.querySelector("form")).toBeTruthy();
    expect(panel.shadowRoot?.querySelectorAll("strata-checkbox")).toHaveLength(
      0,
    );
    panel.remove();
  });

  it("emite strata-submit con el estado seleccionado al enviar el formulario", async () => {
    const panel = await mount();
    const submits: unknown[] = [];
    panel.addEventListener("strata-submit", (event) =>
      submits.push((event as CustomEvent).detail.selected),
    );
    const checkbox = panel.shadowRoot?.querySelector(
      'strata-checkbox[value="draft"]',
    ) as HTMLElement & { updateComplete: Promise<unknown> };
    checkbox.shadowRoot?.querySelector<HTMLInputElement>("input")?.click();
    await checkbox.updateComplete;
    await panel.updateComplete;
    const form = panel.shadowRoot?.querySelector("form")!;
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );
    await panel.updateComplete;
    expect(submits).toHaveLength(1);
    expect(submits[0]).toEqual({ status: ["draft"] });
    panel.remove();
  });
});

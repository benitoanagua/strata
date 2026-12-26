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
    expect(
      panel.shadowRoot?.querySelectorAll("strata-checkbox"),
    ).toHaveLength(3);
    expect(panel.shadowRoot?.textContent).toContain("Draft");
    expect(panel.shadowRoot?.textContent).toContain("Published");
    panel.remove();
  });

  it(
    "emits exactly one aggregate change for each checkbox interaction",
    async () => {
      const panel = await mount();
      const changes = vi.fn();
      panel.addEventListener("strata-change", changes);
      const checkbox = panel.shadowRoot?.querySelector(
        "strata-checkbox",
      ) as HTMLElement & { updateComplete: Promise<unknown> };
      checkbox.shadowRoot?.querySelector<HTMLInputElement>("input")?.click();
      await checkbox.updateComplete;
      await panel.updateComplete;

      expect(changes).toHaveBeenCalledTimes(1);
      expect((changes.mock.calls[0][0] as CustomEvent).detail).toEqual({
        facet: "status",
        value: "draft",
        selected: { status: ["draft"] },
      });
      expect(panel.selected.status).toEqual(["draft"]);
      panel.remove();
    },
  );

  it(
    "supports toggling multiple values and removing a selected value",
    async () => {
      const panel = await mount();
      const checkbox = (value: string) =>
        [
          ...(panel.shadowRoot?.querySelectorAll("strata-checkbox") ?? []),
        ].find(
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
    },
  );

  it("does not submit an unsafe action URL", async () => {
    const panel = await mount();
    panel.setAttribute("action", "javascript:alert(1)");
    await panel.updateComplete;
    expect(
      panel.shadowRoot?.querySelector("form")?.getAttribute("action"),
    ).toBe("");
    panel.remove();
  });
});

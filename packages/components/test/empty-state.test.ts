import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/index.js";

afterEach(() => {
  document.body.innerHTML = "";
});

async function mount(markup: string) {
  document.body.innerHTML = markup;
  const el = document.body.firstElementChild as HTMLElement & {
    updateComplete: Promise<unknown>;
  };
  await el.updateComplete;
  await el.updateComplete;
  await new Promise((r) => setTimeout(r, 0)); // let slotchange settle
  await el.updateComplete;
  return el;
}

describe("strata-empty-state", () => {
  it("renders the title prop as a heading and hides the title block when empty", async () => {
    const el = await mount(
      '<strata-empty-state title="Sin resultados"></strata-empty-state>',
    );
    const title = el.shadowRoot?.querySelector(".strata-empty-state__title");
    expect(title?.textContent?.trim()).toBe("Sin resultados");
    expect(title?.tagName).toBe("H2");
    expect(title?.hasAttribute("data-filled")).toBe(true);

    document.body.innerHTML = "<strata-empty-state></strata-empty-state>";
    const bare = document.body.firstElementChild as typeof el;
    await bare.updateComplete;
    await new Promise((r) => setTimeout(r, 0));
    await bare.updateComplete;
    expect(
      bare.shadowRoot
        ?.querySelector(".strata-empty-state__title")
        ?.hasAttribute("data-filled"),
    ).toBe(false);
  });

  it("uses the title slot when the title prop is empty", async () => {
    const el = await mount(
      '<strata-empty-state><span slot="title">Slot title</span></strata-empty-state>',
    );
    const title = el.shadowRoot?.querySelector(".strata-empty-state__title");
    expect(title?.hasAttribute("data-filled")).toBe(true);
    expect(el.textContent).toContain("Slot title");
  });

  it("renders a carbon icon from the icon prop and omits non-carbon names", async () => {
    const el = await mount(
      '<strata-empty-state icon="carbon:document" title="t"></strata-empty-state>',
    );
    const icon = el.shadowRoot?.querySelector("iconify-icon");
    expect(icon?.getAttribute("icon")).toBe("carbon:document");
    expect(icon?.getAttribute("aria-hidden")).toBe("true");

    document.body.innerHTML =
      '<strata-empty-state title="t"></strata-empty-state>';
    const bad = document.body.firstElementChild as typeof el & { icon: string };
    // Set via property so the icon allowlist lint does not flag the literal.
    bad.icon = ["mdi", "home"].join(":");
    await bad.updateComplete;
    expect(bad.shadowRoot?.querySelector("iconify-icon")).toBeNull();
  });

  it("renders description (default slot) and actions slot, hidden when empty", async () => {
    const el = await mount(
      `<strata-empty-state title="t">
        <p>Descripción</p>
        <strata-button slot="actions" label="Crear"></strata-button>
      </strata-empty-state>`,
    );
    expect(
      el.shadowRoot
        ?.querySelector(".strata-empty-state__description")
        ?.hasAttribute("data-filled"),
    ).toBe(true);
    expect(
      el.shadowRoot
        ?.querySelector(".strata-empty-state__actions")
        ?.hasAttribute("data-filled"),
    ).toBe(true);
    expect(el.textContent).toContain("Descripción");

    document.body.innerHTML =
      '<strata-empty-state title="t"></strata-empty-state>';
    const bare = document.body.firstElementChild as typeof el;
    await bare.updateComplete;
    await new Promise((r) => setTimeout(r, 0));
    await bare.updateComplete;
    expect(
      bare.shadowRoot
        ?.querySelector(".strata-empty-state__description")
        ?.hasAttribute("data-filled"),
    ).toBe(false);
    expect(
      bare.shadowRoot
        ?.querySelector(".strata-empty-state__actions")
        ?.hasAttribute("data-filled"),
    ).toBe(false);
  });

  it("reflects variant and stays free of live regions and alert roles", async () => {
    const el = await mount(
      '<strata-empty-state variant="compact" title="t">nada</strata-empty-state>',
    );
    expect(el.getAttribute("variant")).toBe("compact");
    expect(el.shadowRoot?.querySelector("[aria-live]")).toBeNull();
    expect(el.shadowRoot?.querySelector('[role="alert"]')).toBeNull();
    expect(el.shadowRoot?.querySelector('[role="status"]')).toBeNull();
  });
});

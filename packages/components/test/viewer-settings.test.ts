import { describe, it, expect } from "vitest";
import "../src/elements/index.ts";
import { floatingLayerRoot } from "../src/utils/floating-layer.js";
import "../src/extras/viewer-settings.js";

async function mount() {
  const el = document.createElement("strata-viewer-settings") as HTMLElement & {
    theme: string;
    surface: string;
    viewport: string;
    motion: string;
    open: boolean;
    updateComplete: Promise<unknown>;
  };
  document.body.appendChild(el);
  await el.updateComplete;
  await el.updateComplete;
  return el;
}

function toggle(el: HTMLElement) {
  return el.shadowRoot?.querySelector(".vs-toggle") as HTMLElement;
}

describe("strata-viewer-settings", () => {
  it("renders a collapsed settings toggle", async () => {
    const el = await mount();
    const btn = toggle(el);
    expect(btn).toBeTruthy();
    expect(btn.getAttribute("aria-expanded")).toBe("false");
    const popover = el.shadowRoot?.querySelector(
      "strata-popover",
    ) as HTMLElement & {
      open: boolean;
      updateComplete: Promise<unknown>;
    };
    await popover.updateComplete;
    expect(
      popover.shadowRoot
        ?.querySelector(".strata-popover")
        ?.hasAttribute("hidden"),
    ).toBe(true);
    el.remove();
  });

  it("opens the panel and shows the four settings", async () => {
    const el = await mount();
    const popover = el.shadowRoot?.querySelector("strata-popover") as HTMLElement & {
      open: boolean;
      updateComplete: Promise<unknown>;
    };
    toggle(el).click();
    await popover.updateComplete;
    await el.updateComplete;
    expect(popover.open).toBe(true);
    expect(toggle(el).getAttribute("aria-expanded")).toBe("true");
    expect(
      popover.shadowRoot?.querySelector(".strata-popover")?.hasAttribute("hidden"),
    ).toBe(false);
    const selects = el.shadowRoot?.querySelectorAll("strata-select");
    expect(selects).toHaveLength(4);
    for (const select of selects ?? []) {
      const options =
        floatingLayerRoot(select)?.querySelectorAll('[role="option"]');
      expect(options?.length).toBeGreaterThan(0);
    }
    el.remove();
  });

  it("emits strata-change with the full settings object", async () => {
    const el = await mount();
    const events: unknown[] = [];
    el.addEventListener("strata-change", (e) =>
      events.push((e as CustomEvent).detail.value),
    );
    // Simulate a strata-select change coming from the panel.
    const select = el.shadowRoot?.querySelector(
      'strata-select[label="Theme"]',
    ) as HTMLElement & { theme?: string };
    select.dispatchEvent(
      new CustomEvent("strata-change", {
        bubbles: true,
        composed: true,
        detail: { value: "dark" },
      }),
    );
    await el.updateComplete;
    expect(el.getAttribute("theme")).toBe("dark");
    expect(events).toEqual([
      {
        theme: "dark",
        surface: "auto",
        viewport: "desktop",
        motion: "system",
      },
    ]);
    el.remove();
  });

  it("closes on Escape", async () => {
    const el = await mount();
    toggle(el).click();
    await el.updateComplete;
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    const popover = el.shadowRoot?.querySelector(
      "strata-popover",
    ) as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    await popover.updateComplete;
    await el.updateComplete;
    expect(toggle(el).getAttribute("aria-expanded")).toBe("false");
    el.remove();
  });

  it(
    "closes on outside pointerdown and removes the listener on disconnect",
    async () => {
    const el = await mount();
    toggle(el).click();
    const popover = el.shadowRoot?.querySelector("strata-popover") as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    await popover.updateComplete;
    document.body.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    await popover.updateComplete;
    await el.updateComplete;
    expect(toggle(el).getAttribute("aria-expanded")).toBe("false");
    // Re-open then disconnect: no leaked listeners throw.
    toggle(el).click();
    await el.updateComplete;
    el.remove();
      document.body.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    },
  );

  it(
    "keeps the panel open when pointerdown lands in a select's floating layer",
    async () => {
    const el = await mount();
    toggle(el).click();
    await el.updateComplete;
    const select = el.shadowRoot?.querySelector(
      'strata-select[label="Theme"]',
    ) as HTMLElement & { updateComplete: Promise<unknown> };
    // Open the select so its listbox exists in the body-level floating layer.
    select.shadowRoot
      ?.querySelector(".strata-select__trigger")
      ?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await select.updateComplete;
    await select.updateComplete;
    const option = floatingLayerRoot(select)?.querySelector(
      '[role="option"]',
    ) as HTMLElement;
    expect(option).toBeTruthy();
    option.dispatchEvent(
      new MouseEvent("pointerdown", { bubbles: true, composed: true }),
    );
    await el.updateComplete;
    expect(toggle(el).getAttribute("aria-expanded")).toBe("true");
      el.remove();
    },
  );
});

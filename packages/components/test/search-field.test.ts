import { describe, it, expect, vi } from "vitest";
import "../src/elements/index.ts";

async function mount(props: Record<string, unknown> = {}) {
  const el = document.createElement("strata-search-field") as HTMLElement & {
    value: string;
    updateComplete: Promise<unknown>;
  };
  for (const [name, value] of Object.entries(props)) {
    (el as unknown as Record<string, unknown>)[name] = value;
  }
  document.body.appendChild(el);
  await el.updateComplete;
  await el.updateComplete;
  return el;
}

function inner(el: HTMLElement) {
  return el.shadowRoot!.querySelector(".strata-search-field")!;
}

function clearButton(el: HTMLElement) {
  return el.shadowRoot!.querySelector<HTMLButtonElement>(
    ".strata-search-field__clear",
  );
}

describe("strata-search-field clear button", () => {
  it("hides the clear button when the value is empty", async () => {
    const el = await mount({ value: "" });
    expect(clearButton(el)).toBeNull();
    el.remove();
  });

  it("shows a carbon:close icon clear button when there is a value", async () => {
    const el = await mount({ value: "strata" });
    await el.updateComplete;
    const button = clearButton(el);
    expect(button).not.toBeNull();
    const icon = button?.querySelector('iconify-icon[icon="carbon:close"]');
    expect(icon).not.toBeNull();
    expect(button?.getAttribute("aria-label")).toBe("Clear");
    el.remove();
  });

  it("translates the clear aria-label to Spanish", async () => {
    document.documentElement.lang = "es";
    try {
      const el = await mount({ value: "strata" });
      await el.updateComplete;
      expect(clearButton(el)?.getAttribute("aria-label")).toBe("Limpiar");
      el.remove();
    } finally {
      document.documentElement.lang = "";
    }
  });

  it("clears the value and emits strata-input and strata-change", async () => {
    const el = await mount({ value: "strata" });
    await el.updateComplete;
    const input = el.shadowRoot!.querySelector<HTMLInputElement>("input")!;
    expect(input.value).toBe("strata");

    const emitted: string[] = [];
    el.addEventListener("strata-input", () => emitted.push("input"));
    el.addEventListener("strata-change", () => emitted.push("change"));

    const button = clearButton(el)!;
    button.click();
    await el.updateComplete;

    expect(el.value).toBe("");
    expect(input.value).toBe("");
    expect(emitted).toContain("input");
    expect(emitted).toContain("change");
    el.remove();
  });

  it("returns focus to the input after clearing", async () => {
    const el = await mount({ value: "strata" });
    await el.updateComplete;
    const input = el.shadowRoot!.querySelector<HTMLInputElement>("input")!;
    const focusSpy = vi.spyOn(input, "focus");
    const button = clearButton(el)!;
    button.click();
    await el.updateComplete;
    expect(focusSpy).toHaveBeenCalled();
    focusSpy.mockRestore();
    el.remove();
  });
});

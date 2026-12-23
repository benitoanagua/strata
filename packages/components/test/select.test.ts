import { describe, it, expect } from "vitest";
import "../src/elements/index.ts";
import { floatingLayerRoot } from "../src/utils/floating-layer.js";

async function mount(attrs: Record<string, string> = {}) {
  const el = document.createElement("strata-select") as HTMLElement & {
    value: string;
    options: unknown[];
    updateComplete: Promise<unknown>;
  };
  for (const [name, value] of Object.entries(attrs)) {
    el.setAttribute(name, value);
  }
  document.body.appendChild(el);
  await el.updateComplete;
  await el.updateComplete;
  return el;
}

function listboxOptions(el: HTMLElement) {
  // The listbox renders in the body-level floating layer, not the shadow root.
  return Array.from(
    floatingLayerRoot(el)?.querySelectorAll('[role="option"]') ?? [],
  ) as HTMLElement[];
}

describe("strata-select options", () => {
  it("renders string options as listbox options", async () => {
    const el = await mount();
    el.options = ["light", "dark"];
    await el.updateComplete;
    const options = listboxOptions(el);
    expect(options.map((o) => o.textContent?.trim())).toEqual([
      "light",
      "dark",
    ]);
    expect(options.map((o) => o.getAttribute("aria-selected"))).toEqual([
      "true",
      "false",
    ]);
    el.remove();
  });

  it("renders { value, label } options with distinct labels", async () => {
    const el = await mount();
    el.options = [{ value: "andean", label: "Andina" }];
    await el.updateComplete;
    const option = listboxOptions(el)[0];
    expect(option.textContent).toContain("Andina");
    el.remove();
  });

  it("renders options without icons; selection uses aria-selected only", async () => {
    const el = await mount();
    el.options = ["light", "dark"];
    el.setAttribute("value", "dark");
    await el.updateComplete;
    await el.updateComplete;
    const options = listboxOptions(el);
    for (const option of options) {
      expect(option.querySelector("iconify-icon")).toBeNull();
    }
    expect(options.map((o) => o.getAttribute("aria-selected"))).toEqual([
      "false",
      "true",
    ]);
    el.remove();
  });

  it("parses a JSON options attribute", async () => {
    const el = await mount({ options: '["a","b"]' });
    expect(listboxOptions(el)).toHaveLength(2);
    el.remove();
  });

  it("ignores malformed option entries", async () => {
    const el = await mount();
    el.options = ["ok", 42, null, { label: "no value" }] as unknown[];
    await el.updateComplete;
    const options = listboxOptions(el);
    expect(options).toHaveLength(1);
    expect(options[0].textContent).toContain("ok");
    el.remove();
  });
});

type SelectEl = HTMLElement & {
  value: string;
  options: unknown;
  updateComplete: Promise<unknown>;
};

function trigger(el: HTMLElement) {
  return el.shadowRoot?.querySelector(
    ".strata-select__trigger",
  ) as HTMLButtonElement;
}

function popup(el: HTMLElement) {
  return floatingLayerRoot(el)?.querySelector(
    ".strata-select__popup",
  ) as HTMLElement;
}

function keydown(el: Element, key: string) {
  el.dispatchEvent(
    new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }),
  );
}

describe("strata-select picker", () => {
  it("opens and closes the listbox popup", async () => {
    const el = (await mount()) as SelectEl;
    el.options = ["a", "b"];
    await el.updateComplete;
    expect(popup(el).hasAttribute("hidden")).toBe(true);
    trigger(el).click();
    await el.updateComplete;
    expect(trigger(el).getAttribute("aria-expanded")).toBe("true");
    expect(popup(el).hasAttribute("hidden")).toBe(false);
    expect(popup(el).getAttribute("role")).toBe("listbox");
    trigger(el).click();
    await el.updateComplete;
    expect(popup(el).hasAttribute("hidden")).toBe(true);
    el.remove();
  });

  it("marks the selected option and shows its label on the trigger", async () => {
    const el = (await mount()) as SelectEl;
    el.options = [
      { value: "andean", label: "Andina" },
      { value: "litoral", label: "Litoral" },
    ];
    el.value = "litoral";
    await el.updateComplete;
    expect(
      el.shadowRoot
        ?.querySelector(".strata-select__value")
        ?.textContent?.trim(),
    ).toBe("Litoral");
    trigger(el).click();
    await el.updateComplete;
    const selected = listboxOptions(el).filter(
      (o) => o.getAttribute("aria-selected") === "true",
    );
    expect(selected).toHaveLength(1);
    expect(selected[0].textContent).toContain("Litoral");
    el.remove();
  });

  it("selects an option on click, emits events and returns focus", async () => {
    const el = (await mount()) as SelectEl;
    el.options = ["one", "two", "three"];
    await el.updateComplete;
    const events: string[] = [];
    el.addEventListener("strata-input", (e) =>
      events.push(`input:${(e as CustomEvent).detail?.value}`),
    );
    el.addEventListener("strata-change", (e) =>
      events.push(`change:${(e as CustomEvent).detail?.value}`),
    );
    trigger(el).click();
    await el.updateComplete;
    listboxOptions(el)[2].click();
    await el.updateComplete;
    expect(el.value).toBe("three");
    expect(events).toEqual(["input:three", "change:three"]);
    expect(popup(el).hasAttribute("hidden")).toBe(true);
    expect(el.shadowRoot?.activeElement).toBe(trigger(el));
    el.remove();
  });

  it("navigates options with arrow keys, Home/End and commits with Enter", async () => {
    const el = (await mount()) as SelectEl;
    el.options = [
      { value: "a", label: "A" },
      { value: "b", label: "B", disabled: true },
      { value: "c", label: "C" },
      { value: "d", label: "D" },
    ];
    await el.updateComplete;
    trigger(el).focus();
    keydown(trigger(el), "ArrowDown");
    await el.updateComplete;
    // Opens with the first enabled option active (value falls back to "a").
    expect(trigger(el).getAttribute("aria-activedescendant")).toContain(
      "opt-0",
    );
    keydown(trigger(el), "ArrowDown");
    await el.updateComplete;
    // Disabled option "b" is skipped.
    expect(trigger(el).getAttribute("aria-activedescendant")).toContain(
      "opt-2",
    );
    keydown(trigger(el), "End");
    await el.updateComplete;
    expect(trigger(el).getAttribute("aria-activedescendant")).toContain(
      "opt-3",
    );
    keydown(trigger(el), "Enter");
    await el.updateComplete;
    expect(el.value).toBe("d");
    expect(popup(el).hasAttribute("hidden")).toBe(true);
    el.remove();
  });

  it("closes on Escape and on outside pointerdown", async () => {
    const el = (await mount()) as SelectEl;
    el.options = ["a", "b"];
    await el.updateComplete;
    trigger(el).click();
    await el.updateComplete;
    keydown(trigger(el), "Escape");
    await el.updateComplete;
    expect(popup(el).hasAttribute("hidden")).toBe(true);

    trigger(el).click();
    await el.updateComplete;
    document.body.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    await el.updateComplete;
    expect(popup(el).hasAttribute("hidden")).toBe(true);
    el.remove();
  });

  it("does not open when disabled", async () => {
    const el = document.createElement("strata-select") as SelectEl;
    el.setAttribute("disabled", "");
    el.options = ["a", "b"];
    document.body.appendChild(el);
    await el.updateComplete;
    await el.updateComplete;
    trigger(el).click();
    await el.updateComplete;
    expect(popup(el).hasAttribute("hidden")).toBe(true);
    el.remove();
  });

  it("ignores clicks on disabled options", async () => {
    const el = (await mount()) as SelectEl;
    el.options = [
      { value: "a", label: "A" },
      { value: "b", label: "B", disabled: true },
    ];
    el.value = "a";
    await el.updateComplete;
    trigger(el).click();
    await el.updateComplete;
    listboxOptions(el)[1].click();
    await el.updateComplete;
    expect(el.value).toBe("a");
    expect(popup(el).hasAttribute("hidden")).toBe(false);
    el.remove();
  });

  it("sizes the popup to content, never forcing the trigger width", async () => {
    const el = (await mount()) as SelectEl;
    el.options = [
      "Short",
      "A considerably longer option label that must remain fully readable",
    ];
    await el.updateComplete;
    trigger(el).click();
    await el.updateComplete;
    const pop = popup(el);
    // The popup must grow to fit option labels: no inline width lock to the
    // trigger rect (the old applyWidth behaviour truncated long labels).
    expect(pop.style.width).toBe("");
    expect(pop.style.minWidth).not.toBe("");
    el.remove();
  });

  it("keeps the chevron inside the trigger and syncs it with open state", async () => {
    const el = (await mount()) as SelectEl;
    el.options = ["a", "b"];
    await el.updateComplete;
    const icon = el.shadowRoot?.querySelector(
      ".strata-select__trigger iconify-icon.strata-select__icon",
    );
    // Regression: the chevron must be a child of the trigger button, not a
    // sibling positioned against the field wrapper.
    expect(icon).not.toBeNull();
    expect(trigger(el).contains(icon ?? null)).toBe(true);
    expect(icon?.getAttribute("icon")).toBe("carbon:chevron-down");
    expect(icon?.getAttribute("aria-hidden")).toBe("true");
    expect(
      el.shadowRoot?.querySelector(".strata-select")?.hasAttribute("data-open"),
    ).toBe(false);
    trigger(el).click();
    await el.updateComplete;
    expect(
      el.shadowRoot?.querySelector(".strata-select")?.getAttribute("data-open"),
    ).toBe("true");
    // The icon stays inside the trigger while the popup is open.
    expect(trigger(el).contains(icon ?? null)).toBe(true);
    el.remove();
  });
});

describe("strata-select accessibility", () => {
  it("labels the popup listbox from the field label", async () => {
    const el = (await mount({ label: "Theme" })) as SelectEl;
    el.options = ["light", "dark"];
    await el.updateComplete;
    trigger(el).click();
    await el.updateComplete;

    const label = el.shadowRoot?.querySelector(".strata-select__label");
    const listbox = floatingLayerRoot(el)?.querySelector('[role="listbox"]');
    expect(listbox?.getAttribute("aria-labelledby")).toBe(label?.id);
    expect(listbox?.getAttribute("aria-labelledby")).toBeTruthy();
    el.remove();
  });

  it("hide-label keeps the accessible name without a visible label row", async () => {
    const el = (await mount({ label: "Status", "hide-label": "" })) as SelectEl;
    el.options = ["Draft", "Published"];
    await el.updateComplete;

    const label = el.shadowRoot!.querySelector(".strata-select__label")!;
    expect(label.classList.contains("strata-select__label--hidden")).toBe(true);
    // The hidden label still names the trigger and the listbox.
    const btn = trigger(el);
    expect(btn.getAttribute("aria-labelledby")).toContain(label.id);
    btn.click();
    await el.updateComplete;
    const listbox = floatingLayerRoot(el)!.querySelector('[role="listbox"]');
    expect(listbox?.getAttribute("aria-labelledby")).toBe(label.id);
    el.remove();
  });

  it("uses the displayed value as the listbox name when no field label exists", async () => {
    const el = (await mount()) as SelectEl;
    el.options = ["light", "dark"];
    el.value = "dark";
    await el.updateComplete;
    trigger(el).click();
    await el.updateComplete;

    const value = el.shadowRoot?.querySelector(".strata-select__value");
    const listbox = floatingLayerRoot(el)?.querySelector('[role="listbox"]');
    expect(listbox?.getAttribute("aria-labelledby")).toBe(value?.id);
    el.remove();
  });
});

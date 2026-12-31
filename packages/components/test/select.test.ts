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

describe("strata-select placeholder", () => {
  it("shows the placeholder while unset and keeps the form value empty", async () => {
    const el = (await mount({ placeholder: "Choose a region" })) as SelectEl;
    el.options = ["Andina", "Litoral"];
    await el.updateComplete;

    const value = el.shadowRoot?.querySelector(".strata-select__value");
    expect(value?.textContent?.trim()).toBe("Choose a region");
    expect(value?.classList.contains("strata-select__value--placeholder")).toBe(
      true,
    );
    // No option is aria-selected while the placeholder is showing.
    trigger(el).click();
    await el.updateComplete;
    expect(
      listboxOptions(el).every(
        (o) => o.getAttribute("aria-selected") === "false",
      ),
    ).toBe(true);
    el.remove();
  });

  it("reports valueMissing for required + placeholder until a choice is made", async () => {
    const el = document.createElement("strata-select") as SelectEl & {
      required: boolean;
      validity: { valueMissing: boolean };
      checkValidity: () => boolean;
    };
    el.setAttribute("required", "");
    el.setAttribute("placeholder", "Pick one");
    el.options = ["a", "b"];
    document.body.appendChild(el);
    await el.updateComplete;
    await el.updateComplete;
    expect(el.checkValidity()).toBe(false);
    expect(el.validity.valueMissing).toBe(true);
    el.value = "b";
    await el.updateComplete;
    expect(el.checkValidity()).toBe(true);
    el.remove();
  });

  it("replaces the placeholder with the selected label", async () => {
    const el = (await mount({ placeholder: "Pick one" })) as SelectEl;
    el.options = ["alpha", "beta"];
    await el.updateComplete;
    trigger(el).click();
    await el.updateComplete;
    listboxOptions(el)[1].click();
    await el.updateComplete;
    const value = el.shadowRoot?.querySelector(".strata-select__value");
    expect(value?.textContent?.trim()).toBe("beta");
    expect(value?.classList.contains("strata-select__value--placeholder")).toBe(
      false,
    );
    el.remove();
  });
});

describe("strata-select type-ahead", () => {
  it("matches accents and case insensitively", async () => {
    const el = (await mount()) as SelectEl;
    el.options = [
      { value: "a", label: "Ándina" },
      { value: "b", label: "Litoral" },
      { value: "c", label: "Chaco" },
    ];
    await el.updateComplete;
    trigger(el).click();
    await el.updateComplete;
    // "Ándina" only matches a folded "a" — without NFD normalization the
    // leading accent would break the prefix match.
    keydown(trigger(el), "a");
    await el.updateComplete;
    expect(trigger(el).getAttribute("aria-activedescendant")).toContain(
      "opt-0",
    );
    el.remove();

    const el2 = (await mount()) as SelectEl;
    el2.options = ["red", "green", "blue"];
    await el2.updateComplete;
    trigger(el2).click();
    await el2.updateComplete;
    keydown(trigger(el2), "B");
    await el2.updateComplete;
    expect(trigger(el2).getAttribute("aria-activedescendant")).toContain(
      "opt-2",
    );
    el2.remove();
  });

  it("accumulates characters within the buffer window", async () => {
    const el = (await mount()) as SelectEl;
    el.options = ["red", "green", "blue"];
    await el.updateComplete;
    trigger(el).click();
    await el.updateComplete;
    keydown(trigger(el), "b");
    keydown(trigger(el), "l");
    keydown(trigger(el), "u");
    await el.updateComplete;
    // "blu" matches only "blue".
    expect(trigger(el).getAttribute("aria-activedescendant")).toContain(
      "opt-2",
    );
    el.remove();
  });

  it("opens the listbox when typing on the closed trigger", async () => {
    const el = (await mount()) as SelectEl;
    el.options = ["red", "green", "blue"];
    await el.updateComplete;
    keydown(trigger(el), "b");
    await el.updateComplete;
    expect(popup(el).hasAttribute("hidden")).toBe(false);
    expect(trigger(el).getAttribute("aria-activedescendant")).toContain(
      "opt-2",
    );
    el.remove();
  });
});

describe("strata-select optgroup", () => {
  it("renders group labels once and inherits group disabled", async () => {
    const el = document.createElement("strata-select");
    el.innerHTML = `
      <optgroup label="Andes">
        <option value="a">Aconcagua</option>
        <option value="b">Mercedario</option>
      </optgroup>
      <optgroup label="Coast" disabled>
        <option value="c">Valparaíso</option>
      </optgroup>
      <option value="d">Salta</option>`;
    document.body.appendChild(el);
    await (el as unknown as { updateComplete: Promise<unknown> })
      .updateComplete;
    trigger(el).click();
    await (el as unknown as { updateComplete: Promise<unknown> })
      .updateComplete;

    const layer = floatingLayerRoot(el)!;
    const options = listboxOptions(el);
    // Four options total — optgroup children must not be duplicated.
    expect(options).toHaveLength(4);
    const groups = Array.from(
      layer.querySelectorAll(".strata-select__group-label"),
    ).map((g) => g.textContent?.trim());
    expect(groups).toEqual(["Andes", "Coast"]);
    // The disabled optgroup disables its option.
    expect(options[2].getAttribute("aria-disabled")).toBe("true");
    // Keyboard navigation skips it.
    const btn = trigger(el);
    keydown(btn, "End");
    await (el as unknown as { updateComplete: Promise<unknown> })
      .updateComplete;
    expect(btn.getAttribute("aria-activedescendant")).toContain("opt-3");
    el.remove();
  });

  it("supports group labels through the options property", async () => {
    const el = (await mount()) as SelectEl;
    el.options = [
      { value: "a", label: "Alpha", group: "First" },
      { value: "b", label: "Beta", group: "Second" },
    ];
    await el.updateComplete;
    trigger(el).click();
    await el.updateComplete;
    const groups = Array.from(
      floatingLayerRoot(el)!.querySelectorAll(".strata-select__group-label"),
    ).map((g) => g.textContent?.trim());
    expect(groups).toEqual(["First", "Second"]);
    el.remove();
  });
});

describe("strata-select aria wiring", () => {
  it("resolves aria-controls to an in-tree listbox mirror while open", async () => {
    const el = (await mount()) as SelectEl;
    el.options = ["a", "b"];
    await el.updateComplete;
    const controls = trigger(el).getAttribute("aria-controls");
    expect(controls).toBeTruthy();
    // Closed: no element with that id inside the shadow tree.
    expect(el.shadowRoot?.getElementById(controls!)).toBeNull();
    trigger(el).click();
    await el.updateComplete;
    const mirror = el.shadowRoot?.getElementById(controls!);
    expect(mirror).not.toBeNull();
    // The real listbox in the floating layer carries the same id.
    const listbox = floatingLayerRoot(el)?.querySelector(
      `[role="listbox"]#${controls}`,
    );
    expect(listbox).not.toBeNull();
    el.remove();
  });

  it("keeps independent popups for multiple instances", async () => {
    const one = (await mount()) as SelectEl;
    const two = (await mount()) as SelectEl;
    one.options = ["a1", "a2"];
    two.options = ["b1", "b2"];
    await one.updateComplete;
    await two.updateComplete;
    trigger(one).click();
    await one.updateComplete;
    expect(listboxOptions(one).map((o) => o.textContent?.trim())).toEqual([
      "a1",
      "a2",
    ]);
    trigger(two).click();
    await two.updateComplete;
    // Each instance owns a separate floating layer.
    expect(listboxOptions(two).map((o) => o.textContent?.trim())).toEqual([
      "b1",
      "b2",
    ]);
    expect(floatingLayerRoot(one)).not.toBe(floatingLayerRoot(two));
    // aria ids differ between instances.
    expect(trigger(one).getAttribute("aria-controls")).not.toBe(
      trigger(two).getAttribute("aria-controls"),
    );
    one.remove();
    two.remove();
  });

  it("removes its floating layer on disconnect", async () => {
    const el = (await mount()) as SelectEl;
    el.options = ["a", "b"];
    await el.updateComplete;
    const layer = floatingLayerRoot(el);
    expect(layer).not.toBeNull();
    el.remove();
    expect(document.body.contains(layer)).toBe(false);
  });
});

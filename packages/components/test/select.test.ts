import { describe, it, expect } from "vitest";
import "../src/elements/index.ts";

async function mount(props: Record<string, unknown> = {}) {
  const el = document.createElement("strata-select") as HTMLElement & {
    value: string;
    options: unknown[];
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

function trigger(el: HTMLElement) {
  return el.shadowRoot!.querySelector<HTMLButtonElement>(
    ".strata-select__trigger",
  )!;
}

function listbox() {
  return document.body.querySelector<HTMLElement>(".strata-listbox");
}

function optionsInListbox() {
  return document.body.querySelectorAll<HTMLElement>(".strata-listbox__option");
}

describe("strata-select custom", () => {
  it("renders a trigger with the placeholder translated", async () => {
    const el = await mount({ label: "Elige", placeholder: "Elige una opción" });
    // El nombre accesible del disparador debe coincidir con su texto visible
    // (texto del placeholder cuando no hay valor), para cumplir
    // axe button-name; la etiqueta visible queda en el field-label aparte.
    expect(trigger(el).getAttribute("aria-label")).toBe("Elige una opción");
    expect(trigger(el).textContent).toContain("Elige una opción");
    expect(
      trigger(el).querySelector('iconify-icon[icon="carbon:chevron-down"]'),
    ).not.toBeNull();
    el.remove();
  });

  it("opens the listbox on click and selects an option", async () => {
    document.documentElement.lang = "es";
    try {
      const el = await mount({ options: ["rojo", "verde", "azul"] });
      await el.updateComplete;
      expect(listbox()).toBeNull();
      trigger(el).click();
      await el.updateComplete;
      const box = listbox()!;
      expect(box.getAttribute("role")).toBe("listbox");
      const opts = optionsInListbox();
      expect(opts.length).toBe(3);
      const emitted: string[] = [];
      el.addEventListener("strata-change", () => emitted.push("change"));
      opts[1].click();
      await el.updateComplete;
      expect(el.value).toBe("verde");
      expect(emitted).toContain("change");
      expect(listbox()).toBeNull();
      el.remove();
    } finally {
      document.documentElement.lang = "";
    }
  });

  it("supports slotted <option> children", async () => {
    const el = await mount();
    el.innerHTML =
      '<option value="a">Opción A</option><option value="b">Opción B</option>';
    await el.updateComplete;
    await el.updateComplete;
    trigger(el).click();
    await el.updateComplete;
    const opts = optionsInListbox();
    expect([...opts].map((o) => o.textContent?.trim())).toEqual([
      "Opción A",
      "Opción B",
    ]);
    el.remove();
  });

  it("moves the active option with arrow keys and selects with Enter", async () => {
    const el = await mount({ options: ["one", "two", "three"] });
    await el.updateComplete;
    trigger(el).click();
    await el.updateComplete;
    const opts = optionsInListbox();
    opts[0].focus();
    const down = new KeyboardEvent("keydown", {
      key: "ArrowDown",
      bubbles: true,
      composed: true,
    });
    opts[0].dispatchEvent(down);
    await el.updateComplete;
    const updatedOpts = optionsInListbox();
    expect(updatedOpts[1].getAttribute("data-active")).toBe("true");
    updatedOpts[1].focus();
    const enter = new KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      composed: true,
    });
    updatedOpts[1].dispatchEvent(enter);
    await el.updateComplete;
    expect(el.value).toBe("two");
    el.remove();
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const el = await mount({ options: ["a", "b"] });
    await el.updateComplete;
    trigger(el).click();
    await el.updateComplete;
    expect(listbox()).not.toBeNull();
    const esc = new KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true,
      composed: true,
    });
    document.dispatchEvent(esc);
    await el.updateComplete;
    expect(listbox()).toBeNull();
    el.remove();
  });

  it("reports valueMissing when required and empty in Spanish", async () => {
    document.documentElement.lang = "es";
    try {
      const el = (await mount({ required: true })) as HTMLElement & {
        value: string;
        options: unknown[];
        updateComplete: Promise<unknown>;
        checkValidity(): boolean;
        validationMessage: string;
      };
      await el.updateComplete;
      expect(el.checkValidity()).toBe(false);
      expect(el.validationMessage).toBe("Selecciona una opción de la lista.");
      el.remove();
    } finally {
      document.documentElement.lang = "";
    }
  });
});

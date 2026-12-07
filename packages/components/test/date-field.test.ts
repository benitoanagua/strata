import { describe, it, expect } from "vitest";
import "../src/elements/index.ts";

async function mount(props: Record<string, unknown> = {}) {
  const el = document.createElement("strata-date-field") as HTMLElement & {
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

function inputEl(el: HTMLElement) {
  return el.shadowRoot!.querySelector<HTMLInputElement>("input")!;
}

function calendarButton(el: HTMLElement) {
  return el.shadowRoot!.querySelector<HTMLButtonElement>(
    ".strata-date-field__calendar",
  );
}

function popup() {
  return document.body.querySelector<HTMLElement>(".strata-calendar");
}

describe("strata-date-field", () => {
  it("renders a text input with a localized placeholder", async () => {
    document.documentElement.lang = "es";
    try {
      const el = await mount({ label: "Fecha" });
      expect(inputEl(el).getAttribute("aria-label")).toBe("Fecha");
      expect(inputEl(el).placeholder).toBe("dd/mm/aaaa");
      el.remove();
    } finally {
      document.documentElement.lang = "";
    }
  });

  it("opens the calendar popup on button click and closes on a second click", async () => {
    document.documentElement.lang = "es";
    try {
      const el = await mount({ value: "2026-11-21" });
      await el.updateComplete;
      expect(popup()).toBeNull();
      calendarButton(el)!.click();
      await el.updateComplete;
      expect(popup()).not.toBeNull();
      calendarButton(el)!.click();
      await el.updateComplete;
      expect(popup()).toBeNull();
      el.remove();
    } finally {
      document.documentElement.lang = "";
    }
  });

  it("picking a day stores ISO value and emits strata-change", async () => {
    const el = await mount({ value: "" });
    await el.updateComplete;
    calendarButton(el)!.click();
    await el.updateComplete;
    const panel = popup()!;
    const today = panel.querySelector(".strata-calendar__day--today") as
      | HTMLElement
      | null;
    expect(today).not.toBeNull();
    const iso = today?.getAttribute("data-iso");
    expect(/^\d{4}-\d{2}-\d{2}$/.test(iso ?? "")).toBe(true);
    const emitted: string[] = [];
    el.addEventListener("strata-change", () => emitted.push("change"));
    today!.click();
    await el.updateComplete;
    expect(el.value).toBe(iso);
    expect(emitted).toContain("change");
    expect(popup()).toBeNull();
    el.remove();
  });

  it("the clear button empties the value", async () => {
    const el = await mount({ value: "2026-11-21" });
    await el.updateComplete;
    calendarButton(el)!.click();
    await el.updateComplete;
    const clear = popup()!.querySelector<HTMLButtonElement>(
      ".strata-date-field__clear",
    )!;
    clear.click();
    await el.updateComplete;
    expect(el.value).toBe("");
    expect(popup()).toBeNull();
    el.remove();
  });

  it("rejects dates before min via validation", async () => {
    const el = (await mount({
      value: "2020-01-01",
      min: "2026-01-01",
    })) as HTMLElement & {
      value: string;
      updateComplete: Promise<unknown>;
      checkValidity(): boolean;
      validationMessage: string;
    };
    await el.updateComplete;
    expect(el.checkValidity()).toBe(false);
    expect(el.validationMessage).toContain("2026-01-01");
    el.remove();
  });
});

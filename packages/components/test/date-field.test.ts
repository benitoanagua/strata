import { describe, it, expect, afterEach, beforeAll } from "vitest";
import "../src/elements/index.ts";
import { installFormInternalsPolyfill } from "./helpers/form-internals-polyfill.js";

beforeAll(() => {
  installFormInternalsPolyfill();
});

async function mount(attrs: Record<string, string> = {}) {
  const el = document.createElement("strata-date-field") as HTMLElement & {
    value: string;
    min: string;
    max: string;
    updateComplete: Promise<unknown>;
  };
  for (const [name, val] of Object.entries(attrs)) {
    el.setAttribute(name, val);
  }
  document.body.appendChild(el);
  await el.updateComplete;
  await el.updateComplete;
  return el;
}

afterEach(() => {
  document.body.innerHTML = "";
});

function trigger(el: HTMLElement) {
  return el.shadowRoot?.querySelector(
    ".strata-date-field__trigger",
  ) as HTMLButtonElement;
}

function popover(el: HTMLElement) {
  return el.shadowRoot?.querySelector(
    ".strata-date-field__popover",
  ) as HTMLElement;
}

function days(el: HTMLElement) {
  return Array.from(
    el.shadowRoot?.querySelectorAll(".strata-date-field__day") ?? [],
  ) as HTMLButtonElement[];
}

function dayByYmd(el: HTMLElement, ymd: string) {
  return el.shadowRoot?.querySelector(
    `.strata-date-field__day[data-ymd="${ymd}"]`,
  ) as HTMLButtonElement | null;
}

function keydown(el: Element, key: string, opts: KeyboardEventInit = {}) {
  el.dispatchEvent(
    new KeyboardEvent("keydown", {
      key,
      bubbles: true,
      cancelable: true,
      ...opts,
    }),
  );
}

async function open(el: HTMLElement & { updateComplete: Promise<unknown> }) {
  trigger(el).click();
  await el.updateComplete;
  await el.updateComplete;
}

describe("strata-date-field display", () => {
  it("shows a localized formatted date and a calendar icon", async () => {
    const el = await mount({ value: "2026-11-22", label: "Ship date" });
    const value = el.shadowRoot?.querySelector(".strata-date-field__value");
    expect(value?.textContent).toContain("2026");
    expect(value?.textContent).toContain("22");
    expect(
      el.shadowRoot?.querySelector('iconify-icon[icon="carbon:calendar"]'),
    ).toBeTruthy();
    el.remove();
  });

  it("shows a placeholder when empty and keeps YYYY-MM-DD internally", async () => {
    const el = await mount({ label: "Ship date" });
    expect(el.value).toBe("");
    expect(
      el.shadowRoot
        ?.querySelector(".strata-date-field__value")
        ?.classList.contains("strata-date-field__value--placeholder"),
    ).toBe(true);
    el.remove();
  });

  it("ignores malformed values for display", async () => {
    const el = await mount();
    el.value = "2026-02-30";
    await el.updateComplete;
    expect(
      el.shadowRoot
        ?.querySelector(".strata-date-field__value")
        ?.classList.contains("strata-date-field__value--placeholder"),
    ).toBe(true);
    el.remove();
  });
});

describe("strata-date-field calendar", () => {
  it("opens a dialog grid focused on the selected date", async () => {
    const el = await mount({ value: "2026-11-22" });
    await open(el);
    expect(popover(el).hasAttribute("hidden")).toBe(false);
    expect(popover(el).getAttribute("role")).toBe("dialog");
    expect(popover(el).getAttribute("aria-label")).toBe("Calendar");
    const grid = el.shadowRoot?.querySelector('[role="grid"]');
    expect(grid).toBeTruthy();
    // November 2026: Nov 1 is a Sunday; en-US weeks start Sunday → 5 rows.
    expect(days(el).length % 7).toBe(0);
    expect(days(el).length).toBeGreaterThanOrEqual(35);
    const selected = el.shadowRoot?.querySelector(
      '.strata-date-field__cell[aria-selected="true"]',
    );
    expect(
      selected
        ?.querySelector(".strata-date-field__day")
        ?.getAttribute("data-ymd"),
    ).toBe("2026-11-22");
    expect(
      dayByYmd(el, "2026-11-22")?.classList.contains(
        "strata-date-field__day--selected",
      ),
    ).toBe(true);
    expect(trigger(el).getAttribute("aria-expanded")).toBe("true");
    el.remove();
  });

  it("selects a day, emits events and closes", async () => {
    const el = await mount({ value: "2026-11-22" });
    const events: string[] = [];
    el.addEventListener("strata-input", (e) =>
      events.push(`input:${(e as CustomEvent).detail?.value}`),
    );
    el.addEventListener("strata-change", (e) =>
      events.push(`change:${(e as CustomEvent).detail?.value}`),
    );
    await open(el);
    dayByYmd(el, "2026-11-15")?.click();
    await el.updateComplete;
    expect(el.value).toBe("2026-11-15");
    expect(events).toEqual(["input:2026-11-15", "change:2026-11-15"]);
    expect(popover(el).hasAttribute("hidden")).toBe(true);
    expect(el.shadowRoot?.activeElement).toBe(trigger(el));
    el.remove();
  });

  it("navigates months and years", async () => {
    const el = await mount({ value: "2026-11-22" });
    await open(el);
    const title = () =>
      el.shadowRoot
        ?.querySelector(".strata-date-field__title")
        ?.textContent?.trim();
    const initial = title();
    const nextMonth = el.shadowRoot?.querySelector(
      '[aria-label="Next month"]',
    ) as HTMLButtonElement;
    nextMonth.click();
    await el.updateComplete;
    await el.updateComplete;
    expect(title()).not.toBe(initial);
    expect(dayByYmd(el, "2026-12-22")).toBeTruthy();
    const nextYear = el.shadowRoot?.querySelector(
      '[aria-label="Next year"]',
    ) as HTMLButtonElement;
    nextYear.click();
    await el.updateComplete;
    await el.updateComplete;
    expect(dayByYmd(el, "2027-12-22")).toBeTruthy();
    const prevMonth = el.shadowRoot?.querySelector(
      '[aria-label="Previous month"]',
    ) as HTMLButtonElement;
    prevMonth.click();
    await el.updateComplete;
    await el.updateComplete;
    expect(dayByYmd(el, "2027-11-22")).toBeTruthy();
    el.remove();
  });

  it("keeps the selected value while navigating", async () => {
    const el = await mount({ value: "2026-11-22" });
    await open(el);
    (
      el.shadowRoot?.querySelector('[aria-label="Next month"]') as HTMLElement
    ).click();
    await el.updateComplete;
    await el.updateComplete;
    expect(el.value).toBe("2026-11-22");
    el.remove();
  });

  it("disables days outside min/max and refuses to select them", async () => {
    const el = await mount({
      value: "2026-06-15",
      min: "2026-06-10",
      max: "2026-06-20",
    });
    await open(el);
    expect(dayByYmd(el, "2026-06-09")?.getAttribute("aria-disabled")).toBe(
      "true",
    );
    expect(dayByYmd(el, "2026-06-21")?.getAttribute("aria-disabled")).toBe(
      "true",
    );
    expect(
      dayByYmd(el, "2026-06-15")?.getAttribute("aria-disabled"),
    ).toBeNull();
    dayByYmd(el, "2026-06-09")?.click();
    await el.updateComplete;
    expect(el.value).toBe("2026-06-15");
    dayByYmd(el, "2026-06-18")?.click();
    await el.updateComplete;
    expect(el.value).toBe("2026-06-18");
    el.remove();
  });

  it("navigates days with arrow keys and selects with Enter", async () => {
    const el = await mount({ value: "2026-11-22" });
    await open(el);
    const focused = () =>
      el.shadowRoot?.querySelector(".strata-date-field__day[data-focused]");
    expect(focused()?.getAttribute("data-ymd")).toBe("2026-11-22");
    keydown(el.shadowRoot!.querySelector('[role="grid"]')!, "ArrowRight");
    await el.updateComplete;
    await el.updateComplete;
    expect(focused()?.getAttribute("data-ymd")).toBe("2026-11-23");
    keydown(el.shadowRoot!.querySelector('[role="grid"]')!, "ArrowDown");
    await el.updateComplete;
    await el.updateComplete;
    expect(focused()?.getAttribute("data-ymd")).toBe("2026-11-30");
    keydown(el.shadowRoot!.querySelector('[role="grid"]')!, "PageDown");
    await el.updateComplete;
    await el.updateComplete;
    expect(focused()?.getAttribute("data-ymd")).toBe("2026-12-30");
    keydown(el.shadowRoot!.querySelector('[role="grid"]')!, "Enter");
    await el.updateComplete;
    expect(el.value).toBe("2026-12-30");
    expect(popover(el).hasAttribute("hidden")).toBe(true);
    el.remove();
  });

  it("moves focus with Home/End within the week", async () => {
    const el = await mount({ value: "2026-11-22" });
    await open(el);
    const grid = el.shadowRoot!.querySelector('[role="grid"]')!;
    const focused = () =>
      el.shadowRoot?.querySelector(".strata-date-field__day[data-focused]");
    keydown(grid, "End");
    await el.updateComplete;
    await el.updateComplete;
    // Week starts Sunday (en): 2026-11-22 is a Sunday → End = Saturday 11-28.
    expect(focused()?.getAttribute("data-ymd")).toBe("2026-11-28");
    keydown(grid, "Home");
    await el.updateComplete;
    await el.updateComplete;
    expect(focused()?.getAttribute("data-ymd")).toBe("2026-11-22");
    el.remove();
  });

  it("closes on Escape and returns focus to the trigger", async () => {
    const el = await mount({ value: "2026-11-22" });
    await open(el);
    keydown(el.shadowRoot!.querySelector('[role="grid"]')!, "Escape");
    await el.updateComplete;
    expect(popover(el).hasAttribute("hidden")).toBe(true);
    expect(el.shadowRoot?.activeElement).toBe(trigger(el));
    el.remove();
  });

  it("closes on outside pointerdown", async () => {
    const el = await mount({ value: "2026-11-22" });
    await open(el);
    document.body.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    await el.updateComplete;
    expect(popover(el).hasAttribute("hidden")).toBe(true);
    el.remove();
  });

  it("does not open when disabled", async () => {
    const el = document.createElement("strata-date-field") as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    el.setAttribute("disabled", "");
    el.setAttribute("value", "2026-11-22");
    document.body.appendChild(el);
    await el.updateComplete;
    await el.updateComplete;
    trigger(el).click();
    await el.updateComplete;
    expect(popover(el).hasAttribute("hidden")).toBe(true);
    el.remove();
  });

  it("marks today distinctly from selected dates", async () => {
    const el = await mount();
    await open(el);
    const now = new Date();
    const ymd = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    const today = dayByYmd(el, ymd);
    expect(today?.classList.contains("strata-date-field__day--today")).toBe(
      true,
    );
    expect(today?.classList.contains("strata-date-field__day--selected")).toBe(
      false,
    );
    el.remove();
  });
});

describe("strata-date-field form integration", () => {
  it("submits YYYY-MM-DD via FormData and validates required", async () => {
    document.body.innerHTML = `
      <form>
        <strata-date-field name="ship" label="Ship" required></strata-date-field>
      </form>
    `;
    const form = document.body.querySelector("form") as HTMLFormElement;
    const el = form.querySelector("strata-date-field") as HTMLElement & {
      value: string;
      checkValidity: () => boolean;
      validity: ValidityState;
      updateComplete: Promise<unknown>;
    };
    await el.updateComplete;
    expect(el.checkValidity()).toBe(false);
    expect(el.validity.valueMissing).toBe(true);
    expect(new FormData(form).get("ship")).toBe("");

    await open(el);
    const now = new Date();
    const ymd = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    dayByYmd(el, ymd)?.click();
    await el.updateComplete;
    expect(new FormData(form).get("ship")).toBe(ymd);
    expect(el.checkValidity()).toBe(true);

    form.reset();
    await el.updateComplete;
    expect(el.value).toBe("");
    el.remove();
  });
});

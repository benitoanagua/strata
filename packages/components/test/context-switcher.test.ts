import { describe, it, expect, vi } from "vitest";
// Import only ContextSwitcher: its side-effect import of Select must register
// both elements without relying on the barrel import order.
import "../src/elements/ContextSwitcher/ContextSwitcher.js";
import { floatingLayerRoot } from "../src/utils/floating-layer.js";

type SwitcherEl = HTMLElement & {
  label: string;
  value: string;
  name: string;
  contextType: string;
  disabled: boolean;
  loading: boolean;
  options: unknown[];
  updateComplete: Promise<unknown>;
};

async function mount(props: Partial<SwitcherEl> = {}) {
  const el = document.createElement(
    "strata-context-switcher",
  ) as unknown as SwitcherEl;
  Object.assign(el, props);
  document.body.appendChild(el);
  await el.updateComplete;
  await el.updateComplete;
  return el;
}

function innerSelect(el: HTMLElement) {
  return el.shadowRoot?.querySelector("strata-select") as HTMLElement & {
    options: unknown[];
    value: string;
    name: string;
    disabled: boolean;
    updateComplete: Promise<unknown>;
  };
}

function trigger(select: HTMLElement) {
  return select.shadowRoot?.querySelector(
    ".strata-select__trigger",
  ) as HTMLButtonElement;
}

function listboxOptions(select: HTMLElement) {
  return Array.from(
    floatingLayerRoot(select)?.querySelectorAll('[role="option"]') ?? [],
  ) as HTMLElement[];
}

const OPTIONS = [
  { label: "Wiki", value: "wiki" },
  { label: "Investigaciones", value: "research" },
];

describe("strata-context-switcher composition", () => {
  it("registers strata-select without the barrel import", () => {
    expect(customElements.get("strata-context-switcher")).toBeTruthy();
    expect(customElements.get("strata-select")).toBeTruthy();
  });

  it("renders strata-select and no native select", async () => {
    const el = await mount({ options: OPTIONS });
    expect(innerSelect(el)).toBeTruthy();
    expect(el.shadowRoot?.querySelector("select")).toBeNull();
    expect(el.shadowRoot?.querySelector("option")).toBeNull();
    el.remove();
  });

  it("forwards label, value, name and options to strata-select", async () => {
    const el = await mount({
      label: "Espacio de trabajo",
      value: "wiki",
      name: "workspace",
      options: OPTIONS,
    });
    const select = innerSelect(el);
    expect(select.options).toEqual(OPTIONS);
    expect(select.value).toBe("wiki");
    expect(select.name).toBe("workspace");
    expect(
      select.shadowRoot
        ?.querySelector(".strata-select__label")
        ?.textContent?.trim(),
    ).toBe("Espacio de trabajo");
    el.remove();
  });

  it("reflects the initial value as the selected option", async () => {
    const el = await mount({ value: "research", options: OPTIONS });
    const select = innerSelect(el);
    trigger(select).click();
    await select.updateComplete;
    const selected = listboxOptions(select).filter(
      (o) => o.getAttribute("aria-selected") === "true",
    );
    expect(selected).toHaveLength(1);
    expect(selected[0].textContent).toContain("Investigaciones");
    el.remove();
  });

  it("updates value and emits exactly one strata-change with { value }", async () => {
    const el = await mount({ value: "wiki", options: OPTIONS });
    const select = innerSelect(el);
    const changes = vi.fn();
    const inputs = vi.fn();
    el.addEventListener("strata-change", changes);
    el.addEventListener("strata-input", inputs);

    trigger(select).click();
    await select.updateComplete;
    listboxOptions(select)[1].click();
    await select.updateComplete;
    await el.updateComplete;

    expect(changes).toHaveBeenCalledTimes(1);
    expect((changes.mock.calls[0][0] as CustomEvent).detail).toEqual({
      value: "research",
    });
    // Select's own input event bubbles through as well; the switcher adds
    // no second change event on top.
    expect(inputs).toHaveBeenCalledTimes(1);
    expect(el.value).toBe("research");
    expect(select.value).toBe("research");
    el.remove();
  });

  it("respects disabled options", async () => {
    const el = await mount({
      value: "wiki",
      options: [
        { label: "Wiki", value: "wiki" },
        { label: "Archivado", value: "archive", disabled: true },
      ],
    });
    const select = innerSelect(el);
    const changes = vi.fn();
    el.addEventListener("strata-change", changes);
    trigger(select).click();
    await select.updateComplete;
    const disabledOption = listboxOptions(select)[1];
    expect(disabledOption.getAttribute("aria-disabled")).toBe("true");
    disabledOption.click();
    await select.updateComplete;
    expect(el.value).toBe("wiki");
    expect(changes).not.toHaveBeenCalled();
    el.remove();
  });

  it("exposes an accessible combobox labelled by the field label", async () => {
    const el = await mount({ label: "Espacio de trabajo", options: OPTIONS });
    const select = innerSelect(el);
    const combobox = trigger(select);
    expect(combobox.getAttribute("role")).toBe("combobox");
    expect(combobox.getAttribute("aria-haspopup")).toBe("listbox");
    const labelId = combobox.getAttribute("aria-labelledby")?.split(" ")[0];
    const label = select.shadowRoot?.querySelector(".strata-select__label");
    expect(labelId).toBeTruthy();
    expect(label?.id).toBe(labelId);
    expect(label?.textContent?.trim()).toBe("Espacio de trabajo");
    el.remove();
  });

  it("accepts context-type as an HTML attribute", async () => {
    const el = document.createElement(
      "strata-context-switcher",
    ) as unknown as SwitcherEl;
    el.setAttribute("context-type", "workspace");
    el.options = OPTIONS;
    document.body.appendChild(el);
    await el.updateComplete;
    expect(el.getAttribute("context-type")).toBe("workspace");
    el.remove();
  });

  it("disables the underlying select when disabled is set", async () => {
    const el = await mount({ disabled: true, options: OPTIONS });
    const select = innerSelect(el);
    expect(select.disabled).toBe(true);
    const combobox = trigger(select);
    expect(combobox.disabled).toBe(true);
    el.remove();
  });

  it("reflects the loading state as an attribute", async () => {
    const el = await mount({ loading: true, options: OPTIONS });
    expect(el.getAttribute("loading")).toBe("");
    el.remove();
  });

  it("filters out invalid or incomplete options before reaching Select", async () => {
    const el = await mount({
      options: [
        { label: "Valida", value: "valid" },
        { value: "no-label" },
        { label: "no-value" },
        { label: "", value: "" },
        "string-option",
        null,
        { label: "Otra", value: "otra" },
      ],
    });
    const select = innerSelect(el);
    expect(select.options).toEqual([
      { label: "Valida", value: "valid" },
      { label: "Otra", value: "otra" },
    ]);
    el.remove();
  });

  it("emits exactly one strata-context-change with { contextType, value } and no extra strata-change", async () => {
    const el = await mount({
      contextType: "case",
      value: "wiki",
      options: OPTIONS,
    });
    const select = innerSelect(el);
    const contextChanges = vi.fn();
    const changes = vi.fn();
    el.addEventListener("strata-context-change", contextChanges);
    el.addEventListener("strata-change", changes);

    trigger(select).click();
    await select.updateComplete;
    listboxOptions(select)[1].click();
    await select.updateComplete;
    await el.updateComplete;

    expect(contextChanges).toHaveBeenCalledTimes(1);
    expect((contextChanges.mock.calls[0][0] as CustomEvent).detail).toEqual({
      contextType: "case",
      value: "research",
    });
    // Select's own strata-change bubbles once; the switcher does not
    // re-dispatch it, so there is no second change event.
    expect(changes).toHaveBeenCalledTimes(1);
    expect(el.value).toBe("research");
    el.remove();
  });
});

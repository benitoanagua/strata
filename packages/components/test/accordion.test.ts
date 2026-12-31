import { describe, expect, it } from "vitest";
import "../src/elements/index.ts";

type Item = HTMLElement & {
  open: boolean;
  disabled: boolean;
  updateComplete: Promise<unknown>;
};
type Acc = HTMLElement & {
  multiple: boolean;
  variant: string;
  updateComplete: Promise<unknown>;
};

async function mount(markup: string) {
  const wrap = document.createElement("div");
  wrap.innerHTML = markup;
  document.body.appendChild(wrap);
  const acc = wrap.querySelector("strata-accordion") as Acc;
  const items = Array.from(
    wrap.querySelectorAll("strata-accordion-item"),
  ) as Item[];
  await acc?.updateComplete;
  await Promise.all(items.map((i) => i.updateComplete));
  return { wrap, acc, items };
}

describe("<strata-accordion>", () => {
  it("renders items with header/panel association", async () => {
    const { items, wrap } = await mount(`
      <strata-accordion>
        <strata-accordion-item><span slot="header">One</span>Body one</strata-accordion-item>
        <strata-accordion-item><span slot="header">Two</span>Body two</strata-accordion-item>
      </strata-accordion>
    `);
    const btn = items[0].shadowRoot!.querySelector(
      "button",
    ) as HTMLButtonElement;
    const panel = items[0].shadowRoot!.querySelector(
      ".strata-accordion-item__panel",
    ) as HTMLElement;
    expect(btn).toBeTruthy();
    expect(panel).toBeTruthy();
    expect(btn.getAttribute("aria-expanded")).toBe("false");
    const controls = btn.getAttribute("aria-controls");
    const labelledBy = panel.getAttribute("aria-labelledby");
    expect(controls).toBeTruthy();
    expect(labelledBy).toBe(btn.id);
    expect(controls).toBe(panel.id);
    expect(panel.getAttribute("role")).toBe("region");
    expect(panel.hasAttribute("hidden")).toBe(true);
    wrap.remove();
  });

  it("opens one item at a time by default", async () => {
    const { items, wrap } = await mount(`
      <strata-accordion>
        <strata-accordion-item><span slot="header">One</span>Body</strata-accordion-item>
        <strata-accordion-item><span slot="header">Two</span>Body</strata-accordion-item>
      </strata-accordion>
    `);
    (items[0].shadowRoot!.querySelector("button") as HTMLButtonElement).click();
    await Promise.all(items.map((i) => i.updateComplete));
    expect(items[0].open).toBe(true);
    expect(items[1].open).toBe(false);

    (items[1].shadowRoot!.querySelector("button") as HTMLButtonElement).click();
    await Promise.all(items.map((i) => i.updateComplete));
    expect(items[0].open).toBe(false);
    expect(items[1].open).toBe(true);
    wrap.remove();
  });

  it("supports multiple open items when multiple is set", async () => {
    const { items, wrap } = await mount(`
      <strata-accordion multiple>
        <strata-accordion-item><span slot="header">One</span>Body</strata-accordion-item>
        <strata-accordion-item><span slot="header">Two</span>Body</strata-accordion-item>
      </strata-accordion>
    `);
    (items[0].shadowRoot!.querySelector("button") as HTMLButtonElement).click();
    (items[1].shadowRoot!.querySelector("button") as HTMLButtonElement).click();
    await Promise.all(items.map((i) => i.updateComplete));
    expect(items[0].open).toBe(true);
    expect(items[1].open).toBe(true);
    wrap.remove();
  });

  it("toggles via keyboard and respects disabled", async () => {
    const { items, wrap } = await mount(`
      <strata-accordion>
        <strata-accordion-item disabled><span slot="header">One</span>Body</strata-accordion-item>
      </strata-accordion>
    `);
    const btn = items[0].shadowRoot!.querySelector(
      "button",
    ) as HTMLButtonElement;
    btn.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true }),
    );
    await items[0].updateComplete;
    expect(items[0].open).toBe(false);
    expect(btn.disabled).toBe(true);
    wrap.remove();
  });

  it("reflects variant on the host", async () => {
    const { acc, wrap } = await mount(`
      <strata-accordion variant="bordered">
        <strata-accordion-item><span slot="header">One</span>Body</strata-accordion-item>
      </strata-accordion>
    `);
    expect(acc.getAttribute("variant")).toBe("bordered");
    wrap.remove();
  });
});

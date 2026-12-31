import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/index.js";
import { floatingLayerRoot } from "../src/utils/floating-layer.js";

type OverlayEl = HTMLElement & {
  open: boolean;
  updateComplete: Promise<boolean>;
};

async function mount<T extends HTMLElement>(tag: string): Promise<T> {
  const el = document.createElement(tag) as T;
  document.body.appendChild(el);
  await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  return el;
}

function flush() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

async function settle(...els: Array<{ updateComplete: Promise<unknown> }>) {
  for (let i = 0; i < 3; i++) {
    await Promise.all(els.map((el) => el.updateComplete));
    await flush();
  }
}

function pressEscape(): KeyboardEvent {
  const event = new KeyboardEvent("keydown", {
    key: "Escape",
    bubbles: true,
    cancelable: true,
    composed: true,
  });
  document.dispatchEvent(event);
  return event;
}

afterEach(() => {
  document.body.innerHTML = "";
  document.body.style.overflow = "";
});

describe("overlay stack priority", () => {
  it("a popover above a drawer answers Escape first", async () => {
    const drawer = await mount<OverlayEl>("strata-drawer");
    const popover = await mount<OverlayEl>("strata-popover");
    drawer.open = true;
    await settle(drawer);
    popover.open = true;
    await settle(popover);
    pressEscape();
    await settle(drawer, popover);
    expect(popover.open).toBe(false);
    expect(drawer.open).toBe(true);
    pressEscape();
    await settle(drawer, popover);
    expect(drawer.open).toBe(false);
    drawer.remove();
    popover.remove();
  });

  it("a select popup Escape does not dismiss the drawer beneath it", async () => {
    const drawer = await mount<OverlayEl>("strata-drawer");
    const select = (await mount<HTMLElement>(
      "strata-select",
    )) as HTMLElement & {
      options: Array<{ value: string; label: string }>;
      updateComplete: Promise<boolean>;
    };
    select.options = [{ value: "a", label: "A" }];
    await select.updateComplete;
    drawer.open = true;
    await settle(drawer);
    const trigger = select.shadowRoot!.querySelector<HTMLButtonElement>(
      ".strata-select__trigger",
    )!;
    trigger.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "ArrowDown",
        bubbles: true,
        composed: true,
      }),
    );
    await select.updateComplete;
    expect(
      floatingLayerRoot(select)
        ?.querySelector(".strata-select__popup")
        ?.hasAttribute("hidden"),
    ).toBe(false);
    // Escape inside the select closes only the popup (stopPropagation).
    trigger.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    await settle(select);
    expect(
      floatingLayerRoot(select)
        ?.querySelector(".strata-select__popup")
        ?.hasAttribute("hidden"),
    ).toBe(true);
    expect(drawer.open).toBe(true);
    // A document-level Escape now reaches the drawer.
    pressEscape();
    await settle(drawer, select);
    expect(drawer.open).toBe(false);
    drawer.remove();
    select.remove();
  });

  it("a tooltip Escape hides the tooltip without dismissing the drawer", async () => {
    const drawer = await mount<OverlayEl>("strata-drawer");
    const tooltip = (await mount<HTMLElement>(
      "strata-tooltip",
    )) as HTMLElement & { updateComplete: Promise<unknown> };
    (tooltip as unknown as { text: string }).text = "Hint";
    (tooltip as unknown as { delay: number }).delay = 0;
    await tooltip.updateComplete;
    drawer.open = true;
    await settle(drawer);
    const inner =
      tooltip.shadowRoot!.querySelector<HTMLElement>(".strata-tooltip")!;
    inner.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
    // Show delay (0ms) + Lit update + hide delay are all timer-driven.
    await new Promise((resolve) => setTimeout(resolve, 20));
    await tooltip.updateComplete;
    const bubble = () =>
      floatingLayerRoot(tooltip)?.querySelector("[role='tooltip']");
    expect(bubble()?.getAttribute("aria-hidden")).toBe("false");
    // Escape targeted inside the tooltip hides it and stops there.
    inner.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        composed: true,
        cancelable: true,
      }),
    );
    await new Promise((resolve) => setTimeout(resolve, 150));
    await tooltip.updateComplete;
    expect(bubble()?.getAttribute("aria-hidden")).toBe("true");
    expect(drawer.open).toBe(true);
    drawer.remove();
    tooltip.remove();
  });
});

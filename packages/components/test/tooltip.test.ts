import { describe, it, expect, afterEach } from "vitest";
import "../src/elements/index.ts";
import { floatingLayerRoot } from "../src/utils/floating-layer.js";

function flush(ms = 0) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function mount(attrs: Record<string, string> = {}) {
  const el = document.createElement("strata-tooltip") as HTMLElement & {
    text: string;
    delay: number;
    position: string;
    align: string;
    updateComplete: Promise<unknown>;
  };
  for (const [name, value] of Object.entries(attrs)) {
    el.setAttribute(name, value);
  }
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

function inner(el: HTMLElement) {
  return el.shadowRoot!.querySelector<HTMLElement>(".strata-tooltip")!;
}

function bubble(el: HTMLElement) {
  return floatingLayerRoot(el)?.querySelector<HTMLElement>(
    ".strata-tooltip__bubble",
  );
}

async function show(el: HTMLElement) {
  inner(el).dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
  await flush(200);
  await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("strata-tooltip", () => {
  it("renders the bubble in the body-level floating layer, not the shadow root", async () => {
    const el = await mount({ text: "Hint" });
    el.text = "Hint";
    await el.updateComplete;
    await show(el);
    const bub = bubble(el);
    expect(bub).toBeTruthy();
    expect(bub!.textContent).toContain("Hint");
    expect(bub!.getAttribute("role")).toBe("tooltip");
    // Outside every ancestor that could clip it.
    expect(bub!.closest("[data-strata-floating]")).toBeTruthy();
    expect(el.shadowRoot!.querySelector("[role='tooltip']")).toBeNull();
    el.remove();
  });

  it("shows after the configured delay and hides on mouseleave", async () => {
    const el = await mount();
    (el as { delay: number }).delay = 0;
    el.text = "Hint";
    await el.updateComplete;
    inner(el).dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
    await flush(20);
    await el.updateComplete;
    expect(bubble(el)?.getAttribute("aria-hidden")).toBe("false");
    inner(el).dispatchEvent(new MouseEvent("mouseleave", { bubbles: true }));
    await flush(200);
    await el.updateComplete;
    expect(bubble(el)?.getAttribute("aria-hidden")).toBe("true");
    el.remove();
  });

  it("shows on focus and Escape hides it without reaching overlays", async () => {
    const el = await mount();
    (el as { delay: number }).delay = 0;
    el.text = "Hint";
    await el.updateComplete;
    inner(el).dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    await flush(20);
    await el.updateComplete;
    expect(bubble(el)?.getAttribute("aria-hidden")).toBe("false");
    const escape = new KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    inner(el).dispatchEvent(escape);
    expect(escape.defaultPrevented).toBe(false); // stopPropagation, not preventDefault
    await flush(200);
    await el.updateComplete;
    expect(bubble(el)?.getAttribute("aria-hidden")).toBe("true");
    el.remove();
  });

  it("removes the floating layer when disconnected", async () => {
    const el = await mount();
    (el as { delay: number }).delay = 0;
    el.text = "Hint";
    await el.updateComplete;
    await show(el);
    expect(floatingLayerRoot(el)).toBeTruthy();
    el.remove();
    expect(floatingLayerRoot(el)).toBeNull();
  });
});

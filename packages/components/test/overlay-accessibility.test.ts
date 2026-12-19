import { describe, it, expect } from "vitest";
import "../src/elements/index.ts";

async function mount<T extends HTMLElement>(tag: string): Promise<T> {
  const el = document.createElement(tag) as T;
  document.body.appendChild(el);
  await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  return el;
}

function flush() {
  return new Promise((r) => setTimeout(r, 0));
}

describe("overlay accessibility fixes", () => {
  it("drawer moves focus inside on open and restores it on close", async () => {
    const trigger = document.createElement("button");
    document.body.appendChild(trigger);
    trigger.focus();
    const el = await mount<HTMLElement & { open: boolean }>("strata-drawer");
    el.setAttribute("title", "Filtros");
    el.open = true;
    await flush();
    await flush();
    const focused = el.shadowRoot?.activeElement;
    expect(focused?.tagName.toLowerCase()).toBe("strata-close-button");
    el.open = false;
    await flush();
    expect(document.activeElement).toBe(trigger);
    el.remove();
    trigger.remove();
  });

  it("modal closes on Escape and keeps a fallback accessible name", async () => {
    const el = await mount<HTMLElement & { open: boolean }>("strata-modal");
    el.open = true;
    await flush();
    const content = el.shadowRoot?.querySelector("[role=dialog]");
    expect(content?.getAttribute("aria-label")).toBe("Modal");
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    await new Promise((resolve) => setTimeout(resolve, 320));
    await flush();
    expect(el.open).toBe(false);
    el.remove();
  });

  it("modal exposes a fallback accessible name when title is empty", async () => {
    const el = await mount<HTMLElement & { open: boolean }>("strata-modal");
    el.open = true;
    await flush();
    const content = el.shadowRoot?.querySelector("[role=dialog]");
    expect(content?.getAttribute("aria-label")).toBe("Modal");
    el.remove();
  });
});

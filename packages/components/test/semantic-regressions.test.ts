import { describe, it, expect } from "vitest";
import "../src/elements/index.ts";
import "../src/extras/ticker.js";

async function mount<T extends HTMLElement>(tag: string): Promise<T> {
  const el = document.createElement(tag) as T;
  document.body.appendChild(el);
  await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  return el;
}

function flush() {
  return new Promise((r) => setTimeout(r, 0));
}

describe("axe regressions", () => {
  it("filter-bar keeps list items inside a real list", async () => {
    const el = await mount<HTMLElement>("strata-filter-bar");
    const group = el.shadowRoot?.querySelector('[role="group"]');
    const ul = group?.querySelector("ul");
    expect(ul).toBeTruthy();
    expect(ul?.getAttribute("role")).toBeNull();
    expect(ul?.querySelectorAll(":scope > li").length).toBeGreaterThan(0);
    el.remove();
  });

  it("ticker exposes its scrollable list to the keyboard", async () => {
    const el = await mount<HTMLElement>("strata-ticker");
    const ul = el.shadowRoot?.querySelector("ul");
    expect(ul?.getAttribute("tabindex")).toBe("0");
    el.remove();
  });

  it("comment maps role-label to its badge without touching ARIA role", async () => {
    const el = await mount<HTMLElement>("strata-comment");
    el.setAttribute("role-label", "Autor");
    el.setAttribute("author", "Ana");
    await flush();
    expect((el as unknown as { role: string }).role).toBe("Autor");
    expect(el.getAttribute("role")).toBeNull();
    el.remove();
  });
});

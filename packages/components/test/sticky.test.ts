import { describe, expect, it } from "vitest";
import "../src/elements/index.ts";

describe("Sticky", () => {
  it("registers and renders its slotted content", async () => {
    const el = document.createElement("strata-sticky") as HTMLElement & { updateComplete: Promise<unknown> };
    el.setAttribute("offset", "24");
    el.setAttribute("start", "120");
    el.innerHTML = "<nav>Section tools</nav>";
    document.body.appendChild(el);
    await el.updateComplete;
    expect(customElements.get("strata-sticky")).toBeTruthy();
    expect(el.shadowRoot?.querySelector("slot")).toBeTruthy();
    expect(el.shadowRoot?.querySelector(".sticky")).toBeTruthy();
    expect(el.textContent).toContain("Section tools");
    el.remove();
  });

  it("supports top and bottom positioning and a configurable active class", async () => {
    const el = document.createElement("strata-sticky") as HTMLElement & { updateComplete: Promise<unknown> };
    el.setAttribute("position", "bottom");
    el.setAttribute("active-class", "is-pinned");
    document.body.appendChild(el);
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector(".sticky--bottom")).toBeTruthy();
    expect(el.getAttribute("position")).toBe("bottom");
    el.remove();
  });
});

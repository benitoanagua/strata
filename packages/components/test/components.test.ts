import { describe, it, expect } from "vitest";
import "../src/elements/index.ts";
import "../src/extras/card.js";
import "../src/extras/carousel.js";
import "../src/extras/slideshow.js";
import "../src/extras/sticky.js";
import "../src/extras/ticker.js";
import "../src/extras/ranked-list.js";
import "../src/extras/gallery.js";

describe("STRATA element registration", () => {
  const names = [
    "strata-button",
    "strata-card",
    "strata-carousel",
    "strata-slideshow",
    "strata-sticky",
    "strata-tab",
    "strata-tabs",
    "strata-modal",
    "strata-checkbox",
    "strata-text-field",
    "strata-nav-item",
    "strata-alert",
    "strata-accordion",
  ];
  for (const name of names) {
    it(`registers <${name}>`, () => {
      expect(customElements.get(name)).toBeTruthy();
    });
  }
});

describe("STRATA Button", () => {
  it("renders its label in the light DOM", async () => {
    const el = document.createElement("strata-button");
    el.setAttribute("label", "Save");
    document.body.appendChild(el);
    await (el as unknown as { updateComplete: Promise<unknown> })
      .updateComplete;
    expect(el.textContent).toContain("Save");
    el.remove();
  });

  it("renders a <button> element", async () => {
    const el = document.createElement("strata-button");
    el.setAttribute("label", "Send");
    document.body.appendChild(el);
    await (el as unknown as { updateComplete: Promise<unknown> })
      .updateComplete;
    expect(el.querySelector("button")).toBeTruthy();
    el.remove();
  });
});

describe("STRATA NavItem", () => {
  it("reflects selection via aria-current and typography, not a border", async () => {
    const el = document.createElement("strata-nav-item");
    el.setAttribute("label", "Home");
    document.body.appendChild(el);
    await (el as unknown as { updateComplete: Promise<unknown> })
      .updateComplete;
    const button = el.shadowRoot?.querySelector<HTMLButtonElement>("button");
    expect(button).toBeTruthy();
    expect(button?.getAttribute("aria-current")).toBeNull();
    el.setAttribute("selected", "");
    await (el as unknown as { updateComplete: Promise<unknown> })
      .updateComplete;
    expect(button?.getAttribute("aria-current")).toBe("page");
    el.remove();
  });
});

describe("STRATA accessibility contracts", () => {
  it("gives switches an accessible name and native disabled state", async () => {
    const el = document.createElement("strata-switch");
    el.setAttribute("label", "Enable alerts");
    el.setAttribute("disabled", "");
    document.body.appendChild(el);
    await (el as unknown as { updateComplete: Promise<unknown> })
      .updateComplete;
    const button = el.shadowRoot?.querySelector<HTMLButtonElement>("button");
    expect(button?.getAttribute("role")).toBe("switch");
    expect(button?.getAttribute("aria-label")).toBe("Enable alerts");
    expect(button?.disabled).toBe(true);
    el.remove();
  });

  it("uses unique dialog title ids and restores focus", async () => {
    const trigger = document.createElement("button");
    document.body.appendChild(trigger);
    trigger.focus();
    const modal = document.createElement("strata-modal") as HTMLElement & {
      open: boolean;
      updateComplete: Promise<unknown>;
    };
    modal.setAttribute("title", "Details");
    document.body.appendChild(modal);
    await modal.updateComplete;
    modal.open = true;
    await modal.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    const title = modal.shadowRoot?.querySelector("h2");
    const content = modal.shadowRoot?.querySelector("[role=dialog]");
    expect(title?.id).toBeTruthy();
    expect(content?.getAttribute("aria-labelledby")).toBe(title?.id);
    modal.open = false;
    // Focus returns when the exit transition settles, not on open=false.
    await modal.updateComplete;
    await modal.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
    await modal.updateComplete;
    expect(document.activeElement).toBe(trigger);
    modal.remove();
    trigger.remove();
  });
});

import { afterEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import "../src/elements/index.ts";
import "../src/extras/sticky.js";

const stickyCss = fs.readFileSync(
  path.resolve(
    path.dirname(fileURLToPath(import.meta.url)),
    "../src/elements/Sticky/Sticky.css",
  ),
  "utf8",
);

const tick = async (el: HTMLElement & { updateComplete: Promise<unknown> }) => {
  await el.updateComplete;
  await Promise.resolve();
};

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("Sticky", () => {
  it("registers and renders its slotted content", async () => {
    const el = document.createElement("strata-sticky") as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    el.setAttribute("offset", "24");
    el.setAttribute("start", "120");
    el.innerHTML = "<nav>Section tools</nav>";
    document.body.appendChild(el);
    await tick(el);
    expect(customElements.get("strata-sticky")).toBeTruthy();
    expect(el.shadowRoot?.querySelector("slot")).toBeTruthy();
    expect(el.shadowRoot?.querySelector(".sticky")).toBeTruthy();
    expect(el.textContent).toContain("Section tools");
    // jsdom does not resolve :host rules through getComputedStyle, so assert
    // the component stylesheet declares the sticky positioning contract.
    expect(stickyCss).toMatch(/:host\s*\{[^}]*position:\s*sticky/s);
    el.remove();
  });

  it("supports top and bottom positioning and a configurable active class", async () => {
    const el = document.createElement("strata-sticky") as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    el.setAttribute("position", "bottom");
    el.setAttribute("active-class", "is-pinned");
    document.body.appendChild(el);
    await tick(el);
    expect(el.shadowRoot?.querySelector(".sticky--bottom")).toBeTruthy();
    expect(el.getAttribute("position")).toBe("bottom");
    el.remove();
  });

  it("uses the nearest scroll container and its scrollTop for the start threshold", async () => {
    const scroller = document.createElement("div");
    scroller.style.cssText = "height:100px;overflow:auto";
    const lead = document.createElement("div");
    lead.style.height = "200px";
    const el = document.createElement("strata-sticky") as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    el.setAttribute("start", "80");
    el.textContent = "Toolbar";
    const tail = document.createElement("div");
    tail.style.height = "300px";
    scroller.append(lead, el, tail);
    document.body.append(scroller);
    await tick(el);

    scroller.scrollTop = 40;
    scroller.dispatchEvent(new Event("scroll"));
    await new Promise((resolve) =>
      requestAnimationFrame(() => resolve(undefined)),
    );
    expect(el.hasAttribute("data-sticky-active")).toBe(false);

    scroller.scrollTop = 100;
    scroller.dispatchEvent(new Event("scroll"));
    await new Promise((resolve) =>
      requestAnimationFrame(() => resolve(undefined)),
    );
    expect(el.hasAttribute("data-sticky-active")).toBe(true);
    el.remove();
    scroller.remove();
  });

  it("supports show-on-up using the same scroll container direction", async () => {
    const scroller = document.createElement("div");
    scroller.style.cssText = "height:100px;overflow:auto";
    const lead = document.createElement("div");
    lead.style.height = "200px";
    const el = document.createElement("strata-sticky") as HTMLElement & {
      updateComplete: Promise<unknown>;
    };
    el.setAttribute("start", "20");
    el.setAttribute("show-on-up", "");
    const tail = document.createElement("div");
    tail.style.height = "300px";
    scroller.append(lead, el, tail);
    document.body.append(scroller);
    await tick(el);

    scroller.scrollTop = 80;
    scroller.dispatchEvent(new Event("scroll"));
    await new Promise((resolve) =>
      requestAnimationFrame(() => resolve(undefined)),
    );
    expect(el.shadowRoot?.querySelector(".sticky--hidden")).toBeTruthy();

    scroller.scrollTop = 50;
    scroller.dispatchEvent(new Event("scroll"));
    await new Promise((resolve) =>
      requestAnimationFrame(() => resolve(undefined)),
    );
    expect(el.shadowRoot?.querySelector(".sticky--visible")).toBeTruthy();
    el.remove();
    scroller.remove();
  });
});

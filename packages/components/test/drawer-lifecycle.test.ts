import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/index.js";
import type { DrawerCloseReason } from "../src/elements/Drawer/Drawer.js";

type DrawerEl = HTMLElement & {
  open: boolean;
  escClose: boolean;
  closeOnOverlay: boolean;
  overlay: boolean;
  position: "left" | "right";
  updateComplete: Promise<boolean>;
  requestClose: (reason?: DrawerCloseReason) => void;
};

async function mountDrawer(innerHTML = ""): Promise<DrawerEl> {
  const el = document.createElement("strata-drawer") as DrawerEl;
  el.innerHTML = innerHTML;
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

afterEach(() => {
  document.body.innerHTML = "";
  document.body.style.overflow = "";
});

function pressKey(key: string): KeyboardEvent {
  const event = new KeyboardEvent("keydown", {
    key,
    bubbles: true,
    cancelable: true,
  });
  document.dispatchEvent(event);
  return event;
}

function recordEvents(el: HTMLElement, names: string[]): string[] {
  const seen: string[] = [];
  for (const name of names) {
    el.addEventListener(name, () => seen.push(name));
  }
  return seen;
}

function lastEvent(el: HTMLElement, name: string): Promise<CustomEvent> {
  return new Promise((resolve) =>
    el.addEventListener(name, (e) => resolve(e as CustomEvent), { once: true }),
  );
}

const LIFECYCLE = [
  "drawer-before-show",
  "drawer-show",
  "drawer-open",
  "drawer-shown",
  "drawer-before-hide",
  "drawer-hide",
  "drawer-close",
  "drawer-hidden",
];

describe("strata-drawer close flow and lifecycle", () => {
  it("emits the full lifecycle in order and reports the close reason", async () => {
    const el = await mountDrawer();
    const seen = recordEvents(el, LIFECYCLE);
    const closeEvent = lastEvent(el, "drawer-close");
    el.open = true;
    await el.updateComplete;
    expect(seen).toEqual([
      "drawer-before-show",
      "drawer-show",
      "drawer-open",
      "drawer-shown",
    ]);
    el.open = false;
    await el.updateComplete;
    expect(seen).toEqual([...LIFECYCLE]);
    expect((await closeEvent).detail).toEqual({ reason: "programmatic" });
    el.remove();
  });

  it("requestClose routes every reason through the same flow", async () => {
    const el = await mountDrawer();
    const reasons: unknown[] = [];
    el.addEventListener("drawer-close", (e) =>
      reasons.push((e as CustomEvent).detail?.reason),
    );
    for (const reason of [
      "escape",
      "backdrop",
      "close-button",
      "internal-control",
      "programmatic",
    ] as DrawerCloseReason[]) {
      el.open = true;
      await el.updateComplete;
      el.requestClose(reason);
      await el.updateComplete;
      expect(el.open).toBe(false);
    }
    expect(reasons).toEqual([
      "escape",
      "backdrop",
      "close-button",
      "internal-control",
      "programmatic",
    ]);
    el.remove();
  });

  it("closes on Escape only when esc-close is enabled and only when topmost", async () => {
    const bottom = await mountDrawer();
    const top = await mountDrawer();
    bottom.open = true;
    top.open = true;
    await Promise.all([bottom.updateComplete, top.updateComplete]);
    const topClose = lastEvent(top, "drawer-close");
    pressKey("Escape");
    await top.updateComplete;
    // Only the topmost drawer answers a single Escape.
    expect(top.open).toBe(false);
    expect(bottom.open).toBe(true);
    expect((await topClose).detail).toEqual({ reason: "escape" });
    pressKey("Escape");
    await bottom.updateComplete;
    expect(bottom.open).toBe(false);
    // esc-close disabled: Escape is ignored.
    bottom.escClose = false;
    bottom.open = true;
    await bottom.updateComplete;
    pressKey("Escape");
    await bottom.updateComplete;
    expect(bottom.open).toBe(true);
    bottom.remove();
    top.remove();
  });

  it("closes on backdrop click only when close-on-overlay is enabled", async () => {
    const el = await mountDrawer();
    el.open = true;
    await el.updateComplete;
    el.closeOnOverlay = false;
    el.shadowRoot
      ?.querySelector(".strata-drawer-backdrop")
      ?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await el.updateComplete;
    expect(el.open).toBe(true);
    el.closeOnOverlay = true;
    const closeEvent = lastEvent(el, "drawer-close");
    el.shadowRoot
      ?.querySelector(".strata-drawer-backdrop")
      ?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect((await closeEvent).detail).toEqual({ reason: "backdrop" });
    el.remove();
  });

  it("does not close when clicking inside the panel without data-drawer-close", async () => {
    const el = await mountDrawer("<p>Body</p>");
    el.open = true;
    await el.updateComplete;
    el.shadowRoot
      ?.querySelector(".strata-drawer__body")
      ?.dispatchEvent(
        new MouseEvent("click", { bubbles: true, composed: true }),
      );
    await el.updateComplete;
    expect(el.open).toBe(true);
    el.remove();
  });

  it("closes via the close button and via data-drawer-close delegation", async () => {
    const el = await mountDrawer("<button data-drawer-close>Apply</button>");
    el.open = true;
    await el.updateComplete;
    const internalClose = lastEvent(el, "drawer-close");
    el.querySelector("[data-drawer-close]")?.dispatchEvent(
      new MouseEvent("click", { bubbles: true, composed: true }),
    );
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect((await internalClose).detail).toEqual({
      reason: "internal-control",
    });
    // Close button goes through the same requestClose flow.
    el.open = true;
    await el.updateComplete;
    const buttonClose = lastEvent(el, "drawer-close");
    el.shadowRoot
      ?.querySelector("strata-close-button")
      ?.shadowRoot?.querySelector("button")
      ?.click();
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect((await buttonClose).detail).toEqual({ reason: "close-button" });
    el.remove();
  });

  it("traps Tab while open and releases it after close", async () => {
    const el = await mountDrawer('<a href="#">Link</a>');
    el.open = true;
    await el.updateComplete;
    const trapped = pressKey("Tab");
    expect(trapped.defaultPrevented).toBe(true);
    el.requestClose("programmatic");
    await el.updateComplete;
    const released = pressKey("Tab");
    expect(released.defaultPrevented).toBe(false);
    el.remove();
  });

  it("locks body scroll while open and restores it on hidden", async () => {
    const el = await mountDrawer();
    el.open = true;
    await el.updateComplete;
    expect(document.body.style.overflow).toBe("hidden");
    el.open = false;
    await el.updateComplete;
    expect(document.body.style.overflow).toBe("");
    el.remove();
  });

  it("keeps the panel accessible while closing and restores focus when hidden", async () => {
    const trigger = document.createElement("button");
    document.body.appendChild(trigger);
    trigger.focus();
    const el = await mountDrawer();
    el.open = true;
    await el.updateComplete;
    await Promise.resolve();
    const panel = el.shadowRoot?.querySelector(".strata-drawer") as HTMLElement;
    expect(panel.getAttribute("aria-hidden")).toBe("false");
    expect(panel.hasAttribute("inert")).toBe(false);
    expect(el.shadowRoot?.activeElement?.tagName.toLowerCase()).toBe(
      "strata-close-button",
    );
    el.open = false;
    await el.updateComplete;
    expect(panel.getAttribute("aria-hidden")).toBe("true");
    expect(panel.hasAttribute("inert")).toBe(true);
    expect(document.activeElement).toBe(trigger);
    el.remove();
    trigger.remove();
  });

  it("handles rapid open/close without duplicate events", async () => {
    const el = await mountDrawer();
    const seen = recordEvents(el, LIFECYCLE);
    el.open = true;
    await el.updateComplete;
    el.open = false;
    await el.updateComplete;
    el.open = true;
    await el.updateComplete;
    expect(seen.filter((n) => n === "drawer-open")).toHaveLength(2);
    expect(seen.filter((n) => n === "drawer-shown")).toHaveLength(2);
    expect(seen.filter((n) => n === "drawer-close")).toHaveLength(1);
    expect(seen.filter((n) => n === "drawer-hidden")).toHaveLength(1);
    expect(el.open).toBe(true);
    el.remove();
  });

  it("cleans up listeners, overlay stack and scroll lock when disconnected mid-transition", async () => {
    const el = await mountDrawer();
    el.open = true;
    await el.updateComplete;
    expect(document.body.style.overflow).toBe("hidden");
    el.remove();
    expect(document.body.style.overflow).toBe("");
    // After disconnect, Escape must not throw nor reopen anything.
    pressKey("Escape");
    expect(el.open).toBe(true); // property untouched; element is gone
  });
});

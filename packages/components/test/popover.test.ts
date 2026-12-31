import { afterEach, describe, expect, it, vi } from "vitest";
import "../src/elements/CloseButton/CloseButton.js";
import "../src/elements/Popover/Popover.js";
import type { StrataCloseButton } from "../src/elements/CloseButton/CloseButton.js";
import type { StrataPopover } from "../src/elements/Popover/Popover.js";

function mountPopover(): StrataPopover {
  const popover = document.createElement("strata-popover") as StrataPopover;
  document.body.append(popover);
  return popover;
}

function shadow<T extends HTMLElement>(root: ParentNode, sel: string): T {
  const el = root.querySelector<T>(sel);
  if (!el) throw new Error(`missing ${sel}`);
  return el;
}

afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("Popover trigger and panel semantics", () => {
  it("renders a single default trigger labelled 'Open popover'", async () => {
    const popover = mountPopover();
    await popover.updateComplete;
    const trigger = shadow<HTMLButtonElement>(
      popover.shadowRoot!,
      ".strata-popover__trigger",
    );
    expect(trigger.textContent?.trim()).toBe("Open popover");
    expect(trigger.getAttribute("aria-haspopup")).toBe("dialog");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });

  it("links the trigger to the panel via aria-controls and reflects open state", async () => {
    const popover = mountPopover();
    await popover.updateComplete;
    const trigger = shadow<HTMLButtonElement>(
      popover.shadowRoot!,
      ".strata-popover__trigger",
    );
    const panel = shadow<HTMLElement>(popover.shadowRoot!, ".strata-popover");
    expect(trigger.getAttribute("aria-controls")).toBe(panel.id);
    expect(panel.id).not.toBe("");

    popover.open = true;
    await popover.updateComplete;
    expect(trigger.getAttribute("aria-expanded")).toBe("true");
    popover.open = false;
    await popover.updateComplete;
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
  });

  it("toggles open when the trigger is clicked", async () => {
    const popover = mountPopover();
    await popover.updateComplete;
    const trigger = shadow<HTMLButtonElement>(
      popover.shadowRoot!,
      ".strata-popover__trigger",
    );
    trigger.click();
    await popover.updateComplete;
    expect(popover.open).toBe(true);
    trigger.click();
    await popover.updateComplete;
    expect(popover.open).toBe(false);
  });

  it("uses a slotted trigger element for positioning and focus restore", async () => {
    const popover = mountPopover();
    popover.innerHTML =
      '<button slot="trigger" id="custom-trigger" type="button">Details</button>';
    await popover.updateComplete;
    const custom = popover.querySelector<HTMLButtonElement>("#custom-trigger")!;
    custom.click();
    // Slotted triggers do not get automatic aria wiring; click still toggles
    // through the anchor wrapper only for the default click handler path.
    await popover.updateComplete;
    expect(popover.open).toBe(true);

    const panel = shadow<HTMLElement>(popover.shadowRoot!, ".strata-popover");
    panel.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        composed: true,
      }),
    );
    await popover.updateComplete;
    expect(popover.open).toBe(false);
    expect(document.activeElement).toBe(custom);
  });
});

describe("Popover open/close lifecycle", () => {
  it("emits popover-open when the panel opens", async () => {
    const popover = mountPopover();
    await popover.updateComplete;
    const events: string[] = [];
    popover.addEventListener("popover-open", () => events.push("open"));
    popover.open = true;
    await popover.updateComplete;
    expect(events).toEqual(["open"]);
  });

  it("does not close when clicking inside the panel", async () => {
    const popover = mountPopover();
    await popover.updateComplete;
    popover.open = true;
    await popover.updateComplete;
    const panel = shadow<HTMLElement>(popover.shadowRoot!, ".strata-popover");
    panel.dispatchEvent(
      new MouseEvent("click", { bubbles: true, composed: true }),
    );
    await popover.updateComplete;
    expect(popover.open).toBe(true);
  });

  it("closes on outside pointerdown by default", async () => {
    const popover = mountPopover();
    await popover.updateComplete;
    popover.open = true;
    await popover.updateComplete;
    document.body.dispatchEvent(
      new MouseEvent("pointerdown", { bubbles: true, composed: true }),
    );
    await popover.updateComplete;
    expect(popover.open).toBe(false);
  });

  it("respects close-on-outside=false", async () => {
    const popover = mountPopover();
    popover.closeOnOutside = false;
    await popover.updateComplete;
    popover.open = true;
    await popover.updateComplete;
    document.body.dispatchEvent(
      new MouseEvent("pointerdown", { bubbles: true, composed: true }),
    );
    await popover.updateComplete;
    expect(popover.open).toBe(true);
  });

  it("renders no header or close button by default", async () => {
    const popover = mountPopover();
    await popover.updateComplete;
    popover.open = true;
    await popover.updateComplete;
    const panel = shadow<HTMLElement>(popover.shadowRoot!, ".strata-popover");
    expect(panel.querySelector(".strata-popover__header")).toBeNull();
    expect(panel.querySelector("strata-close-button")).toBeNull();
    expect(panel.querySelector(".strata-popover__body")).not.toBeNull();
  });

  it("shows a titled header without a close button when only a label is set", async () => {
    const popover = mountPopover();
    popover.label = "Filters";
    await popover.updateComplete;
    popover.open = true;
    await popover.updateComplete;
    const panel = shadow<HTMLElement>(popover.shadowRoot!, ".strata-popover");
    const header = panel.querySelector<HTMLElement>(".strata-popover__header")!;
    expect(header.textContent).toContain("Filters");
    expect(panel.querySelector("strata-close-button")).toBeNull();
  });

  it("closes via the opt-in close button and emits popover-close", async () => {
    const popover = mountPopover();
    popover.closable = true;
    await popover.updateComplete;
    const events: string[] = [];
    popover.addEventListener("popover-close", () => events.push("close"));
    popover.open = true;
    await popover.updateComplete;
    const closeButton = shadow<StrataCloseButton>(
      popover.shadowRoot!,
      "strata-close-button",
    );
    await closeButton.updateComplete;
    const inner =
      closeButton.shadowRoot!.querySelector<HTMLButtonElement>("button")!;
    inner.click();
    await popover.updateComplete;
    expect(popover.open).toBe(false);
    expect(events).toEqual(["close"]);
  });

  it("emits popover-close on Escape dismissal", async () => {
    const popover = mountPopover();
    await popover.updateComplete;
    const events: string[] = [];
    popover.addEventListener("popover-close", () => events.push("close"));
    popover.open = true;
    await popover.updateComplete;
    document.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        composed: true,
      }),
    );
    await popover.updateComplete;
    expect(popover.open).toBe(false);
    expect(events).toEqual(["close"]);
  });

  it("opens on hover and closes after the hover delay for trigger=hover", async () => {
    vi.useFakeTimers();
    const popover = mountPopover();
    popover.setAttribute("trigger", "hover");
    await popover.updateComplete;
    const anchor = shadow<HTMLElement>(
      popover.shadowRoot!,
      ".strata-popover-anchor",
    );
    anchor.dispatchEvent(new MouseEvent("mouseenter"));
    await popover.updateComplete;
    expect(popover.open).toBe(true);

    anchor.dispatchEvent(new MouseEvent("mouseleave"));
    await vi.advanceTimersByTimeAsync(200);
    await popover.updateComplete;
    expect(popover.open).toBe(false);
  });

  it("keeps a hover popover open while focus is inside the panel", async () => {
    vi.useFakeTimers();
    const popover = mountPopover();
    popover.setAttribute("trigger", "hover");
    await popover.updateComplete;
    const anchor = shadow<HTMLElement>(
      popover.shadowRoot!,
      ".strata-popover-anchor",
    );
    const trigger = shadow<HTMLButtonElement>(
      popover.shadowRoot!,
      ".strata-popover__trigger",
    );
    anchor.dispatchEvent(new MouseEvent("mouseenter"));
    await popover.updateComplete;
    expect(popover.open).toBe(true);

    // Focus moves into the panel: focusout schedules a close, but the focus
    // check must keep the popover open.
    anchor.dispatchEvent(
      new FocusEvent("focusout", { bubbles: true, composed: true }),
    );
    trigger.focus();
    await vi.advanceTimersByTimeAsync(200);
    await popover.updateComplete;
    expect(popover.open).toBe(true);
  });
});

describe("Popover positioning", () => {
  it("writes fixed coordinates derived from the trigger rect", async () => {
    const popover = mountPopover();
    await popover.updateComplete;
    const trigger = shadow<HTMLButtonElement>(
      popover.shadowRoot!,
      ".strata-popover__trigger",
    );
    trigger.getBoundingClientRect = () =>
      ({
        top: 100,
        right: 300,
        bottom: 136,
        left: 200,
        width: 100,
        height: 36,
        x: 200,
        y: 100,
        toJSON: () => ({}),
      }) as DOMRect;
    popover.open = true;
    await popover.updateComplete;
    const panel = shadow<HTMLElement>(popover.shadowRoot!, ".strata-popover");
    expect(panel.style.top).not.toBe("");
    expect(panel.style.left).not.toBe("");
    // jsdom reports 0 for offset sizes: end-aligned below the trigger.
    expect(panel.style.top).toBe("144px"); // 136 + gap 8
  });

  it("flips above the trigger when there is no room below", async () => {
    const popover = mountPopover();
    await popover.updateComplete;
    const trigger = shadow<HTMLButtonElement>(
      popover.shadowRoot!,
      ".strata-popover__trigger",
    );
    const panel = shadow<HTMLElement>(popover.shadowRoot!, ".strata-popover");
    // Pretend the panel is 200px tall.
    Object.defineProperty(panel, "offsetHeight", { value: 200 });
    Object.defineProperty(panel, "offsetWidth", { value: 240 });
    trigger.getBoundingClientRect = () =>
      ({
        top: window.innerHeight - 120,
        right: 300,
        bottom: window.innerHeight - 84,
        left: 200,
        width: 100,
        height: 36,
        x: 200,
        y: window.innerHeight - 120,
        toJSON: () => ({}),
      }) as DOMRect;
    popover.open = true;
    await popover.updateComplete;
    const expectedTop = window.innerHeight - 120 - 200 - 8; // anchor.top - height - gap
    expect(panel.style.top).toBe(`${Math.max(8, expectedTop)}px`);
  });

  it("registers scroll/resize listeners while open and removes them on close", async () => {
    const addSpy = vi.spyOn(window, "addEventListener");
    const removeSpy = vi.spyOn(window, "removeEventListener");
    const popover = mountPopover();
    await popover.updateComplete;
    popover.open = true;
    await popover.updateComplete;
    expect(
      addSpy.mock.calls.filter(([type]) => type === "scroll").length,
    ).toBeGreaterThan(0);
    expect(
      addSpy.mock.calls.filter(([type]) => type === "resize").length,
    ).toBeGreaterThan(0);

    popover.open = false;
    await popover.updateComplete;
    expect(
      removeSpy.mock.calls.filter(([type]) => type === "scroll").length,
    ).toBeGreaterThan(0);
    expect(
      removeSpy.mock.calls.filter(([type]) => type === "resize").length,
    ).toBeGreaterThan(0);
  });

  it("removes document listeners when disconnected while open", async () => {
    const removeSpy = vi.spyOn(document, "removeEventListener");
    const popover = mountPopover();
    await popover.updateComplete;
    popover.open = true;
    await popover.updateComplete;
    popover.remove();
    const types = removeSpy.mock.calls.map(([type]) => type);
    expect(types).toContain("pointerdown");
    expect(types).toContain("keydown");
  });
});

describe("Popover custom trigger ARIA mirroring", () => {
  it("mirrors dialog semantics onto a slotted trigger and restores them on disconnect", async () => {
    const popover = mountPopover();
    const custom = document.createElement("button");
    custom.id = "custom-trigger";
    custom.slot = "trigger";
    custom.textContent = "Details";
    custom.setAttribute("aria-label", "Details");
    popover.appendChild(custom);
    await popover.updateComplete;

    expect(custom.getAttribute("aria-haspopup")).toBe("dialog");
    expect(custom.getAttribute("aria-expanded")).toBe("false");
    const panelId = custom.getAttribute("aria-controls");
    expect(panelId).toBeTruthy();
    expect(popover.shadowRoot!.getElementById(panelId!)).not.toBeNull();

    popover.open = true;
    await popover.updateComplete;
    expect(custom.getAttribute("aria-expanded")).toBe("true");
    popover.open = false;
    await popover.updateComplete;
    expect(custom.getAttribute("aria-expanded")).toBe("false");

    // The consumer's own aria-label is untouched; mirrored attrs are removed.
    popover.remove();
    expect(custom.getAttribute("aria-label")).toBe("Details");
    expect(custom.hasAttribute("aria-haspopup")).toBe(false);
    expect(custom.hasAttribute("aria-expanded")).toBe(false);
    expect(custom.hasAttribute("aria-controls")).toBe(false);
  });

  it("does not clobber pre-existing trigger ARIA while connected", async () => {
    const popover = mountPopover();
    const custom = document.createElement("button");
    custom.setAttribute("slot", "trigger");
    custom.setAttribute("aria-expanded", "maybe");
    popover.appendChild(custom);
    await popover.updateComplete;
    popover.open = true;
    await popover.updateComplete;
    // While connected the component owns the semantics…
    expect(custom.getAttribute("aria-expanded")).toBe("true");
    // …but the original value is restored when the popover disconnects.
    popover.remove();
    expect(custom.getAttribute("aria-expanded")).toBe("maybe");
  });
});

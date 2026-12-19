import { afterEach, describe, expect, it, vi } from "vitest";
import {
  lockBodyScroll,
  captureActiveElement,
  restoreActiveElement,
  trapTabKey,
  getFocusableElements,
  isTopOverlay,
  pushOverlay,
  readMotionDurationMs,
  removeOverlay,
} from "../src/utils/overlay.js";

describe("shared overlay primitives", () => {
  afterEach(() => {
    document.body.style.overflow = "";
    document.body.innerHTML = "";
  });
  it("keeps body scroll locked until the last overlay releases it", () => {
    document.body.style.overflow = "auto";
    const releaseFirst = lockBodyScroll(document);
    const releaseSecond = lockBodyScroll(document);
    expect(document.body.style.overflow).toBe("hidden");
    releaseFirst();
    expect(document.body.style.overflow).toBe("hidden");
    releaseSecond();
    expect(document.body.style.overflow).toBe("auto");
  });
  it("makes release idempotent", () => {
    document.body.style.overflow = "scroll";
    const release = lockBodyScroll(document);
    release();
    release();
    expect(document.body.style.overflow).toBe("scroll");
  });
  it("captures and restores focus only for connected elements", () => {
    const button = document.createElement("button");
    document.body.append(button);
    button.focus();
    const active = captureActiveElement(document);
    expect(active).toBe(button);
    const other = document.createElement("button");
    document.body.append(other);
    restoreActiveElement(active);
    expect(document.activeElement).toBe(button);
    button.remove();
    restoreActiveElement(active);
    expect(document.activeElement).not.toBe(button);
  });
  it("wraps keyboard focus from the last item to the first", () => {
    const dialog = document.createElement("div");
    const first = document.createElement("button");
    const last = document.createElement("button");
    dialog.append(first, last);
    document.body.append(dialog);
    Object.defineProperty(first, "getClientRects", {
      value: () => [{ width: 1, height: 1 }],
    });
    Object.defineProperty(last, "getClientRects", {
      value: () => [{ width: 1, height: 1 }],
    });
    last.focus();
    const event = new KeyboardEvent("keydown", { key: "Tab", bubbles: true });
    Object.defineProperty(event, "currentTarget", { value: dialog });
    const prevent = vi.fn();
    Object.defineProperty(event, "preventDefault", { value: prevent });
    trapTabKey(event, dialog);
    expect(prevent).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(first);
  });
  it("reads the active element from the shadow root and includes slotted focus targets", () => {
    const host = document.createElement("div");
    const shadow = host.attachShadow({ mode: "open" });
    const dialog = document.createElement("div");
    const first = document.createElement("button");
    const slot = document.createElement("slot");
    dialog.append(first, slot);
    shadow.append(dialog);
    const slotted = document.createElement("button");
    host.append(slotted);
    document.body.append(host);
    for (const element of [first, slotted]) {
      Object.defineProperty(element, "getClientRects", {
        value: () => [{ width: 1, height: 1 }],
      });
    }
    expect(slotted.assignedSlot).toBe(slot);
    // jsdom does not retarget ShadowRoot.activeElement for slotted nodes, so
    // the verifiable contract is that slotted elements are collected as
    // focus targets and the trap still wraps from an outside context.
    expect(getFocusableElements(dialog)).toEqual(
      expect.arrayContaining([first, slotted]),
    );
    slotted.focus();
    const event = new KeyboardEvent("keydown", { key: "Tab", bubbles: true });
    Object.defineProperty(event, "currentTarget", { value: dialog });
    const prevent = vi.fn();
    Object.defineProperty(event, "preventDefault", { value: prevent });
    trapTabKey(event, dialog, true);
    expect(prevent).toHaveBeenCalledOnce();
    expect(shadow.activeElement).toBe(first);
  });
});

describe("overlay stack", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  function host(): HTMLElement {
    const el = document.createElement("div");
    document.body.append(el);
    return el;
  }

  it("only reports the topmost registered overlay", () => {
    const bottom = host();
    const top = host();
    expect(isTopOverlay(bottom)).toBe(false);
    pushOverlay(bottom);
    expect(isTopOverlay(bottom)).toBe(true);
    pushOverlay(top);
    expect(isTopOverlay(bottom)).toBe(false);
    expect(isTopOverlay(top)).toBe(true);
    // Removing the top reveals the one underneath.
    removeOverlay(top);
    expect(isTopOverlay(bottom)).toBe(true);
    removeOverlay(bottom);
    expect(isTopOverlay(bottom)).toBe(false);
    bottom.remove();
    top.remove();
  });

  it("ignores duplicate pushes and missing removals", () => {
    const el = host();
    pushOverlay(el);
    pushOverlay(el);
    expect(isTopOverlay(el)).toBe(true);
    removeOverlay(el);
    expect(isTopOverlay(el)).toBe(false);
    removeOverlay(el); // no-op, must not throw
    el.remove();
  });
});

describe("readMotionDurationMs", () => {
  it("returns the longest computed duration across elements", () => {
    const a = document.createElement("div");
    const b = document.createElement("div");
    document.body.append(a, b);
    const original = window.getComputedStyle.bind(window);
    const spy = vi
      .spyOn(window, "getComputedStyle")
      .mockImplementation((el, pseudo) => {
        const style = original(el, pseudo);
        if (el === a)
          return {
            ...style,
            transitionDuration: "120ms, 0.2s",
          } as CSSStyleDeclaration;
        if (el === b)
          return {
            ...style,
            transitionDuration: "80ms",
          } as CSSStyleDeclaration;
        return style;
      });
    // 0.2s = 200ms wins over 120ms and 80ms.
    expect(readMotionDurationMs([a, b])).toBe(200);
    spy.mockRestore();
    a.remove();
    b.remove();
  });

  it("reads animationDuration when kind is animation and tolerates empty values", () => {
    const el = document.createElement("div");
    document.body.append(el);
    const original = window.getComputedStyle.bind(window);
    const spy = vi
      .spyOn(window, "getComputedStyle")
      .mockImplementation((target, pseudo) => {
        const style = original(target, pseudo);
        if (target === el)
          return {
            ...style,
            animationDuration: "160ms",
          } as CSSStyleDeclaration;
        return style;
      });
    expect(readMotionDurationMs([el], "animation")).toBe(160);
    expect(readMotionDurationMs([], "animation")).toBe(0);
    spy.mockRestore();
    el.remove();
  });
});

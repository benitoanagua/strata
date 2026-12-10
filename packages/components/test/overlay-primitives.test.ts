import { afterEach, describe, expect, it, vi } from "vitest";
import {
  lockBodyScroll,
  captureActiveElement,
  restoreActiveElement,
  trapTabKey,
  getFocusableElements,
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

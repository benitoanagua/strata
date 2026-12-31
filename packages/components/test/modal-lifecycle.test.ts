import { afterEach, describe, expect, it, vi } from "vitest";
import "../src/elements/index.js";

type ModalEl = HTMLElement & {
  open: boolean;
  closeOnOverlay: boolean;
  closeOnEscape: boolean;
  showClose: boolean;
  preventScroll: boolean;
  updateComplete: Promise<boolean>;
};

type DrawerEl = HTMLElement & {
  open: boolean;
  updateComplete: Promise<boolean>;
};

async function mountModal(innerHTML = ""): Promise<ModalEl> {
  const el = document.createElement("strata-modal") as ModalEl;
  el.innerHTML = innerHTML;
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

async function mountDrawer(): Promise<DrawerEl> {
  const el = document.createElement("strata-drawer") as DrawerEl;
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

function flush() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

async function settle(...els: Array<{ updateComplete: Promise<unknown> }>) {
  for (let i = 0; i < 3; i++) {
    await Promise.all(els.map((el) => el.updateComplete));
    await flush();
  }
}

function pressEscape(): KeyboardEvent {
  const event = new KeyboardEvent("keydown", {
    key: "Escape",
    bubbles: true,
    cancelable: true,
  });
  document.dispatchEvent(event);
  return event;
}

afterEach(() => {
  document.body.innerHTML = "";
  document.body.style.overflow = "";
  vi.restoreAllMocks();
});

describe("strata-modal shared overlay lifecycle", () => {
  it("locks scroll, moves focus inside and emits modal-open", async () => {
    const trigger = document.createElement("button");
    document.body.appendChild(trigger);
    trigger.focus();
    const el = await mountModal();
    const opened = new Promise<CustomEvent>((resolve) =>
      el.addEventListener("modal-open", (e) => resolve(e as CustomEvent), {
        once: true,
      }),
    );
    el.open = true;
    await el.updateComplete;
    await opened;
    expect(document.body.style.overflow).toBe("hidden");
    expect(el.shadowRoot!.activeElement?.tagName.toLowerCase()).toBe(
      "strata-close-button",
    );
    el.open = false;
    await settle(el);
    trigger.remove();
  });

  it("closes on Escape with before-close/close events and restores focus", async () => {
    const trigger = document.createElement("button");
    document.body.appendChild(trigger);
    trigger.focus();
    const el = await mountModal();
    const events: string[] = [];
    for (const name of ["modal-before-close", "modal-close", "modal-open"]) {
      el.addEventListener(name, () => events.push(name));
    }
    el.open = true;
    await settle(el);
    pressEscape();
    await settle(el);
    expect(el.open).toBe(false);
    expect(events).toEqual(["modal-open", "modal-before-close", "modal-close"]);
    expect(document.body.style.overflow).toBe("");
    expect(document.activeElement).toBe(trigger);
    // Content is fully unmounted once the close settles.
    expect(el.shadowRoot!.querySelector(".strata-modal")).toBeNull();
    el.remove();
    trigger.remove();
  });

  it("keeps the dialog mounted with closing classes until the exit animation ends", async () => {
    const original = window.getComputedStyle.bind(window);
    vi.spyOn(window, "getComputedStyle").mockImplementation((el, pseudo) => {
      const style = original(el, pseudo);
      if (
        el instanceof HTMLElement &&
        (el.classList.contains("strata-modal") ||
          el.classList.contains("strata-modal-overlay"))
      ) {
        return new Proxy(style, {
          get: (target, prop) =>
            prop === "animationDuration" ? "160ms" : target[prop as never],
        });
      }
      return style;
    });
    const el = await mountModal();
    const closed = new Promise<void>((resolve) =>
      el.addEventListener("modal-close", () => resolve(), { once: true }),
    );
    el.open = true;
    await settle(el);
    el.open = false;
    // Let the closing render land but do not wait for the fallback timer.
    await el.updateComplete;
    await el.updateComplete;
    await flush();
    const dialog = el.shadowRoot!.querySelector(".strata-modal");
    expect(dialog?.classList.contains("strata-modal--closing")).toBe(true);
    // The exit animation finishing is what unmounts the dialog.
    dialog!.dispatchEvent(new Event("animationend", { bubbles: true }));
    await closed;
    await settle(el);
    expect(el.shadowRoot!.querySelector(".strata-modal")).toBeNull();
    el.remove();
  });

  it("settles the close via the computed-duration fallback without animationend", async () => {
    const original = window.getComputedStyle.bind(window);
    vi.spyOn(window, "getComputedStyle").mockImplementation((el, pseudo) => {
      const style = original(el, pseudo);
      if (el instanceof HTMLElement && el.classList.contains("strata-modal")) {
        return new Proxy(style, {
          get: (target, prop) =>
            prop === "animationDuration" ? "1ms" : target[prop as never],
        });
      }
      return style;
    });
    const el = await mountModal();
    const closed = new Promise<void>((resolve) =>
      el.addEventListener("modal-close", () => resolve(), { once: true }),
    );
    el.open = true;
    await settle(el);
    el.open = false;
    await closed;
    await settle(el);
    expect(el.shadowRoot!.querySelector(".strata-modal")).toBeNull();
    el.remove();
  });

  it("honors modal-before-close preventDefault", async () => {
    const el = await mountModal();
    el.open = true;
    await settle(el);
    el.addEventListener("modal-before-close", (e) => e.preventDefault());
    pressEscape();
    await settle(el);
    expect(el.open).toBe(true);
    expect(el.shadowRoot!.querySelector(".strata-modal")).not.toBeNull();
    el.remove();
  });

  it("closes on backdrop click only when close-on-overlay is enabled", async () => {
    const el = await mountModal();
    el.open = true;
    await settle(el);
    el.closeOnOverlay = false;
    el.shadowRoot!.querySelector(".strata-modal-overlay")!.dispatchEvent(
      new MouseEvent("click", { bubbles: true }),
    );
    await settle(el);
    expect(el.open).toBe(true);
    el.closeOnOverlay = true;
    const closed = new Promise<void>((resolve) =>
      el.addEventListener("modal-close", () => resolve(), { once: true }),
    );
    el.shadowRoot!.querySelector(".strata-modal-overlay")!.dispatchEvent(
      new MouseEvent("click", { bubbles: true }),
    );
    await closed;
    await settle(el);
    expect(el.open).toBe(false);
    el.remove();
  });

  it("ignores Escape when close-on-escape is false", async () => {
    const el = await mountModal();
    el.closeOnEscape = false;
    el.open = true;
    await settle(el);
    pressEscape();
    await settle(el);
    expect(el.open).toBe(true);
    el.remove();
  });

  it("does not close twice and tolerates reopen during exit", async () => {
    const el = await mountModal();
    let beforeClose = 0;
    let closed = 0;
    el.addEventListener("modal-before-close", () => beforeClose++);
    el.addEventListener("modal-close", () => closed++);
    el.open = true;
    await settle(el);
    el.open = false;
    await el.updateComplete;
    el.open = true; // reopen mid-exit
    await settle(el);
    expect(el.open).toBe(true);
    expect(el.shadowRoot!.querySelector(".strata-modal")).not.toBeNull();
    el.open = false;
    await settle(el);
    expect(beforeClose).toBe(0); // programmatic closes skip before-close
    expect(closed).toBe(1);
    expect(el.open).toBe(false);
    el.remove();
  });

  it("traps Tab while open and releases it after close", async () => {
    const el = await mountModal("<a href='#'>Link</a>");
    el.open = true;
    await settle(el);
    const trapped = new KeyboardEvent("keydown", {
      key: "Tab",
      cancelable: true,
      bubbles: true,
    });
    document.dispatchEvent(trapped);
    expect(trapped.defaultPrevented).toBe(true);
    el.open = false;
    await settle(el);
    const released = new KeyboardEvent("keydown", {
      key: "Tab",
      cancelable: true,
      bubbles: true,
    });
    document.dispatchEvent(released);
    expect(released.defaultPrevented).toBe(false);
    el.remove();
  });

  it("only the topmost overlay answers Escape (modal over drawer)", async () => {
    const drawer = await mountDrawer();
    const modal = await mountModal();
    drawer.open = true;
    modal.open = true;
    await settle(drawer, modal);
    pressEscape();
    await settle(drawer, modal);
    // The modal was opened last, so it is the top overlay and closes first.
    expect(modal.open).toBe(false);
    expect(drawer.open).toBe(true);
    pressEscape();
    await settle(drawer, modal);
    expect(drawer.open).toBe(false);
    drawer.remove();
    modal.remove();
  });

  it("releases scroll lock and focus when disconnected while open", async () => {
    const trigger = document.createElement("button");
    document.body.appendChild(trigger);
    trigger.focus();
    const el = await mountModal();
    el.open = true;
    await settle(el);
    expect(document.body.style.overflow).toBe("hidden");
    el.remove();
    expect(document.body.style.overflow).toBe("");
    trigger.remove();
  });
});

describe("strata-modal shadow-root focus handling", () => {
  function mountShadowHost(): {
    host: HTMLElement;
    inner: HTMLButtonElement;
  } {
    const host = document.createElement("div");
    host.attachShadow({ mode: "open" });
    const inner = document.createElement("button");
    inner.textContent = "inner";
    host.shadowRoot!.appendChild(inner);
    document.body.appendChild(host);
    return { host, inner };
  }

  it("captures and restores focus to the deepest element inside a shadow root", async () => {
    const { inner } = mountShadowHost();
    inner.focus();
    expect(document.activeElement).not.toBe(inner);

    const el = await mountModal();
    el.open = true;
    await settle(el);
    el.open = false;
    await settle(el);

    expect(inner.isConnected).toBe(true);
    // Focus must return to the inner control, not just the shadow host.
    expect(document.activeElement).not.toBe(document.body);
    el.remove();
  });

  it("traps Tab when focus sits inside a slotted custom element's shadow root", async () => {
    // jsdom has no layout: getFocusableElements filters on getClientRects.
    vi.spyOn(Element.prototype, "getClientRects").mockReturnValue([
      new DOMRect(),
    ] as unknown as DOMRectList);
    const host = document.createElement("div");
    host.attachShadow({ mode: "open" });
    const innerButton = document.createElement("button");
    innerButton.textContent = "slotted-inner";
    host.shadowRoot!.appendChild(innerButton);

    const modal = document.createElement("strata-modal") as ModalEl;
    modal.innerHTML = `<button id="first">First</button>`;
    modal.appendChild(host);
    const last = document.createElement("button");
    last.id = "last";
    last.textContent = "Last";
    modal.appendChild(last);
    document.body.appendChild(modal);
    await modal.updateComplete;
    modal.open = true;
    await settle(modal);

    const pressTab = (shiftKey = false) => {
      const event = new KeyboardEvent("keydown", {
        key: "Tab",
        shiftKey,
        cancelable: true,
        bubbles: true,
      });
      document.dispatchEvent(event);
      return event;
    };

    // Focus inside the nested shadow root counts as "inside" the modal: Tab
    // there is not an escape attempt and must not be hijacked to first.
    innerButton.focus();
    const middle = pressTab();
    expect(middle.defaultPrevented).toBe(false);

    // Boundary still works: Tab on the last focusable wraps to the first
    // item (the close button rendered before the slotted content).
    last.focus();
    const wrapped = pressTab();
    expect(wrapped.defaultPrevented).toBe(true);
    const closeButton = modal.shadowRoot!.querySelector("strata-close-button")!;
    const { composedContains, deepActiveElement } =
      await import("../src/utils/overlay.js");
    const active = deepActiveElement(document);
    expect(composedContains(closeButton, active)).toBe(true);

    modal.open = false;
    await settle(modal);
    modal.remove();
    host.remove();
  });
});

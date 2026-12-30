import { describe, expect, it } from "vitest";
import "../src/elements/index.js";

const waitForUpdate = (element: Element) =>
  (element as unknown as { updateComplete: Promise<unknown> }).updateComplete;

function pressEscape() {
  document.dispatchEvent(
    new KeyboardEvent("keydown", {
      key: "Escape",
      bubbles: true,
      cancelable: true,
    }),
  );
}

async function settle(...els: Array<{ updateComplete: Promise<unknown> }>) {
  for (let i = 0; i < 3; i++) {
    await Promise.all(els.map((el) => el.updateComplete));
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
}

/**
 * Canonical `strata-`-prefixed events: every renamed event must fire under
 * both the new name and the deprecated legacy alias (exactly once each),
 * and cancelable events must honor preventDefault on either name.
 */
describe("strata- event prefix", () => {
  it("strata-tab-change and tab-change both fire once", async () => {
    const tabs = document.createElement("strata-tabs") as HTMLElement;
    document.body.appendChild(tabs);
    await waitForUpdate(tabs);
    for (const label of ["One", "Two"]) {
      const tab = document.createElement("strata-tab") as HTMLElement;
      tab.slot = "tabs";
      tab.textContent = label;
      tabs.appendChild(tab);
    }
    await waitForUpdate(tabs);
    await waitForUpdate(tabs);

    const seen: string[] = [];
    tabs.addEventListener("strata-tab-change", () => seen.push("new"));
    tabs.addEventListener("tab-change", () => seen.push("old"));

    const second = tabs.querySelectorAll("strata-tab")[1] as HTMLElement;
    second.click();
    await waitForUpdate(tabs);
    expect(seen).toEqual(["new", "old"]);
    tabs.remove();
  });

  it("strata-pagination-change and pagination-change both fire once", async () => {
    const el = document.createElement("strata-pagination") as HTMLElement & {
      page: number;
      pages: number;
    };
    el.page = 1;
    el.pages = 3;
    document.body.appendChild(el);
    await waitForUpdate(el);

    const seen: string[] = [];
    el.addEventListener("strata-pagination-change", () => seen.push("new"));
    el.addEventListener("pagination-change", () => seen.push("old"));

    const buttons = Array.from(
      el.shadowRoot?.querySelectorAll("button") ?? [],
    ) as HTMLButtonElement[];
    buttons.find((b) => b.textContent?.trim() === "2")?.click();
    await waitForUpdate(el);
    expect(seen).toEqual(["new", "old"]);
    el.remove();
  });

  it("strata-accordion-toggle and accordion-toggle both fire once", async () => {
    const acc = document.createElement("strata-accordion") as HTMLElement;
    document.body.appendChild(acc);
    await waitForUpdate(acc);
    const item = document.createElement("strata-accordion-item") as HTMLElement;
    item.textContent = "Section";
    acc.appendChild(item);
    await waitForUpdate(acc);
    await waitForUpdate(item);

    const seen: string[] = [];
    acc.addEventListener("strata-accordion-toggle", () => seen.push("new"));
    acc.addEventListener("accordion-toggle", () => seen.push("old"));

    const header = item.shadowRoot?.querySelector("button");
    (header as HTMLButtonElement | null)?.click();
    await waitForUpdate(acc);
    expect(seen).toEqual(["new", "old"]);
    acc.remove();
  });

  it("strata-remove and remove both fire once on badge", async () => {
    const badge = document.createElement("strata-badge") as HTMLElement & {
      removable: boolean;
    };
    badge.removable = true;
    badge.setAttribute("label", "Tag");
    document.body.appendChild(badge);
    await waitForUpdate(badge);

    const seen: string[] = [];
    badge.addEventListener("strata-remove", () => seen.push("new"));
    badge.addEventListener("remove", () => seen.push("old"));

    const btn = badge.shadowRoot?.querySelector("button");
    (btn as HTMLButtonElement | null)?.click();
    expect(seen).toEqual(["new", "old"]);
    badge.remove();
  });

  it("strata-message-bar-close and message-bar-close both fire once", async () => {
    const bar = document.createElement("strata-message-bar") as HTMLElement & {
      open: boolean;
    };
    document.body.appendChild(bar);
    await waitForUpdate(bar);
    bar.open = true;
    await waitForUpdate(bar);

    const seen: string[] = [];
    bar.addEventListener("strata-message-bar-close", () => seen.push("new"));
    bar.addEventListener("message-bar-close", () => seen.push("old"));

    bar.shadowRoot
      ?.querySelector("strata-close-button")
      ?.dispatchEvent(
        new CustomEvent("strata-close", { bubbles: true, composed: true }),
      );
    expect(seen).toEqual(["new", "old"]);
    bar.remove();
  });

  it("strata-modal-before-close fires alongside the legacy name and honors preventDefault on either", async () => {
    const el = document.createElement("strata-modal") as HTMLElement & {
      open: boolean;
    };
    document.body.appendChild(el);
    await waitForUpdate(el);
    el.open = true;
    await waitForUpdate(el);

    const events: string[] = [];
    el.addEventListener("strata-modal-before-close", () => events.push("new"));
    el.addEventListener("modal-before-close", (e) => {
      events.push("old");
      e.preventDefault();
    });
    pressEscape();
    await waitForUpdate(el);
    expect(events).toEqual(["new", "old"]);
    expect(el.open).toBe(true);
    el.remove();
  });

  it("strata-modal-open/close fire alongside the legacy names", async () => {
    const el = document.createElement("strata-modal") as HTMLElement & {
      open: boolean;
    };
    document.body.appendChild(el);
    await waitForUpdate(el);

    const events: string[] = [];
    for (const name of [
      "strata-modal-open",
      "modal-open",
      "strata-modal-close",
      "modal-close",
    ]) {
      el.addEventListener(name, () => events.push(name));
    }
    el.open = true;
    await settle(el);
    pressEscape();
    await settle(el);
    expect(events).toEqual([
      "strata-modal-open",
      "modal-open",
      "strata-modal-close",
      "modal-close",
    ]);
    el.remove();
  });
});

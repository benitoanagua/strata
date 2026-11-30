import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/index.ts";

async function mount() {
  const element = document.createElement("strata-message-bar");
  document.body.appendChild(element);
  await element.updateComplete;
  return element;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("strata-message-bar", () => {
  it("renders a non-modal status ribbon with message content", async () => {
    const bar = await mount();
    bar.open = true;
    bar.title = "Service notice";
    bar.message = "Maintenance starts at 22:00.";
    await bar.updateComplete;

    const region = bar.shadowRoot?.querySelector(".strata-message-bar");
    expect(region?.getAttribute("role")).toBe("status");
    expect(region?.getAttribute("aria-live")).toBe("polite");
    expect(region?.getAttribute("aria-modal")).toBeNull();
    expect(
      bar.shadowRoot?.querySelector(".strata-message-bar__title")?.textContent,
    ).toBe("Service notice");
    expect(
      bar.shadowRoot?.querySelector(".strata-message-bar__message")
        ?.textContent,
    ).toBe("Maintenance starts at 22:00.");
    bar.remove();
  });

  it("keeps closed content inert and hidden from assistive technology", async () => {
    const bar = await mount();
    const region = bar.shadowRoot?.querySelector(".strata-message-bar");
    expect(region?.getAttribute("aria-hidden")).toBe("true");
    expect(region?.hasAttribute("inert")).toBe(true);

    bar.open = true;
    await bar.updateComplete;
    expect(region?.getAttribute("aria-hidden")).toBe("false");
    expect(region?.hasAttribute("inert")).toBe(false);
    bar.remove();
  });

  it("uses assertive announcements for warning and error tones", async () => {
    const bar = await mount();
    bar.open = true;
    for (const tone of ["warning", "error"] as const) {
      bar.tone = tone;
      await bar.updateComplete;
      const region = bar.shadowRoot?.querySelector(".strata-message-bar");
      expect(region?.getAttribute("role")).toBe("alert");
      expect(region?.getAttribute("aria-live")).toBe("assertive");
    }
    bar.remove();
  });

  it("supports top/bottom positioning and optional action links", async () => {
    const bar = await mount();
    bar.open = true;
    bar.position = "bottom";
    bar.actionLabel = "Read details";
    bar.actionHref = "/details";
    await bar.updateComplete;
    expect(bar.getAttribute("position")).toBe("bottom");
    expect(
      bar.shadowRoot
        ?.querySelector<HTMLAnchorElement>(".strata-message-bar__action")
        ?.getAttribute("href"),
    ).toBe("/details");
    bar.remove();
  });

  it("closes through its accessible dismiss control and emits an event", async () => {
    const bar = await mount();
    bar.open = true;
    await bar.updateComplete;
    const closed = new Promise<void>((resolve) => {
      bar.addEventListener("message-bar-close", () => resolve(), {
        once: true,
      });
    });
    bar.shadowRoot
      ?.querySelector("strata-close-button")
      ?.dispatchEvent(
        new CustomEvent("strata-close", { bubbles: true, composed: true }),
      );
    expect(bar.open).toBe(false);
    await closed;
    bar.remove();
  });
});

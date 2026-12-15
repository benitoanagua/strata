import { afterEach, describe, expect, it, vi } from "vitest";
import "../src/elements/index.ts";
import { readFileSync } from "node:fs";
import { feedbackToneIcons } from "../src/utils/feedback-styles.js";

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

  it("reserves assertive announcements for errors", async () => {
    const bar = await mount();
    bar.open = true;
    const region = bar.shadowRoot?.querySelector(".strata-message-bar");

    for (const tone of ["neutral", "info", "success", "warning"] as const) {
      bar.tone = tone;
      await bar.updateComplete;
      expect(region?.getAttribute("role")).toBe("status");
      expect(region?.getAttribute("aria-live")).toBe("polite");
    }

    bar.tone = "error";
    await bar.updateComplete;
    expect(region?.getAttribute("role")).toBe("alert");
    expect(region?.getAttribute("aria-live")).toBe("assertive");
    bar.remove();
  });

  it("emits the close event only once when duplicate close events arrive", async () => {
    const bar = await mount();
    bar.open = true;
    await bar.updateComplete;
    const closed = vi.fn();
    bar.addEventListener("message-bar-close", closed);
    const closeButton = bar.shadowRoot?.querySelector("strata-close-button");
    closeButton?.dispatchEvent(
      new CustomEvent("strata-close", { bubbles: true, composed: true }),
    );
    closeButton?.dispatchEvent(
      new CustomEvent("strata-close", { bubbles: true, composed: true }),
    );
    expect(bar.open).toBe(false);
    expect(closed).toHaveBeenCalledTimes(1);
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

  it("pairs every tone with the shared feedback icon, like Alert", async () => {
    const bar = await mount();
    bar.open = true;
    const icon = bar.shadowRoot?.querySelector(".strata-message-bar__icon");
    for (const tone of [
      "neutral",
      "info",
      "success",
      "warning",
      "error",
    ] as const) {
      bar.tone = tone;
      await bar.updateComplete;
      expect(icon?.getAttribute("icon")).toBe(feedbackToneIcons[tone]);
    }
    bar.remove();
  });

  it("keeps its stylesheet free of local color palettes", () => {
    const barCSS = readFileSync(
      "src/elements/MessageBar/MessageBar.css",
      "utf8",
    );
    expect(barCSS).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(barCSS).not.toContain("--strata-color-status-");
    expect(barCSS).not.toContain("color-mix(");
    expect(barCSS).toContain("var(--strata-feedback-fg)");
    expect(barCSS).toContain("var(--strata-feedback-bg)");
    expect(barCSS).toContain("var(--strata-feedback-border)");
    expect(barCSS).toContain("var(--strata-feedback-accent)");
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

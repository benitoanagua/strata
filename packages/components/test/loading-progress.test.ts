import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/index.ts";

type ReactiveElement = HTMLElement & {
  updateComplete: Promise<unknown>;
  value?: number;
  label?: string;
  indeterminate?: boolean;
  width?: string;
  height?: string;
  variant?: "rectangular" | "text" | "circle";
  lines?: number;
  size?: "small" | "medium" | "large";
  decorative?: boolean;
};

async function mount(tag: string): Promise<ReactiveElement> {
  const element = document.createElement(tag) as ReactiveElement;
  document.body.appendChild(element);
  await element.updateComplete;
  return element;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("loading indicators", () => {
  it("exposes the spinner as a politely announced status", async () => {
    const spinner = await mount("strata-spinner");
    const status = spinner.shadowRoot?.querySelector(".strata-spinner");
    expect(status?.getAttribute("role")).toBe("status");
    expect(status?.getAttribute("aria-label")).toBeTruthy();
  });

  it("supports compact and large spinner sizes without changing its announcement contract", async () => {
    const spinner = await mount("strata-spinner");
    spinner.size = "small";
    await spinner.updateComplete;
    expect(spinner.getAttribute("size")).toBe("small");
    expect(spinner.shadowRoot?.querySelector('[role="status"]')).toBeTruthy();

    spinner.size = "large";
    spinner.decorative = true;
    await spinner.updateComplete;
    expect(spinner.getAttribute("size")).toBe("large");
    expect(spinner.shadowRoot?.querySelector('[role="status"]')).toBeNull();
    expect(
      spinner.shadowRoot?.querySelector('[aria-hidden="true"]'),
    ).toBeTruthy();
  });

  it("uses one status announcement for a multi-line skeleton", async () => {
    const skeleton = await mount("strata-skeleton");
    skeleton.lines = 3;
    await skeleton.updateComplete;

    expect(
      skeleton.shadowRoot?.querySelectorAll('[role="status"]'),
    ).toHaveLength(1);
    expect(skeleton.shadowRoot?.querySelectorAll(".skeleton")).toHaveLength(3);
    expect(
      Array.from(
        skeleton.shadowRoot?.querySelectorAll(".skeleton") ?? [],
      ).every((line) => line.getAttribute("aria-hidden") === "true"),
    ).toBe(true);
  });

  it("gives a default circle skeleton a bounded square size", async () => {
    const skeleton = await mount("strata-skeleton");
    skeleton.variant = "circle";
    await skeleton.updateComplete;

    const circle = skeleton.shadowRoot?.querySelector<HTMLElement>(".skeleton");
    // Sizes are applied as CSS custom properties (CSP-safe, no styleMap).
    expect(circle?.style.getPropertyValue("--sk-w")).toBe("40px");
    expect(circle?.style.getPropertyValue("--sk-h")).toBe("40px");
  });

  it("clamps finite progress values to the accessible and visual range", async () => {
    const progress = await mount("strata-progress");
    const bar = progress.shadowRoot?.querySelector<HTMLElement>(
      ".strata-progress__bar",
    );
    const region = progress.shadowRoot?.querySelector(
      ".strata-progress__track",
    );

    progress.value = -20;
    await progress.updateComplete;
    expect(region?.getAttribute("aria-valuenow")).toBe("0");
    expect(bar?.style.width).toBe("0%");

    progress.value = 140;
    await progress.updateComplete;
    expect(region?.getAttribute("aria-valuenow")).toBe("100");
    expect(bar?.style.width).toBe("100%");
  });

  it("normalizes non-finite progress values instead of exposing NaN", async () => {
    const progress = await mount("strata-progress");
    progress.value = Number.NaN;
    await progress.updateComplete;

    const region = progress.shadowRoot?.querySelector(
      ".strata-progress__track",
    );
    const bar = progress.shadowRoot?.querySelector<HTMLElement>(
      ".strata-progress__bar",
    );
    expect(region?.getAttribute("aria-valuenow")).toBe("0");
    expect(bar?.style.width).toBe("0%");
  });

  it("omits aria-valuenow for indeterminate progress", async () => {
    const progress = await mount("strata-progress");
    progress.indeterminate = true;
    await progress.updateComplete;

    const region = progress.shadowRoot?.querySelector(
      ".strata-progress__track",
    );
    const bar = progress.shadowRoot?.querySelector(".strata-progress__bar");
    expect(region?.hasAttribute("aria-valuenow")).toBe(false);
    expect(bar?.classList.contains("strata-progress__bar--indeterminate")).toBe(
      true,
    );
  });
});

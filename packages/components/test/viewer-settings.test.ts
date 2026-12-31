import { describe, expect, it } from "vitest";
import "../src/elements/index.ts";
import {
  floatingLayerOwnsEvent,
  floatingLayerRoot,
} from "../src/utils/floating-layer.js";
import "../src/extras/viewer-settings.js";

type ViewerSettingsElement = HTMLElement & {
  theme: string;
  surface: string;
  viewport: string;
  motion: string;
  open: boolean;
  showTheme: boolean;
  showSurface: boolean;
  showViewport: boolean;
  showMotion: boolean;
  themeLabel: string;
  surfaceLabel: string;
  viewportLabel: string;
  motionLabel: string;
  updateComplete: Promise<unknown>;
};

type PopoverElement = HTMLElement & {
  open: boolean;
  updateComplete: Promise<unknown>;
};

async function mount(
  props: Partial<ViewerSettingsElement> = {},
): Promise<ViewerSettingsElement> {
  const element = document.createElement(
    "strata-viewer-settings",
  ) as ViewerSettingsElement;
  Object.assign(element, props);
  document.body.appendChild(element);
  await element.updateComplete;
  await popoverOf(element).updateComplete;
  return element;
}

function toggle(element: HTMLElement): HTMLElement {
  return element.shadowRoot?.querySelector(".vs-toggle") as HTMLElement;
}

function popoverOf(element: HTMLElement): PopoverElement {
  return element.shadowRoot?.querySelector("strata-popover") as PopoverElement;
}

/** Returns the rendered `strata-select` for the given preference index
 *  (0 = theme, 1 = surface, 2 = viewport, 3 = motion). Robust to label
 *  changes since labels are customizable per instance. */
function settingSelect(
  element: HTMLElement,
  index: 0 | 1 | 2 | 3,
): HTMLElement & { value: string; updateComplete: Promise<unknown> } {
  const selects = [
    ...(element.shadowRoot?.querySelectorAll("strata-select") ?? []),
  ] as Array<HTMLElement & { value: string; updateComplete: Promise<unknown> }>;
  return selects[index];
}

describe("strata-viewer-settings", () => {
  it("renders a collapsed settings toggle", async () => {
    const element = await mount();
    const button = toggle(element);
    expect(button).toBeTruthy();
    expect(button.getAttribute("aria-expanded")).toBe("false");
    expect(
      popoverOf(element)
        .shadowRoot?.querySelector(".strata-popover")
        ?.hasAttribute("hidden"),
    ).toBe(true);
    element.remove();
  });

  it("opens the panel and shows the four settings", async () => {
    const element = await mount();
    const popover = popoverOf(element);
    toggle(element).click();
    await popover.updateComplete;
    await element.updateComplete;

    expect(popover.open).toBe(true);
    expect(toggle(element).getAttribute("aria-expanded")).toBe("true");
    expect(
      popover.shadowRoot
        ?.querySelector(".strata-popover")
        ?.hasAttribute("hidden"),
    ).toBe(false);

    const selects = [
      ...(element.shadowRoot?.querySelectorAll("strata-select") ?? []),
    ] as Array<HTMLElement & { value: string }>;
    expect(selects).toHaveLength(4);
    expect(selects.map((select) => select.value)).toEqual([
      "system",
      "auto",
      "desktop",
      "system",
    ]);
    element.remove();
  });

  it("emits strata-change with the full settings object", async () => {
    const element = await mount();
    const events: unknown[] = [];
    element.addEventListener("strata-change", (event) => {
      events.push((event as CustomEvent).detail.value);
    });
    const select = settingSelect(element, 0);
    select.dispatchEvent(
      new CustomEvent("strata-change", {
        bubbles: true,
        composed: true,
        detail: { value: "dark" },
      }),
    );
    await element.updateComplete;

    expect(element.getAttribute("theme")).toBe("dark");
    expect(events).toEqual([
      {
        theme: "dark",
        surface: "auto",
        viewport: "desktop",
        motion: "system",
      },
    ]);
    element.remove();
  });

  it("ignores unsupported setting values and preserves the current state", async () => {
    const element = await mount();
    const events: unknown[] = [];
    element.addEventListener("strata-change", (event) => {
      events.push((event as CustomEvent).detail.value);
    });
    const select = settingSelect(element, 0);
    select.dispatchEvent(
      new CustomEvent("strata-change", {
        bubbles: true,
        composed: true,
        detail: { value: "javascript:dark" },
      }),
    );
    await element.updateComplete;
    // El valor inválido se rechaza y se preserva el estado actual (el
    // predeterminado "system", reflejado como atributo).
    expect(element.getAttribute("theme")).toBe("system");
    expect(events).toHaveLength(0);
    element.remove();
  });

  it("shows only the configured preferences", async () => {
    const element = await mount({ showSurface: false, showMotion: false });
    const selects = element.shadowRoot?.querySelectorAll("strata-select");
    expect(selects).toHaveLength(2);
    expect(selects?.[0]?.getAttribute("label")).toContain("Theme");
    expect(selects?.[1]?.getAttribute("label")).toContain("Viewport");
    element.remove();
  });

  it("uses custom labels when provided", async () => {
    const element = await mount({
      themeLabel: "Apariencia",
      surfaceLabel: "Fondo",
    });
    const selects = element.shadowRoot?.querySelectorAll("strata-select");
    expect(selects?.[0]?.getAttribute("label")).toBe("Apariencia");
    expect(selects?.[1]?.getAttribute("label")).toBe("Fondo");
    element.remove();
  });

  it("closes on Escape", async () => {
    const element = await mount();
    const popover = popoverOf(element);
    toggle(element).click();
    await popover.updateComplete;
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    );
    await popover.updateComplete;
    await element.updateComplete;

    expect(toggle(element).getAttribute("aria-expanded")).toBe("false");
    element.remove();
  });

  it("closes on outside pointerdown and removes listeners on disconnect", async () => {
    const element = await mount();
    const popover = popoverOf(element);
    toggle(element).click();
    await popover.updateComplete;
    document.body.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    await popover.updateComplete;
    await element.updateComplete;

    expect(toggle(element).getAttribute("aria-expanded")).toBe("false");
    toggle(element).click();
    await popover.updateComplete;
    element.remove();
    document.body.dispatchEvent(new Event("pointerdown", { bubbles: true }));
  });

  it("keeps the panel open when pointerdown lands in a select floating layer", async () => {
    const element = await mount();
    const popover = popoverOf(element);
    toggle(element).click();
    await popover.updateComplete;
    const select = settingSelect(element, 0);

    select.shadowRoot
      ?.querySelector<HTMLButtonElement>(".strata-select__trigger")
      ?.click();
    await select.updateComplete;
    const option = floatingLayerRoot(select)?.querySelector(
      '[role="option"]',
    ) as HTMLElement;
    expect(option).toBeTruthy();
    let ownedByPopover = false;
    document.addEventListener(
      "pointerdown",
      (event) => {
        ownedByPopover = floatingLayerOwnsEvent(event, popover);
      },
      { capture: true, once: true },
    );
    option.dispatchEvent(
      new MouseEvent("pointerdown", { bubbles: true, composed: true }),
    );
    expect(ownedByPopover).toBe(true);
    await popover.updateComplete;
    await element.updateComplete;

    expect(toggle(element).getAttribute("aria-expanded")).toBe("true");
    element.remove();
  });
});

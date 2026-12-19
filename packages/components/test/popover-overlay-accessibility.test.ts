import { afterEach, describe, expect, it } from "vitest";
import { focusRingStyles } from "../src/utils/interaction-styles.js";
import { StrataPopover } from "../src/elements/Popover/Popover.js";

afterEach(() => {
  document.body.innerHTML = "";
});

describe("Popover overlay accessibility", () => {
  it("uses the shared focus-ring primitive for its trigger", () => {
    expect(StrataPopover.styles).toContain(focusRingStyles);
  });

  it("closes on Escape and restores focus to its trigger", async () => {
    const popover = document.createElement("strata-popover") as StrataPopover;
    document.body.append(popover);
    await popover.updateComplete;
    const trigger = popover.shadowRoot!.querySelector<HTMLButtonElement>(
      ".strata-popover__trigger",
    )!;
    trigger.focus();
    popover.open = true;
    await popover.updateComplete;

    trigger.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        composed: true,
      }),
    );
    await popover.updateComplete;

    expect(popover.open).toBe(false);
    expect(document.activeElement).toBe(popover);
    expect(popover.shadowRoot!.activeElement).toBe(trigger);
  });
});

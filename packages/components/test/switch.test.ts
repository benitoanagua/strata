import { describe, it, expect, afterEach } from "vitest";
import "../src/elements/index.ts";

async function mount<T extends HTMLElement>(
  tag: string,
  attrs: Record<string, string> = {},
): Promise<T> {
  const el = document.createElement(tag) as T;
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  document.body.appendChild(el);
  await (el as unknown as { updateComplete: Promise<unknown> }).updateComplete;
  return el;
}

type SwitchEl = HTMLElement & {
  checked: boolean;
  disabled: boolean;
  required: boolean;
  updateComplete: Promise<unknown>;
};

const button = (el: SwitchEl) =>
  el.shadowRoot!.querySelector<HTMLButtonElement>(".strata-switch__track")!;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("strata-switch", () => {
  it("renders a conventional pill track with a circular thumb", async () => {
    const el = await mount<SwitchEl>("strata-switch", { label: "Alerts" });
    const track = button(el);
    expect(track.classList.contains("strata-switch__track")).toBe(true);
    expect(track.querySelector(".strata-switch__thumb")).toBeTruthy();
    expect(track.getAttribute("role")).toBe("switch");
    expect(track.getAttribute("aria-checked")).toBe("false");
    el.remove();
  });

  it("shows the label visibly and keeps it stable across state changes", async () => {
    const el = await mount<SwitchEl>("strata-switch", {
      label: "Enable alerts",
    });
    const label = el.shadowRoot!.querySelector(".strata-switch__label")!;
    expect(label.textContent).toContain("Enable alerts");
    button(el).click();
    await el.updateComplete;
    expect(el.checked).toBe(true);
    expect(
      el.shadowRoot!.querySelector(".strata-switch__label")!.textContent,
    ).toContain("Enable alerts");
    el.remove();
  });

  it("toggles with click and synchronizes aria-checked", async () => {
    const el = await mount<SwitchEl>("strata-switch");
    const track = button(el);
    track.click();
    await el.updateComplete;
    expect(el.checked).toBe(true);
    expect(track.getAttribute("aria-checked")).toBe("true");
    track.click();
    await el.updateComplete;
    expect(el.checked).toBe(false);
    expect(track.getAttribute("aria-checked")).toBe("false");
    el.remove();
  });

  it("is a native button: focusable and keyboard-activatable by the platform", async () => {
    const el = await mount<SwitchEl>("strata-switch");
    const track = button(el);
    // A real <button> gives Space/Enter activation for free; jsdom does not
    // implement that default action, so assert the semantics that provide it.
    expect(track.tagName).toBe("BUTTON");
    expect(track.type).toBe("button");
    expect(track.disabled).toBe(false);
    track.focus();
    // Focus inside a shadow root retargets to the host on document.
    expect(el.shadowRoot!.activeElement).toBe(track);
    el.remove();
  });

  it("does not toggle while disabled, in either state", async () => {
    const off = await mount<SwitchEl>("strata-switch", { disabled: "" });
    button(off).click();
    await off.updateComplete;
    expect(off.checked).toBe(false);
    off.remove();

    const on = await mount<SwitchEl>("strata-switch", {
      checked: "",
      disabled: "",
    });
    button(on).click();
    await on.updateComplete;
    expect(on.checked).toBe(true);
    on.remove();
  });

  it("reflects required without implying checked", async () => {
    const el = await mount<SwitchEl>("strata-switch", { required: "" });
    expect(el.required).toBe(true);
    expect(el.checked).toBe(false);
    expect(button(el).hasAttribute("required")).toBe(false);
    el.remove();
  });
});

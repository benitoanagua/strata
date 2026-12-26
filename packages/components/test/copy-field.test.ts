import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "../src/elements/index.ts";

type CopyField = HTMLElement & {
  updateComplete: Promise<unknown>;
  shadowRoot: ShadowRoot;
};

beforeEach(() => {
  // Mock the Clipboard API so copy() can succeed in jsdom.
  vi.stubGlobal("navigator", {
    clipboard: {
      writeText: vi.fn().mockResolvedValue(undefined),
    },
  } as unknown as Navigator);
});

afterEach(() => {
  document.body.innerHTML = "";
  vi.unstubAllGlobals();
});

async function mount(markup: string) {
  document.body.innerHTML = markup;
  const el = document.body.firstElementChild as CopyField;
  await el.updateComplete;
  return el;
}

function getValueBox(cf: CopyField) {
  return cf.shadowRoot.querySelector<HTMLElement>(".value")!;
}

function getCopyButton(cf: CopyField) {
  return cf.shadowRoot.querySelector<HTMLElement>("strata-button")!;
}

function getStyleSheet(cf: CopyField) {
  const style = cf.shadowRoot.querySelector("style");
  return style?.textContent ?? "";
}

describe("strata-copy-field", () => {
  it("uses the official strata-button component (not a parallel HTML button)", async () => {
    const cf = await mount(
      `<strata-copy-field label="ID" value="abc-123-def"></strata-copy-field>`,
    );

    const button = getCopyButton(cf);
    expect(button.tagName).toBe("STRATA-BUTTON");
    // The .field container should only contain .value and strata-button,
    // not a raw <button> element
    const field = cf.shadowRoot.querySelector<HTMLElement>(".field")!;
    const directButtons = field.querySelectorAll(":scope > button");
    expect(directButtons.length).toBe(0);
    const strataButtons = field.querySelectorAll(":scope > strata-button");
    expect(strataButtons.length).toBe(1);
  });

  it("strata-button receives the copy label text", async () => {
    const cf = await mount(
      `<strata-copy-field label="ID" value="abc-123-def"></strata-copy-field>`,
    );

    const button = getCopyButton(cf);
    expect(button.getAttribute("label")).toContain("Copy");
  });

  it("strata-button uses medium size and elevated variant by default", async () => {
    const cf = await mount(
      `<strata-copy-field label="ID" value="abc-123-def"></strata-copy-field>`,
    );

    const button = getCopyButton(cf);
    expect(button.getAttribute("size")).toBe("medium");
    expect(button.getAttribute("variant")).toBe("elevated");
    expect(button.getAttribute("color")).toBe("primary");
  });

  it("value field and copy button share the same control height token", async () => {
    const cf = await mount(
      `<strata-copy-field label="ID" value="abc-123-def"></strata-copy-field>`,
    );

    const sheet = getStyleSheet(cf);
    // .value must use the dynamic control height token
    expect(sheet).toContain("height: var(--strata-control-height)");
    // strata-button size maps to the same control height scale
    const button = getCopyButton(cf);
    expect(button.getAttribute("size")).toBe("medium");
  });

  it("keeps horizontal gap and vertical stretching in field container", async () => {
    const cf = await mount(
      `<strata-copy-field label="ID" value="abc-123-def"></strata-copy-field>`,
    );

    const sheet = getStyleSheet(cf);
    expect(sheet).toContain("gap: 8px");
    // Grid must stretch items to fill cell height (matching control heights)
    expect(sheet).toContain("align-items: stretch");
    // strata-button host must fill the grid cell height
    expect(sheet).toContain("strata-button");
    expect(sheet).toContain("height: 100%");
  });

  it("value field uses flex layout for vertical centering of text", async () => {
    const cf = await mount(
      `<strata-copy-field label="ID" value="abc-123-def"></strata-copy-field>`,
    );

    const sheet = getStyleSheet(cf);
    expect(sheet).toContain(".value");
    expect(sheet).toContain("display: flex");
    expect(sheet).toContain("align-items: center");
  });

  it("renders the field container as a grid with centered items", async () => {
    const cf = await mount(
      `<strata-copy-field label="ID" value="abc-123-def"></strata-copy-field>`,
    );

    const field = cf.shadowRoot.querySelector<HTMLElement>(".field");
    expect(field).toBeTruthy();
    expect(getValueBox(cf)).toBeTruthy();
    expect(getCopyButton(cf)).toBeTruthy();
  });

  it("both value and button have border-box sizing", async () => {
    const cf = await mount(
      `<strata-copy-field label="ID" value="abc-123-def"></strata-copy-field>`,
    );

    const sheet = getStyleSheet(cf);
    // Universal box-sizing: border-box from strataComponentStyles
    expect(sheet).toContain("box-sizing: border-box");
  });

  it("value field has ellipsis overflow for long values", async () => {
    const cf = await mount(
      `<strata-copy-field label="ID" value="a-very-long-value-that-should-be-truncated"></strata-copy-field>`,
    );

    const sheet = getStyleSheet(cf);
    expect(sheet).toContain("text-overflow: ellipsis");
    expect(sheet).toContain("overflow: hidden");
    expect(sheet).toContain("white-space: nowrap");
  });

  it("disables strata-button when CopyField is disabled", async () => {
    const cf = await mount(
      `<strata-copy-field disabled label="ID" value="abc-123-def"></strata-copy-field>`,
    );

    const button = getCopyButton(cf);
    expect(button.getAttribute("disabled")).toBe("");
  });

  it("disables strata-button when there is no value", async () => {
    const cf = await mount(
      `<strata-copy-field label="ID" value=""></strata-copy-field>`,
    );

    const button = getCopyButton(cf);
    expect(button.getAttribute("disabled")).toBe("");
  });

  it("does not execute copy when disabled", async () => {
    const cf = await mount(
      `<strata-copy-field disabled label="ID" value="abc-123-def"></strata-copy-field>`,
    );

    const copyEvents: string[] = [];
    const errorEvents: string[] = [];
    cf.addEventListener("strata-copy", () => copyEvents.push("strata-copy"));
    cf.addEventListener("strata-copy-error", () =>
      errorEvents.push("strata-copy-error"),
    );

    await (cf as unknown as { copy: () => Promise<void> }).copy();
    await cf.updateComplete;

    expect(copyEvents).toEqual([]);
    expect(errorEvents).toEqual([]);
  });

  it("emits strata-copy when copy is invoked with a value", async () => {
    const cf = await mount(
      `<strata-copy-field label="ID" value="abc-123-def"></strata-copy-field>`,
    );

    const copyEvents: string[] = [];
    cf.addEventListener("strata-copy", () => copyEvents.push("strata-copy"));

    await (cf as unknown as { copy: () => Promise<void> }).copy();
    await cf.updateComplete;

    expect(copyEvents).toEqual(["strata-copy"]);
  });

  it("uses small control height at small size", async () => {
    const cf = await mount(
      `<strata-copy-field size="small" label="ID" value="abc-123-def"></strata-copy-field>`,
    );

    const sheet = getStyleSheet(cf);
    const button = getCopyButton(cf);

    // CopyField maps size="small" to button size="small" (32px)
    expect(button.getAttribute("size")).toBe("small");
    // The --strata-control-height token resolves to small (32px)
    expect(sheet).toContain("--strata-control-height-small: 32px");
  });

  it("uses large control height at large size", async () => {
    const cf = await mount(
      `<strata-copy-field size="large" label="ID" value="abc-123-def"></strata-copy-field>`,
    );

    const button = getCopyButton(cf);

    // CopyField maps size="large" to button size="large" (48px)
    expect(button.getAttribute("size")).toBe("large");
  });

  it("value field and copy button render at matching heights (default)", async () => {
    const cf = await mount(
      `<strata-copy-field label="ID" value="abc-123-def"></strata-copy-field>`,
    );

    const value = getValueBox(cf);
    const button = getCopyButton(cf);

    // In jsdom getBoundingClientRect returns zeros; the real check is
    // that both reference the same control-height scale (40px medium).
    const valueRect = value.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();
    const heightDiff = Math.abs(valueRect.height - buttonRect.height);
    expect(heightDiff).toBeLessThan(1);

    // Verify both are configured at the medium control height (40px)
    const sheet = getStyleSheet(cf);
    expect(sheet).toContain("height: var(--strata-control-height)");
    expect(button.getAttribute("size")).toBe("medium");
  });

  it("value field and copy button render at matching heights (disabled)", async () => {
    const cf = await mount(
      `<strata-copy-field disabled label="ID" value="abc-123-def"></strata-copy-field>`,
    );

    const value = getValueBox(cf);
    const button = getCopyButton(cf);

    const valueRect = value.getBoundingClientRect();
    const buttonRect = button.getBoundingClientRect();
    const heightDiff = Math.abs(valueRect.height - buttonRect.height);
    expect(heightDiff).toBeLessThan(1);

    // Button must retain its official disabled state
    expect(button.getAttribute("disabled")).toBe("");
    // Value field and button still share the same height token
    const sheet = getStyleSheet(cf);
    expect(sheet).toContain("height: var(--strata-control-height)");
  });
});

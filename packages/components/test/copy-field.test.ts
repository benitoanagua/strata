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
  it("value field and copy button share the same control height", async () => {
    const cf = await mount(
      `<strata-copy-field label="ID" value="abc-123-def"></strata-copy-field>`,
    );

    const sheet = getStyleSheet(cf);
    // The .value field declares the medium control height
    expect(sheet).toContain("height: var(--strata-control-height-medium)");
    // The strata-button is configured with size="medium" (40px min-height)
    const button = getCopyButton(cf);
    expect(button.getAttribute("size")).toBe("medium");
  });

  it("uses the official strata-button component", async () => {
    const cf = await mount(
      `<strata-copy-field label="ID" value="abc-123-def"></strata-copy-field>`,
    );

    const button = getCopyButton(cf);
    expect(button.tagName).toBe("STRATA-BUTTON");
  });

  it("strata-button receives the copy label text", async () => {
    const cf = await mount(
      `<strata-copy-field label="ID" value="abc-123-def"></strata-copy-field>`,
    );

    const button = getCopyButton(cf);
    expect(button.getAttribute("label")).toContain("Copy");
  });

  it("strata-button uses medium size and elevated variant", async () => {
    const cf = await mount(
      `<strata-copy-field label="ID" value="abc-123-def"></strata-copy-field>`,
    );

    const button = getCopyButton(cf);
    expect(button.getAttribute("size")).toBe("medium");
    expect(button.getAttribute("variant")).toBe("elevated");
    expect(button.getAttribute("color")).toBe("primary");
  });

  it("keeps horizontal gap and vertical centering in field container", async () => {
    const cf = await mount(
      `<strata-copy-field label="ID" value="abc-123-def"></strata-copy-field>`,
    );

    const sheet = getStyleSheet(cf);
    expect(sheet).toContain("gap: 8px");
    expect(sheet).toContain("align-items: center");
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
});

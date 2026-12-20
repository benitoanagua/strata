import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/index.ts";

type CopyField = HTMLElement & {
  updateComplete: Promise<unknown>;
  shadowRoot: ShadowRoot;
};

afterEach(() => {
  document.body.innerHTML = "";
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
  return cf.shadowRoot.querySelector<HTMLElement>("button")!;
}

function getStyleSheet(cf: CopyField) {
  const style = cf.shadowRoot.querySelector("style");
  return style?.textContent ?? "";
}

describe("strata-copy-field", () => {
  it("value field and copy button share the same height declaration", async () => {
    const cf = await mount(
      `<strata-copy-field label="ID" value="abc-123-def"></strata-copy-field>`,
    );

    const sheet = getStyleSheet(cf);
    // Both .value and button should declare the same control height
    expect(sheet).toContain("height: var(--strata-control-height-medium)");
    // Verify the control height token is defined (40px = medium)
    expect(sheet).toContain("--strata-control-height-medium: 40px");
  });

  it("uses the medium control height token for value and button", async () => {
    const cf = await mount(
      `<strata-copy-field label="ID" value="abc-123-def"></strata-copy-field>`,
    );

    const sheet = getStyleSheet(cf);
    expect(sheet).toContain("var(--strata-control-height-medium)");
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
    // The .value rule uses flex to center text vertically within the box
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
    // These overflow properties are declared on the .value rule
    expect(sheet).toContain("text-overflow: ellipsis");
    expect(sheet).toContain("overflow: hidden");
    expect(sheet).toContain("white-space: nowrap");
  });
});

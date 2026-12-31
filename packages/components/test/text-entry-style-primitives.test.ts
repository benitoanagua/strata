import { describe, expect, it } from "vitest";
import { strataTextEntryStyles } from "../src/utils/formAssociated.js";
import { StrataTextField } from "../src/elements/TextField/TextField.js";
import { StrataTextarea } from "../src/elements/Textarea/Textarea.js";

describe("shared text-entry surface styles", () => {
  it("is composed by single-line and multiline text controls", () => {
    expect(StrataTextField.styles).toContain(strataTextEntryStyles);
    expect(StrataTextarea.styles).toContain(strataTextEntryStyles);
  });

  it("keeps single-line sizing and multiline resize behavior component-owned", () => {
    expect(StrataTextField.styles[2].cssText).toContain(
      "min-height: var(--strata-control-height-medium)",
    );
    expect(StrataTextarea.styles[2].cssText).toContain("resize: vertical");
    expect(StrataTextarea.styles[2].cssText).toContain(
      'textarea[data-resize="none"]',
    );
  });
});

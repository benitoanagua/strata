import { describe, expect, it } from "vitest";
import { strataComponentStyles } from "../src/elements/StrataBase.js";
import { StrataCheckbox } from "../src/elements/Checkbox/Checkbox.js";
import { StrataRadio } from "../src/elements/Radio/Radio.js";
import {
  strataChoiceControlStyles,
  strataFieldErrorStyles,
  strataFieldLayoutStyles,
} from "../src/utils/formAssociated.js";

describe("shared form style primitives", () => {
  it("composes field layout and validation styles into the base stylesheet", () => {
    expect(strataComponentStyles.cssText).toContain(
      strataFieldLayoutStyles.cssText,
    );
    expect(strataComponentStyles.cssText).toContain(
      strataFieldErrorStyles.cssText,
    );
    expect(strataComponentStyles.cssText).toContain(".strata-field-wrapper");
    expect(strataComponentStyles.cssText).toContain(
      ".strata-field[data-invalid",
    );
  });

  it("uses the same choice-control primitive for checkbox and radio", () => {
    expect(StrataCheckbox.styles).toContain(strataChoiceControlStyles);
    expect(StrataRadio.styles).toContain(strataChoiceControlStyles);
  });

  it("keeps choice-control styles separate from control behavior", () => {
    expect(strataChoiceControlStyles.cssText).toContain("input:focus-visible");
    expect(strataChoiceControlStyles.cssText).toContain("input:disabled");
    expect(strataChoiceControlStyles.cssText).not.toContain("strata-change");
  });
});

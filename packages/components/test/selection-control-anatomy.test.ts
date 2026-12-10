import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { strataChoiceControlStyles } from "../src/utils/formAssociated.js";
import { StrataCheckbox } from "../src/elements/Checkbox/Checkbox.js";
import { StrataRadio } from "../src/elements/Radio/Radio.js";
import { StrataRadioGroup } from "../src/elements/RadioGroup/RadioGroup.js";
import { StrataSwitch } from "../src/elements/Switch/Switch.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../src/elements");
const read = (relativePath: string) =>
  fs.readFileSync(path.join(root, relativePath), "utf8");

describe("selection-control anatomy boundaries", () => {
  it("shares the choice-control primitive between Checkbox and Radio", () => {
    expect(StrataCheckbox.styles).toContain(strataChoiceControlStyles);
    expect(StrataRadio.styles).toContain(strataChoiceControlStyles);
  });

  it("keeps RadioGroup as a fieldset-based coordinator, not a duplicate radio", () => {
    const source = read("RadioGroup/RadioGroup.ts");
    expect(source).toContain("<fieldset");
    expect(source).toContain("<legend>");
    expect(source).toContain("childRadios()");
    expect(source).toContain("syncChildrenToValue()");
    expect(source).not.toContain("strataChoiceControlStyles");
  });

  it("preserves Switch's switch role and button-owned interaction", () => {
    const source = read("Switch/Switch.ts");
    expect(source).toContain('role="switch"');
    expect(source).toContain('aria-checked=${this.checked}');
    expect(source).toContain("@click=${this.toggle}");
    expect(StrataSwitch.styles[1].cssText).toContain("button:focus-visible");
  });

  it("keeps ThemeToggle's global theme action separate from form selection", () => {
    const source = read("ThemeToggle/ThemeToggle.ts");
    const styles = read("ThemeToggle/ThemeToggle.css");
    expect(source).toContain("setStrataTheme(theme)");
    expect(source).toContain('aria-pressed="${this.currentTheme === "dark"}"');
    expect(source).not.toContain("StrataFormController");
    expect(styles).toContain(".strata-theme-toggle:focus-visible");
  });
});

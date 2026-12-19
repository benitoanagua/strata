import { describe, expect, it } from "vitest";
import { StrataNavItem } from "../src/elements/NavItem/NavItem.js";
import { StrataMenuItem } from "../src/elements/MenuItem/MenuItem.js";
import { strataComponentStyles } from "../src/elements/StrataBase.js";
import { navigationItemStyles } from "../src/utils/interaction-styles.js";

describe("shared navigation item styles", () => {
  it("is composed by navigation and menu item components", () => {
    expect(StrataNavItem.styles).toContain(navigationItemStyles);
    expect(StrataMenuItem.styles).toContain(navigationItemStyles);
  });

  it("centralizes focus, hover, selected and disabled presentation", () => {
    expect(navigationItemStyles.cssText).toContain(":focus-visible");
    expect(navigationItemStyles.cssText).toContain(":hover");
    expect(navigationItemStyles.cssText).toContain(":host([selected])");
    expect(navigationItemStyles.cssText).toContain("[aria-disabled");
  });

  it("keeps component-specific surface and layout out of StrataBase", () => {
    expect(strataComponentStyles.cssText).not.toContain(".strata-menu {");
    expect(strataComponentStyles.cssText).not.toContain(".strata-menu button");
    expect(strataComponentStyles.cssText).not.toContain(".strata-nav {");
  });

  it("retains distinct navigation and menu item variants", () => {
    expect(
      StrataNavItem.styles.map((style) => style.cssText).join("\\n"),
    ).toContain(".strata-nav-item");
    expect(
      StrataMenuItem.styles.map((style) => style.cssText).join("\\n"),
    ).toContain(".item");
  });
});

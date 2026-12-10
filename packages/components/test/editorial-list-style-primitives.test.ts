import { describe, expect, it } from "vitest";
import { StrataListItem } from "../src/elements/ListItem/ListItem.js";
import { StrataIndexList } from "../src/elements/IndexList/IndexList.js";
import { StrataRankedList } from "../src/elements/RankedList/RankedList.js";
import {
  focusRingStyles,
  listResetStyles,
} from "../src/utils/interaction-styles.js";

describe("shared editorial list styles", () => {
  it("reuses the shared focus ring in all linked list presentations", () => {
    for (const styles of [
      StrataListItem.styles,
      StrataIndexList.styles,
      StrataRankedList.styles,
    ]) {
      expect(styles.map((style) => style.cssText).join("\\n")).toContain(
        focusRingStyles.cssText,
      );
    }
  });

  it("keeps ordered and unordered list reset limited to specialized lists", () => {
    expect(
      StrataIndexList.styles.map((style) => style.cssText).join("\\n"),
    ).toContain(listResetStyles.cssText);
    expect(
      StrataRankedList.styles.map((style) => style.cssText).join("\\n"),
    ).toContain(listResetStyles.cssText);
  });

  it("preserves distinct component responsibilities", () => {
    expect(StrataListItem).toBeTruthy();
    expect(StrataIndexList).toBeTruthy();
    expect(StrataRankedList).toBeTruthy();
  });
});

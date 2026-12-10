import { describe, expect, it } from "vitest";
import { StrataAlert } from "../src/elements/Alert/Alert.js";
import { StrataMessageBar } from "../src/elements/MessageBar/MessageBar.js";
import { StrataNotificationItem } from "../src/elements/NotificationItem/NotificationItem.js";
import {
  feedbackToneIcons,
  feedbackToneStyles,
} from "../src/utils/feedback-styles.js";

const stylesText = (styles: unknown[]) =>
  styles
    .map((style) => (style as { cssText?: string }).cssText ?? "")
    .join("\\n");

describe("shared feedback tone primitives", () => {
  it("is composed by Alert, MessageBar, and NotificationItem", () => {
    expect(stylesText(StrataAlert.styles)).toContain(
      feedbackToneStyles.cssText,
    );
    expect(stylesText(StrataMessageBar.styles)).toContain(
      feedbackToneStyles.cssText,
    );
    expect(stylesText(StrataNotificationItem.styles)).toContain(
      feedbackToneStyles.cssText,
    );
  });

  it("defines one semantic accent for neutral and each status tone", () => {
    for (const tone of ["neutral", "info", "success", "warning", "error"]) {
      if (tone === "neutral") {
        expect(feedbackToneStyles.cssText).toContain(
          "--strata-feedback-accent: var(--strata-color-text-primary)",
        );
      } else {
        expect(feedbackToneStyles.cssText).toContain(
          `.strata-feedback-tone--${tone}`,
        );
      }
    }
  });

  it("keeps the info tone deliberately monochrome", () => {
    // status-info was removed from the token set; info resolves to the
    // primary ink like Badge's monochrome info treatment.
    expect(feedbackToneStyles.cssText).not.toContain("status-info");
    expect(feedbackToneStyles.cssText).toContain(
      ".strata-feedback-tone--info {\n    --strata-feedback-accent: var(--strata-color-text-primary);",
    );
  });

  it("keeps shared iconography separate from component-specific behavior", () => {
    expect(feedbackToneIcons.error).toBe("carbon:error");
    expect(feedbackToneIcons.warning).toBe("carbon:warning-alt");
    expect(StrataAlert).toBeTruthy();
    expect(StrataMessageBar).toBeTruthy();
    expect(StrataNotificationItem).toBeTruthy();
    expect(StrataAlert.styles).not.toBe(StrataMessageBar.styles);
  });
});

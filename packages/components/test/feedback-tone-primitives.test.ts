import { describe, expect, it } from "vitest";
import { StrataAlert } from "../src/elements/Alert/Alert.js";
import { StrataMessageBar } from "../src/elements/MessageBar/MessageBar.js";
import { StrataNotificationItem } from "../src/elements/NotificationItem/NotificationItem.js";
import { StrataBadge } from "../src/elements/Badge/Badge.js";
import {
  feedbackToneIcons,
  feedbackToneStyles,
} from "../src/utils/feedback-styles.js";

const stylesText = (styles: unknown[]) =>
  styles
    .map((style) => (style as { cssText?: string }).cssText ?? "")
    .join("\\n");

const TONES = ["neutral", "info", "success", "warning", "error"] as const;

describe("shared feedback tone primitives", () => {
  it("is composed by Alert, MessageBar, NotificationItem and Badge", () => {
    for (const component of [
      StrataAlert,
      StrataMessageBar,
      StrataNotificationItem,
      StrataBadge,
    ]) {
      expect(stylesText(component.styles)).toContain(
        feedbackToneStyles.cssText,
      );
    }
  });

  it("defines the full semantic role set for every tone", () => {
    for (const tone of TONES) {
      for (const role of [
        "fg",
        "bg",
        "border",
        "accent",
        "strong",
        "solid",
        "on-solid",
      ]) {
        expect(feedbackToneStyles.cssText).toContain(
          `--strata-feedback-${role}`,
        );
      }
      expect(feedbackToneStyles.cssText).toContain(
        `.strata-feedback-tone--${tone}`,
      );
    }
  });

  it("maps status tones to the centralized status token family", () => {
    for (const tone of ["info", "success", "warning", "error"] as const) {
      expect(feedbackToneStyles.cssText).toContain(
        `--strata-feedback-fg: var(--strata-color-status-${tone});`,
      );
      expect(feedbackToneStyles.cssText).toContain(
        `--strata-feedback-bg: var(--strata-color-status-${tone}-background);`,
      );
      expect(feedbackToneStyles.cssText).toContain(
        `--strata-feedback-border: var(--strata-color-status-${tone}-border);`,
      );
      expect(feedbackToneStyles.cssText).toContain(
        `--strata-feedback-accent: var(--strata-color-status-${tone}-accent);`,
      );
      expect(feedbackToneStyles.cssText).toContain(
        `--strata-feedback-strong: var(--strata-color-status-${tone}-strong);`,
      );
      expect(feedbackToneStyles.cssText).toContain(
        `--strata-feedback-solid: var(--strata-color-status-${tone}-solid);`,
      );
      expect(feedbackToneStyles.cssText).toContain(
        `--strata-feedback-on-solid: var(--strata-color-status-${tone}-on-solid);`,
      );
    }
  });

  it("keeps neutral on the editorial neutrals, not a status hue", () => {
    expect(feedbackToneStyles.cssText).toContain(
      "--strata-feedback-fg: var(--strata-color-text-primary);",
    );
    expect(feedbackToneStyles.cssText).toContain(
      "--strata-feedback-bg: var(--strata-color-surface-subtle);",
    );
    expect(feedbackToneStyles.cssText).not.toContain("status-neutral");
  });

  it("keeps info chromatic and distinct from neutral", () => {
    // info resolves to the status-info token family, never to neutrals.
    expect(feedbackToneStyles.cssText).toContain(
      ".strata-feedback-tone--info {\n    --strata-feedback-fg: var(--strata-color-status-info);",
    );
    expect(feedbackToneStyles.cssText).not.toContain(
      ".strata-feedback-tone--info {\n    --strata-feedback-fg: var(--strata-color-text-primary);",
    );
  });

  it("does not duplicate color-mix status palettes inside components", () => {
    for (const component of [
      StrataAlert,
      StrataMessageBar,
      StrataNotificationItem,
      StrataBadge,
    ]) {
      expect(stylesText(component.styles)).not.toMatch(
        /color-mix\([^)]*status-/,
      );
    }
  });

  it("keeps shared iconography separate from component-specific behavior", () => {
    expect(feedbackToneIcons.error).toBe("carbon:error");
    expect(feedbackToneIcons.warning).toBe("carbon:warning-alt");
    expect(feedbackToneIcons.neutral).toBe("carbon:document");
    expect(StrataAlert.styles).not.toBe(StrataMessageBar.styles);
  });
});

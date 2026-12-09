import { describe, expect, it } from "vitest";
import { focusRingStyles } from "../src/utils/interaction-styles.js";
import { feedbackToneStyles } from "../src/utils/feedback-styles.js";
import { StrataSearchResult } from "../src/elements/SearchResult/SearchResult.js";
import { StrataContextSwitcher } from "../src/elements/ContextSwitcher/ContextSwitcher.js";
import { StrataNotificationItem } from "../src/elements/NotificationItem/NotificationItem.js";
import { StrataAuditEvent } from "../src/elements/AuditEvent/AuditEvent.js";

describe("shared focus-ring consumers", () => {
  it("composes the same focus primitive without changing component ownership", () => {
    for (const component of [
      StrataSearchResult,
      StrataContextSwitcher,
      StrataNotificationItem,
      StrataAuditEvent,
    ]) {
      expect(component.styles).toContain(focusRingStyles);
    }
  });

  it("keeps the feedback tone primitive in NotificationItem", () => {
    expect(StrataNotificationItem.styles).toContain(focusRingStyles);
    expect(StrataNotificationItem.styles).toContain(feedbackToneStyles);
  });
});

import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/AuditEvent/AuditEvent.js";

describe("strata-audit-event localization", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("localizes technical metadata labels from the host language", async () => {
    const element = document.createElement(
      "strata-audit-event",
    ) as HTMLElement & {
      actor: string;
      action: string;
      eventId: string;
      correlationId: string;
      updateComplete: Promise<unknown>;
      shadowRoot: ShadowRoot | null;
    };
    element.setAttribute("lang", "es");
    element.actor = "A";
    element.action = "B";
    element.eventId = "evt-123";
    element.correlationId = "corr-456";
    document.body.append(element);
    await element.updateComplete;

    const labels = [
      ...(element.shadowRoot?.querySelectorAll(".meta-label") ?? []),
    ].map((node) => node.textContent?.trim());
    expect(labels).toEqual(["ID del evento", "ID de correlación"]);
    element.remove();
  });
});

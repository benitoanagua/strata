import { afterEach, describe, expect, it, vi } from "vitest";
import { StrataAlert } from "../src/elements/Alert/Alert.js";
import "../src/elements/index.ts";

type AlertElement = HTMLElement & {
  open: boolean;
  mode: "inline" | "snackbar";
  closable: boolean;
  duration: number;
  tone: "info" | "success" | "warning" | "error";
  updateComplete: Promise<unknown>;
};

async function mountAlert(): Promise<AlertElement> {
  const alert = document.createElement("strata-alert") as AlertElement;
  document.body.appendChild(alert);
  await alert.updateComplete;
  return alert;
}

afterEach(() => {
  vi.useRealTimers();
  document.body
    .querySelectorAll("strata-alert")
    .forEach((element) => element.remove());
});

describe("strata-alert unified feedback API", () => {
  it("keeps inline alerts visible and non-closable by default", async () => {
    const alert = await mountAlert();
    expect(alert.mode).toBe("inline");
    expect(alert.open).toBe(true);
    expect(alert.closable).toBe(false);
    expect(alert.shadowRoot?.querySelector("button")).toBeNull();
  });

  it("supports optional manual dismissal and emits the shared event", async () => {
    const alert = await mountAlert();
    alert.closable = true;
    await alert.updateComplete;
    const dismiss = vi.fn();
    alert.addEventListener("strata-dismiss", dismiss);
    alert.shadowRoot?.querySelector("button")?.click();
    await alert.updateComplete;
    expect(alert.open).toBe(false);
    expect(dismiss).toHaveBeenCalledTimes(1);
    expect(dismiss.mock.calls[0][0].detail).toEqual({ reason: "manual" });
  });

  it("auto-dismisses snackbar mode and reports timeout reason", async () => {
    vi.useFakeTimers();
    const alert = await mountAlert();
    alert.mode = "snackbar";
    alert.duration = 500;
    await alert.updateComplete;
    const dismiss = vi.fn();
    alert.addEventListener("strata-dismiss", dismiss);
    await vi.advanceTimersByTimeAsync(500);
    await alert.updateComplete;
    expect(alert.open).toBe(false);
    expect(dismiss).toHaveBeenCalledTimes(1);
    expect(dismiss.mock.calls[0][0].detail).toEqual({ reason: "timeout" });
  });

  it("does not auto-dismiss error snackbars", async () => {
    vi.useFakeTimers();
    const alert = await mountAlert();
    alert.mode = "snackbar";
    alert.tone = "error";
    alert.duration = 500;
    await alert.updateComplete;
    const dismiss = vi.fn();
    alert.addEventListener("strata-dismiss", dismiss);
    await vi.advanceTimersByTimeAsync(5000);
    await alert.updateComplete;
    expect(alert.open).toBe(true);
    expect(dismiss).not.toHaveBeenCalled();
  });

  it("clears an existing timeout when a snackbar becomes an error", async () => {
    vi.useFakeTimers();
    const alert = await mountAlert();
    alert.mode = "snackbar";
    alert.duration = 500;
    await alert.updateComplete;
    await vi.advanceTimersByTimeAsync(200);
    alert.tone = "error";
    await alert.updateComplete;
    await vi.advanceTimersByTimeAsync(1000);
    expect(alert.open).toBe(true);
  });

  it("uses alert semantics only for errors and status semantics for other tones", async () => {
    const alert = await mountAlert();
    const region = alert.shadowRoot?.querySelector(".strata-alert");
    expect(region?.getAttribute("role")).toBe("status");
    expect(region?.getAttribute("aria-live")).toBe("polite");

    alert.tone = "warning";
    await alert.updateComplete;
    expect(region?.getAttribute("role")).toBe("status");
    expect(region?.getAttribute("aria-live")).toBe("polite");

    alert.tone = "error";
    await alert.updateComplete;
    expect(region?.getAttribute("role")).toBe("alert");
    expect(region?.getAttribute("aria-live")).toBe("assertive");
  });

  it("restarts the snackbar dismissal timer when reconnected", async () => {
    vi.useFakeTimers();
    const alert = await mountAlert();
    alert.mode = "snackbar";
    alert.duration = 300;
    await alert.updateComplete;

    alert.remove();
    await vi.advanceTimersByTimeAsync(200);
    document.body.appendChild(alert);
    await alert.updateComplete;
    await vi.advanceTimersByTimeAsync(299);
    expect(alert.open).toBe(true);
    await vi.advanceTimersByTimeAsync(1);
    await alert.updateComplete;
    expect(alert.open).toBe(false);
  });

  it("duration zero disables auto-dismiss", async () => {
    vi.useFakeTimers();
    const alert = await mountAlert();
    alert.mode = "snackbar";
    alert.duration = 0;
    await alert.updateComplete;
    await vi.advanceTimersByTimeAsync(5000);
    expect(alert.open).toBe(true);
  });

  it("does not leak timers across successive snackbar shows", async () => {
    vi.useFakeTimers();
    const alert = await mountAlert();
    alert.mode = "snackbar";
    alert.duration = 300;
    alert.closable = true;
    await alert.updateComplete;
    const dismiss = vi.fn();
    alert.addEventListener("strata-dismiss", dismiss);

    alert.shadowRoot?.querySelector("button")?.click();
    await alert.updateComplete;
    expect(alert.open).toBe(false);
    expect(dismiss).toHaveBeenCalledTimes(1);

    alert.open = true;
    await alert.updateComplete;
    await vi.advanceTimersByTimeAsync(300);
    await alert.updateComplete;
    expect(alert.open).toBe(false);
    expect(dismiss).toHaveBeenCalledTimes(2);
    expect(dismiss.mock.calls[1][0].detail).toEqual({ reason: "timeout" });

    // No stale timer may fire for a notification that no longer exists.
    await vi.advanceTimersByTimeAsync(2000);
    expect(dismiss).toHaveBeenCalledTimes(2);
  });

  it("keeps the semantic tone class in inline and snackbar modes", async () => {
    const alert = await mountAlert();
    alert.tone = "error";
    await alert.updateComplete;
    const region = () => alert.shadowRoot?.querySelector(".strata-alert");
    expect(region()?.className).toContain("strata-feedback-tone--error");
    alert.mode = "snackbar";
    await alert.updateComplete;
    expect(region()?.className).toContain("strata-feedback-tone--error");
    // Snackbar mode must not strip the tinted semantic surface: no rule may
    // reset the alert background to a neutral raised surface.
    const cssText = StrataAlert.styles
      .map((style) => (style as { cssText?: string }).cssText ?? "")
      .join("\n");
    expect(cssText).not.toContain(
      "background: var(--strata-color-surface-raised)",
    );
  });
});

import { afterEach, describe, expect, it } from "vitest";
import "../src/elements/index.ts";

type UploadQueueElement = HTMLElement & {
  items: Array<{
    id: string;
    name: string;
    status:
      | "queued"
      | "uploading"
      | "processing"
      | "quarantined"
      | "complete"
      | "failed";
    progress?: number;
    size?: string;
    message?: string;
  }>;
  updateComplete: Promise<unknown>;
};

async function mount() {
  const queue = document.createElement(
    "strata-upload-queue",
  ) as UploadQueueElement;
  queue.setAttribute("lang", "es");
  document.body.append(queue);
  await queue.updateComplete;
  return queue;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("strata-upload-queue", () => {
  it("renders translated status and progress names", async () => {
    const queue = await mount();
    queue.items = [
      {
        id: "upload-1",
        name: "informe.pdf",
        status: "uploading",
        progress: 42,
      },
    ];
    await queue.updateComplete;
    const progress = queue.shadowRoot?.querySelector("progress");
    expect(progress?.getAttribute("aria-label")).toBe(
      "Progreso de informe.pdf",
    );
    expect(
      queue.shadowRoot?.querySelector("[data-status]")?.textContent?.trim(),
    ).toBe("Subiendo");
    queue.remove();
  });

  it("clamps progress values to the valid range", async () => {
    const queue = await mount();
    queue.items = [
      { id: "low", name: "low.bin", status: "uploading", progress: -20 },
      { id: "high", name: "high.bin", status: "processing", progress: 140 },
    ];
    await queue.updateComplete;
    const progress = [
      ...(queue.shadowRoot?.querySelectorAll("progress") ?? []),
    ];
    expect(progress.map((item) => item.value)).toEqual([0, 100]);
    queue.remove();
  });

  it("does not render progress for terminal or queued states", async () => {
    const queue = await mount();
    queue.items = [
      { id: "queued", name: "queued.bin", status: "queued", progress: 10 },
      { id: "done", name: "done.bin", status: "complete", progress: 100 },
      { id: "failed", name: "failed.bin", status: "failed", progress: 55 },
    ];
    await queue.updateComplete;
    expect(queue.shadowRoot?.querySelectorAll("progress")).toHaveLength(0);
    queue.remove();
  });
});

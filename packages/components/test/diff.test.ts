import { describe, expect, it } from "vitest";
import "../src/elements/index.ts";
import { DIFF_MAX_LINES } from "../src/utils/diff.js";

async function mountDiff(props: Record<string, unknown> = {}) {
  const el = document.createElement("strata-diff") as any;
  Object.assign(el, props);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

describe("strata-diff granular rendering (ADR-0002)", () => {
  it("renders a real line diff with hunk headers and +/- signs in unified mode", async () => {
    const el = await mountDiff({
      mode: "unified",
      old: "alpha\nbravo\ncharlie",
      newText: "alpha\nBRAVO\ncharlie",
    });
    const root = el.shadowRoot as ShadowRoot;

    expect(root.querySelector(".hunk-head")?.textContent).toContain("@@");
    expect(root.querySelector(".row.del .sign")?.textContent?.trim()).toBe("−");
    expect(root.querySelector(".row.add .sign")?.textContent?.trim()).toBe("+");
    expect(root.querySelector(".row.equal")).toBeTruthy();
    expect(root.querySelector(".summary")?.textContent).toContain("modified");
    el.remove();
  });

  it("keeps supplied markup as inert text", async () => {
    const el = await mountDiff({
      mode: "unified",
      old: "<img src=x onerror=alert(1)>",
      newText: "safe",
    });
    expect(el.shadowRoot.querySelector("img")).toBeNull();
    expect(el.shadowRoot.textContent).toContain("<img src=x onerror=alert(1)>");
    el.remove();
  });

  it("honors custom labels in granular side-by-side mode", async () => {
    const el = await mountDiff({
      oldLabel: "v1",
      newLabel: "v2",
      old: "a",
      newText: "b",
    });
    const heads = [...el.shadowRoot.querySelectorAll(".side-head h3")].map(
      (h) => h.textContent,
    );
    expect(heads).toEqual(["v1", "v2"]);
    el.remove();
  });

  it("marks intra-line word changes when granularity=word", async () => {
    const el = await mountDiff({
      granularity: "word",
      mode: "unified",
      old: "the quick brown fox",
      newText: "the quick red fox",
    });
    const marks = el.shadowRoot.querySelectorAll("mark.w-del, mark.w-add");
    expect(marks.length).toBeGreaterThan(0);
    const delText = el.shadowRoot.querySelector("mark.w-del")?.textContent;
    const addText = el.shadowRoot.querySelector("mark.w-add")?.textContent;
    expect(delText).toContain("brown");
    expect(addText).toContain("red");
    el.remove();
  });

  it("renders a no-changes notice for identical content", async () => {
    const el = await mountDiff({
      mode: "unified",
      old: "same\ntext",
      newText: "same\ntext",
    });
    expect(el.shadowRoot.querySelector(".hunk")).toBeNull();
    expect(el.shadowRoot.querySelector(".summary")?.textContent).toContain(
      "No changes",
    );
    el.remove();
  });

  it("degrades to the historical rendering above the line cap with a notice", async () => {
    const big = Array.from(
      { length: DIFF_MAX_LINES + 1 },
      (_, i) => `l${i}`,
    ).join("\n");
    const el = await mountDiff({
      mode: "side-by-side",
      old: big,
      newText: "small",
    });
    expect(el.shadowRoot.querySelector(".notice")?.textContent).toContain(
      "5,000",
    );
    expect(el.shadowRoot.querySelector(".pane.old pre")?.textContent).toBe(big);
    expect(el.shadowRoot.querySelector(".side-row")).toBeNull();
    el.remove();
  });

  it("granularity=none reproduces the two-block rendering without a diff", async () => {
    const el = await mountDiff({
      granularity: "none",
      mode: "unified",
      old: "before text",
      newText: "after text",
    });
    expect(el.shadowRoot.querySelector(".removed")).toBeTruthy();
    expect(el.shadowRoot.querySelector(".added")).toBeTruthy();
    expect(el.shadowRoot.querySelector(".hunk")).toBeNull();
    el.remove();
  });

  it("collapses context outside the configured window", async () => {
    const oldLines = Array.from({ length: 20 }, (_, i) => `line ${i}`);
    const newLines = [...oldLines];
    newLines[10] = "changed";
    const el = await mountDiff({
      mode: "unified",
      context: 1,
      old: oldLines.join("\n"),
      newText: newLines.join("\n"),
    });
    const rows = el.shadowRoot.querySelectorAll(".row.equal");
    // 1 context line on each side of the single change.
    expect(rows.length).toBe(2);
    el.remove();
  });
});

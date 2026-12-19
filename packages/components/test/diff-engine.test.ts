import { describe, expect, it } from "vitest";
import {
  DIFF_MAX_LINES,
  buildHunks,
  diffLines,
  diffSequences,
  diffToRows,
  diffWords,
  splitLines,
  summarizeDiff,
} from "../src/utils/diff.js";

describe("splitLines", () => {
  it("splits on LF, CRLF and CR", () => {
    expect(splitLines("a\nb\r\nc\rd")).toEqual(["a", "b", "c", "d"]);
  });

  it("returns no lines for empty text and drops the trailing-newline artifact", () => {
    expect(splitLines("")).toEqual([]);
    expect(splitLines("a\n")).toEqual(["a"]);
    expect(splitLines("a\n\n")).toEqual(["a", ""]);
  });
});

describe("diffSequences / diffLines", () => {
  it("returns a single equal op for identical input", () => {
    const ops = diffLines("uno\ndos\ntres", "uno\ndos\ntres");
    expect(ops).toEqual([
      { type: "equal", a: ["uno", "dos", "tres"], b: ["uno", "dos", "tres"] },
    ]);
  });

  it("detects a pure insertion", () => {
    const ops = diffLines("a\nc", "a\nb\nc");
    expect(ops.map((o) => o.type)).toEqual(["equal", "add", "equal"]);
    expect(ops[1].b).toEqual(["b"]);
  });

  it("detects a pure deletion", () => {
    const ops = diffLines("a\nb\nc", "a\nc");
    expect(ops.map((o) => o.type)).toEqual(["equal", "del", "equal"]);
    expect(ops[1].a).toEqual(["b"]);
  });

  it("detects a modification as adjacent del+add", () => {
    const ops = diffLines("a\nviejo\nc", "a\nnuevo\nc");
    expect(ops.map((o) => o.type)).toEqual(["equal", "del", "add", "equal"]);
    expect(ops[1].a).toEqual(["viejo"]);
    expect(ops[2].b).toEqual(["nuevo"]);
  });

  it("handles completely different texts", () => {
    const ops = diffLines("x\ny", "p\nq\nr");
    const summary = summarizeDiff(ops);
    expect(summary.added).toBe(3);
    expect(summary.removed).toBe(2);
    expect(summary.identical).toBe(false);
  });

  it("handles empty sides", () => {
    expect(diffLines("", "a\nb").map((o) => o.type)).toEqual(["add"]);
    expect(diffLines("a\nb", "").map((o) => o.type)).toEqual(["del"]);
    expect(diffLines("", "")).toEqual([]);
  });

  it("is Unicode-safe", () => {
    const ops = diffLines("café ☕\nniño", "café ☕\nniña");
    expect(ops.map((o) => o.type)).toEqual(["equal", "del", "add"]);
  });

  it("supports custom equality for non-string sequences", () => {
    const ops = diffSequences(
      [{ id: 1 }, { id: 2 }],
      [{ id: 2 }, { id: 1 }],
      (x, y) => x.id === y.id,
    );
    expect(ops.some((o) => o.type !== "equal")).toBe(true);
  });
});

describe("diffWords", () => {
  it("marks only the changed words", () => {
    const ops = diffWords("el gato negro", "el perro negro");
    const del = ops.find((o) => o.type === "del");
    const add = ops.find((o) => o.type === "add");
    expect(del?.a.join("")).toBe("gato");
    expect(add?.b.join("")).toBe("perro");
    // Reassembling either side reproduces the original line exactly.
    const oldSide = ops
      .map((o) => (o.type === "add" ? "" : o.a.join("")))
      .join("");
    const newSide = ops
      .map((o) => (o.type === "del" ? "" : o.b.join("")))
      .join("");
    expect(oldSide).toBe("el gato negro");
    expect(newSide).toBe("el perro negro");
  });
});

describe("diffToRows / buildHunks", () => {
  it("numbers rows on both sides", () => {
    const rows = diffToRows(diffLines("a\nb\nc", "a\nx\nc"));
    expect(rows.map((r) => [r.type, r.oldNo, r.newNo])).toEqual([
      ["equal", 1, 1],
      ["del", 2, 0],
      ["add", 0, 2],
      ["equal", 3, 3],
    ]);
  });

  it("collapses long equal runs outside the context window", () => {
    const oldText = Array.from({ length: 20 }, (_, i) => `l${i}`).join("\n");
    const newText = oldText.replace("l10", "CHANGED");
    const rows = diffToRows(diffLines(oldText, newText));
    const hunks = buildHunks(rows, 2);
    expect(hunks).toHaveLength(1);
    // 2 context lines + del + add + 2 context = 6 rows.
    expect(hunks[0].rows).toHaveLength(6);
    expect(hunks[0].oldStart).toBe(9);
    expect(hunks[0].newStart).toBe(9);
  });

  it("splits distant changes into separate hunks", () => {
    const oldLines = Array.from({ length: 30 }, (_, i) => `l${i}`);
    const newLines = [...oldLines];
    newLines[2] = "A";
    newLines[25] = "B";
    const rows = diffToRows(
      diffLines(oldLines.join("\n"), newLines.join("\n")),
    );
    const hunks = buildHunks(rows, 1);
    expect(hunks.length).toBeGreaterThanOrEqual(2);
  });
});

describe("summarizeDiff", () => {
  it("counts added, removed and modified lines", () => {
    const ops = diffLines("a\nb\nc\nd", "a\nX\nc\nY\nZ");
    const s = summarizeDiff(ops);
    expect(s.identical).toBe(false);
    expect(s.added).toBeGreaterThan(0);
    expect(s.removed).toBeGreaterThan(0);
    expect(s.modified).toBeGreaterThan(0);
  });
});

describe("DIFF_MAX_LINES", () => {
  it("is the ADR-0002 cap of 5000 lines per side", () => {
    expect(DIFF_MAX_LINES).toBe(5000);
  });
});

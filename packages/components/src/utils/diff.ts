/**
 * Text diff engine for `strata-diff` (ADR-0002).
 *
 * Operates exclusively on strings — callers must never pass markup expecting
 * it to be rendered. Line granularity uses an LCS dynamic program over trimmed
 * inputs; word granularity reuses the same routine on whitespace-aware token
 * streams inside paired changed lines.
 */

export type DiffOpType = "equal" | "del" | "add";

export interface DiffOp<T = string> {
  type: DiffOpType;
  /** Items from the "old"/"before" sequence (equal + del). */
  a: T[];
  /** Items from the "new"/"after" sequence (equal + add). */
  b: T[];
}

export interface DiffSummary {
  added: number;
  removed: number;
  /** Changed-line pairs (a removed line paired with an added line). */
  modified: number;
  identical: boolean;
}

/** ADR-0002 safety cap: max lines per side before degrading to `none`. */
export const DIFF_MAX_LINES = 5000;

export function splitLines(text: string): string[] {
  if (text.length === 0) return [];
  const lines = text.split(/\r\n|\r|\n/);
  // "a\n" splits to ["a", ""] — the trailing empty string is an artifact of
  // the final newline, not a real extra line.
  if (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
  return lines;
}

const TOKEN_RE = /\s+|\S+/g;

function tokenizeWords(line: string): string[] {
  return line.match(TOKEN_RE) ?? [];
}

/**
 * Generic LCS-based sequence diff. Returns grouped ops in document order.
 * Equal items appear in both `a` and `b`; deletions only in `a`; additions
 * only in `b`.
 */
export function diffSequences<T>(
  a: readonly T[],
  b: readonly T[],
  eq: (x: T, y: T) => boolean = (x, y) => x === y,
): DiffOp<T>[] {
  // Fast path: identical sequences.
  if (a.length === b.length && a.every((item, i) => eq(item, b[i]))) {
    return a.length === 0 ? [] : [{ type: "equal", a: [...a], b: [...b] }];
  }

  // Trim common prefix/suffix so the DP only covers the changed middle.
  let start = 0;
  while (start < a.length && start < b.length && eq(a[start], b[start]))
    start++;
  let aEnd = a.length;
  let bEnd = b.length;
  while (aEnd > start && bEnd > start && eq(a[aEnd - 1], b[bEnd - 1])) {
    aEnd--;
    bEnd--;
  }

  const midA = a.slice(start, aEnd);
  const midB = b.slice(start, bEnd);
  const n = midA.length;
  const m = midB.length;

  // LCS lengths; values never exceed min(n, m) which callers keep ≤ 5000,
  // so Uint16 is sufficient.
  const width = m + 1;
  const dp = new Uint16Array((n + 1) * width);
  const at = (i: number, j: number) => dp[i * width + j];
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      dp[i * width + j] = eq(midA[i], midB[j])
        ? at(i + 1, j + 1) + 1
        : Math.max(at(i + 1, j), at(i, j + 1));
    }
  }

  // Backtrack into a flat edit list, then group consecutive same-type ops.
  type Step = { type: DiffOpType; item: T };
  const steps: Step[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (eq(midA[i], midB[j])) {
      steps.push({ type: "equal", item: midA[i] });
      i++;
      j++;
    } else if (at(i + 1, j) >= at(i, j + 1)) {
      steps.push({ type: "del", item: midA[i] });
      i++;
    } else {
      steps.push({ type: "add", item: midB[j] });
      j++;
    }
  }
  while (i < n) steps.push({ type: "del", item: midA[i++] });
  while (j < m) steps.push({ type: "add", item: midB[j++] });

  const ops: DiffOp<T>[] = [];
  for (const s of steps) {
    const last = ops[ops.length - 1];
    if (last && last.type === s.type) {
      if (s.type !== "add") last.a.push(s.item);
      if (s.type !== "del") last.b.push(s.item);
    } else {
      ops.push({
        type: s.type,
        a: s.type === "add" ? [] : [s.item],
        b: s.type === "del" ? [] : [s.item],
      });
    }
  }

  // Re-attach the trimmed prefix/suffix as equal ops.
  const prefix = a.slice(0, start);
  const suffix = a.slice(aEnd);
  const result: DiffOp<T>[] = [];
  if (prefix.length > 0) {
    result.push({ type: "equal", a: prefix, b: b.slice(0, start) });
  }
  result.push(...ops);
  if (suffix.length > 0) {
    result.push({ type: "equal", a: suffix, b: b.slice(bEnd) });
  }
  return result;
}

export function diffLines(oldText: string, newText: string): DiffOp<string>[] {
  return diffSequences(splitLines(oldText), splitLines(newText));
}

/** Word-level diff of a single changed line pair. */
export function diffWords(oldLine: string, newLine: string): DiffOp<string>[] {
  return diffSequences(tokenizeWords(oldLine), tokenizeWords(newLine));
}

export interface DiffRow {
  type: DiffOpType;
  text: string;
  /** 1-based line number in the old text (equal/del). */
  oldNo: number;
  /** 1-based line number in the new text (equal/add). */
  newNo: number;
}

/** Flatten line ops into numbered rows for unified rendering. */
export function diffToRows(ops: readonly DiffOp<string>[]): DiffRow[] {
  const rows: DiffRow[] = [];
  let oldNo = 1;
  let newNo = 1;
  for (const op of ops) {
    const len = Math.max(op.a.length, op.b.length);
    for (let k = 0; k < len; k++) {
      if (op.type === "equal") {
        rows.push({
          type: "equal",
          text: op.a[k] ?? op.b[k],
          oldNo: oldNo++,
          newNo: newNo++,
        });
      } else if (op.type === "del") {
        rows.push({ type: "del", text: op.a[k], oldNo: oldNo++, newNo: 0 });
      } else {
        rows.push({ type: "add", text: op.b[k], oldNo: 0, newNo: newNo++ });
      }
    }
  }
  return rows;
}

export interface DiffHunk {
  /** Rows belonging to this hunk (changes plus `context` equal lines). */
  rows: DiffRow[];
  oldStart: number;
  oldCount: number;
  newStart: number;
  newCount: number;
}

/**
 * Group rows into hunks: equal runs longer than 2×context are collapsed so
 * each hunk shows `context` unchanged lines around its changes.
 */
export function buildHunks(rows: readonly DiffRow[], context = 3): DiffHunk[] {
  const changeIdx = rows
    .map((r, i) => (r.type === "equal" ? -1 : i))
    .filter((i) => i >= 0);
  if (changeIdx.length === 0) return [];

  const keep = new Set<number>();
  const markRange = (from: number, to: number) => {
    for (let i = Math.max(0, from); i <= Math.min(rows.length - 1, to); i++) {
      keep.add(i);
    }
  };
  for (const idx of changeIdx) {
    markRange(idx - context, idx + context);
  }

  // Merge overlapping/adjacent kept ranges into hunks.
  const sorted = [...keep].sort((x, y) => x - y);
  const hunks: DiffHunk[] = [];
  let runStart = -1;
  let prev = -1;
  const flush = (end: number) => {
    if (runStart < 0) return;
    const hRows = rows.slice(runStart, end + 1);
    const oldRows = hRows.filter((r) => r.type !== "add");
    const newRows = hRows.filter((r) => r.type !== "del");
    hunks.push({
      rows: hRows,
      oldStart: oldRows[0]?.oldNo ?? 0,
      oldCount: oldRows.length,
      newStart: newRows[0]?.newNo ?? 0,
      newCount: newRows.length,
    });
  };
  for (const idx of sorted) {
    if (runStart < 0) {
      runStart = idx;
    } else if (idx > prev + 1) {
      flush(prev);
      runStart = idx;
    }
    prev = idx;
  }
  flush(prev);
  return hunks;
}

/** Pair removed/added line runs index-wise for word-level marking. */
export function pairChangedLines(
  ops: readonly DiffOp<string>[],
): { oldLine: string; newLine: string }[] {
  const pairs: { oldLine: string; newLine: string }[] = [];
  for (let i = 0; i < ops.length; i++) {
    const op = ops[i];
    if (op.type !== "del") continue;
    const next = ops[i + 1];
    if (next?.type === "add") {
      const n = Math.min(op.a.length, next.b.length);
      for (let k = 0; k < n; k++) {
        pairs.push({ oldLine: op.a[k], newLine: next.b[k] });
      }
      // Unpaired tails are surfaced by the caller via the row stream; only
      // index-aligned pairs get intra-line word marks.
      i++;
    }
  }
  return pairs;
}

export function summarizeDiff(ops: readonly DiffOp<string>[]): DiffSummary {
  let added = 0;
  let removed = 0;
  let modified = 0;
  for (let i = 0; i < ops.length; i++) {
    const op = ops[i];
    if (op.type === "add") added += op.b.length;
    else if (op.type === "del") {
      removed += op.a.length;
      const next = ops[i + 1];
      if (next?.type === "add") {
        modified += Math.min(op.a.length, next.b.length);
        i++;
        added += next.b.length;
      }
    }
  }
  return {
    added,
    removed,
    modified,
    identical: added === 0 && removed === 0,
  };
}

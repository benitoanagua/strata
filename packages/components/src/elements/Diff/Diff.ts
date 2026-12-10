import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import {
  DIFF_MAX_LINES,
  buildHunks,
  diffLines,
  diffToRows,
  diffWords,
  splitLines,
  summarizeDiff,
  type DiffHunk,
  type DiffOp,
  type DiffRow,
} from "../../utils/diff.js";

type Granularity = "line" | "word" | "none";

interface WordSeg {
  type: "equal" | "changed";
  text: string;
}

interface SideRow {
  type: "equal" | "change" | "del" | "add";
  oldText: string;
  newText: string;
  oldSegs?: WordSeg[];
  newSegs?: WordSeg[];
}

/**
 * Plain-text comparison; supplied markup is never parsed or rendered.
 * `granularity="line"` (default) computes a real line diff with hunks and a
 * change summary; `"word"` adds intra-line marks on paired changed lines;
 * `"none"` reproduces the historical two-block rendering. Inputs above
 * DIFF_MAX_LINES degrade to `none` with a localized notice (ADR-0002).
 */
@customElement("strata-diff")
export class StrataDiff extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      .diff {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }
      .pane {
        min-width: 0;
        border: 1px solid var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-small);
        overflow: hidden;
      }
      h3 {
        margin: 0;
        padding: 8px 10px;
        background: var(--strata-color-surface-subtle);
        font: var(--strata-type-label-medium) var(--strata-font-sans);
      }
      pre {
        overflow: auto;
        margin: 0;
        padding: 12px;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        font: var(--strata-type-reading-small) var(--strata-font-mono);
      }
      .old {
        border-inline-start: var(--strata-border-medium) solid
          var(--strata-color-status-error);
      }
      .new {
        border-inline-start: var(--strata-border-medium) solid
          var(--strata-color-status-success);
      }
      .unified {
        display: grid;
        gap: 8px;
      }
      .unified p {
        margin: 0;
        padding: 8px 10px;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
        font: var(--strata-type-reading-small) var(--strata-font-mono);
      }
      .removed {
        border-inline-start: var(--strata-border-medium) solid
          var(--strata-color-status-error);
      }
      .added {
        border-inline-start: var(--strata-border-medium) solid
          var(--strata-color-status-success);
      }

      /* Granular diff (line / word) */
      .summary {
        margin: 0 0 8px;
        font: var(--strata-type-label-medium) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
      }
      .notice {
        margin: 0;
        padding: 8px 10px;
        border: 1px solid var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-small);
        font: var(--strata-type-reading-small) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
      }
      .notice--full {
        grid-column: 1 / -1;
      }
      .hunk {
        border: 1px solid var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-small);
        overflow: hidden;
      }
      .hunk + .hunk {
        margin-top: 8px;
      }
      .hunk-head {
        padding: 4px 10px;
        background: var(--strata-color-surface-subtle);
        font: var(--strata-type-label-small) var(--strata-font-mono);
        color: var(--strata-color-text-secondary);
        border-bottom: 1px solid var(--strata-color-border-subtle);
      }
      .row {
        display: grid;
        grid-template-columns: 3em 1em minmax(0, 1fr);
        font: var(--strata-type-reading-small) var(--strata-font-mono);
      }
      .row .no {
        padding: 1px 8px 1px 4px;
        text-align: end;
        color: var(--strata-color-text-secondary);
        user-select: none;
        border-inline-end: 1px solid var(--strata-color-border-subtle);
      }
      .row .sign {
        text-align: center;
        user-select: none;
      }
      .row .text {
        padding: 1px 10px;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }
      .row.equal {
        color: var(--strata-color-text-secondary);
      }
      .row.del {
        background: color-mix(
          in srgb,
          var(--strata-color-status-error) 9%,
          transparent
        );
      }
      .row.add {
        background: color-mix(
          in srgb,
          var(--strata-color-status-success) 9%,
          transparent
        );
      }
      mark.w-del,
      mark.w-add {
        border-radius: var(--strata-radius-micro);
        padding: 0 1px;
        color: inherit;
      }
      mark.w-del {
        background: color-mix(
          in srgb,
          var(--strata-color-status-error) 30%,
          transparent
        );
      }
      mark.w-add {
        background: color-mix(
          in srgb,
          var(--strata-color-status-success) 30%,
          transparent
        );
      }

      /* Side-by-side granular view */
      .side {
        display: grid;
        border: 1px solid var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-small);
        overflow: hidden;
      }
      .side-head {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        background: var(--strata-color-surface-subtle);
      }
      .side-head h3 {
        margin: 0;
        padding: 8px 10px;
        font: var(--strata-type-label-medium) var(--strata-font-sans);
      }
      .side-row {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        border-top: 1px solid var(--strata-color-border-subtle);
      }
      .side-cell {
        min-width: 0;
        padding: 2px 10px;
        font: var(--strata-type-reading-small) var(--strata-font-mono);
        white-space: pre-wrap;
        overflow-wrap: anywhere;
      }
      .side-cell + .side-cell {
        border-inline-start: 1px solid var(--strata-color-border-subtle);
      }
      .side-row.del .side-cell:first-child,
      .side-row.change .side-cell:first-child {
        background: color-mix(
          in srgb,
          var(--strata-color-status-error) 9%,
          transparent
        );
      }
      .side-row.add .side-cell:last-child,
      .side-row.change .side-cell:last-child {
        background: color-mix(
          in srgb,
          var(--strata-color-status-success) 9%,
          transparent
        );
      }
      .side-row.equal .side-cell {
        color: var(--strata-color-text-secondary);
      }

      @media (max-width: 640px) {
        .diff {
          grid-template-columns: 1fr;
        }
      }
    `,
  ];

  @property({ type: String }) old = "";
  @property({ type: String, attribute: "new" }) newText = "";
  @property({ type: String }) mode: "side-by-side" | "unified" = "side-by-side";
  @property({ type: String, attribute: "old-label" }) oldLabel = "";
  @property({ type: String, attribute: "new-label" }) newLabel = "";
  @property({ type: String }) label = "";
  @property({ type: String }) granularity: Granularity = "line";
  @property({ type: Number }) context = 3;

  private get tooLarge(): boolean {
    return (
      splitLines(this.old).length > DIFF_MAX_LINES ||
      splitLines(this.newText).length > DIFF_MAX_LINES
    );
  }

  private get effectiveGranularity(): Granularity {
    if (this.tooLarge || this.granularity === "none") return "none";
    return this.granularity === "word" ? "word" : "line";
  }

  private get ops(): DiffOp<string>[] {
    return diffLines(this.old, this.newText);
  }

  private get summary() {
    return summarizeDiff(this.ops);
  }

  /** Word ops → renderable segments for one side of a changed line pair. */
  private static wordView(
    ops: DiffOp<string>[],
    side: "old" | "new",
  ): WordSeg[] {
    const segs: WordSeg[] = [];
    for (const op of ops) {
      if (op.type === "equal") {
        segs.push({ type: "equal", text: op.a.join("") });
      } else if (side === "old" && op.type === "del") {
        segs.push({ type: "changed", text: op.a.join("") });
      } else if (side === "new" && op.type === "add") {
        segs.push({ type: "changed", text: op.b.join("") });
      }
    }
    return segs;
  }

  /** Unified rows with optional intra-line word marks. */
  private unifiedRows(
    hunk: DiffHunk,
    word: boolean,
  ): {
    rows: { row: DiffRow; segs?: WordSeg[] }[];
  } {
    const rows = hunk.rows;
    const marks = new Map<DiffRow, WordSeg[]>();
    if (word) {
      for (let i = 0; i < rows.length; i++) {
        if (rows[i].type !== "del") continue;
        let dEnd = i;
        while (dEnd < rows.length && rows[dEnd].type === "del") dEnd++;
        let aEnd = dEnd;
        while (aEnd < rows.length && rows[aEnd].type === "add") aEnd++;
        const dels = rows.slice(i, dEnd);
        const adds = rows.slice(dEnd, aEnd);
        const n = Math.min(dels.length, adds.length);
        for (let k = 0; k < n; k++) {
          const w = diffWords(dels[k].text, adds[k].text);
          marks.set(dels[k], StrataDiff.wordView(w, "old"));
          marks.set(adds[k], StrataDiff.wordView(w, "new"));
        }
        i = aEnd - 1;
      }
    }
    return {
      rows: rows.map((row) => ({ row, segs: marks.get(row) })),
    };
  }

  private renderUnifiedRow(
    row: DiffRow,
    segs: WordSeg[] | undefined,
    markClass: string,
  ) {
    const cls =
      row.type === "equal" ? "equal" : row.type === "del" ? "del" : "add";
    const sign = row.type === "equal" ? " " : row.type === "del" ? "−" : "+";
    const no = row.type === "add" ? row.newNo : row.oldNo;
    const content = segs
      ? segs.map((seg) =>
          seg.type === "equal"
            ? seg.text
            : html`<mark class=${markClass}>${seg.text}</mark>`,
        )
      : row.text;
    return html`<div class="row ${cls}">
      <span class="no">${no}</span>
      <span class="sign">${sign}</span>
      <span class="text">${content}</span>
    </div>`;
  }

  private renderHunk(hunk: DiffHunk, word: boolean) {
    const { rows } = this.unifiedRows(hunk, word);
    return html`<div class="hunk">
      <div class="hunk-head">
        @@ -${hunk.oldStart},${hunk.oldCount} +${hunk.newStart},${hunk.newCount}
        @@
      </div>
      ${rows.map(({ row, segs }) =>
        this.renderUnifiedRow(
          row,
          segs,
          row.type === "del" ? "w-del" : "w-add",
        ),
      )}
    </div>`;
  }

  private renderSummary() {
    const s = this.summary;
    return html`<p class="summary">
      ${
        s.identical
          ? this.t("diff.noChanges")
          : this.t("diff.summary", {
              added: s.added,
              removed: s.removed,
              modified: s.modified,
            })
      }
    </p>`;
  }

  private renderUnified() {
    const before = this.oldLabel || this.t("common.before");
    const after = this.newLabel || this.t("common.after");
    const label = this.label || this.t("common.comparison");

    if (this.effectiveGranularity === "none") {
      return html`
        <section class="unified" aria-label=${label}>
          ${
            this.tooLarge
              ? html`<p class="notice">${this.t("diff.tooLarge")}</p>`
              : nothing
          }
          <p class="removed"><strong>${before}:</strong> ${this.old}</p>
          <p class="added"><strong>${after}:</strong> ${this.newText}</p>
        </section>
      `;
    }

    const rows = diffToRows(this.ops);
    const hunks = buildHunks(rows, Math.max(0, this.context));

    return html`
      <section class="unified" aria-label=${label}>
        ${this.renderSummary()}
        ${hunks.map((h) =>
          this.renderHunk(h, this.effectiveGranularity === "word"),
        )}
      </section>
    `;
  }

  private sideRows(): SideRow[] {
    const out: SideRow[] = [];
    const word = this.effectiveGranularity === "word";
    const ops = this.ops;
    for (let i = 0; i < ops.length; i++) {
      const op = ops[i];
      if (op.type === "equal") {
        for (let k = 0; k < op.a.length; k++) {
          out.push({ type: "equal", oldText: op.a[k], newText: op.b[k] });
        }
      } else if (op.type === "del") {
        const next = ops[i + 1];
        if (next?.type === "add") {
          const n = Math.min(op.a.length, next.b.length);
          for (let k = 0; k < n; k++) {
            const row: SideRow = {
              type: "change",
              oldText: op.a[k],
              newText: next.b[k],
            };
            if (word) {
              const w = diffWords(op.a[k], next.b[k]);
              row.oldSegs = StrataDiff.wordView(w, "old");
              row.newSegs = StrataDiff.wordView(w, "new");
            }
            out.push(row);
          }
          for (let k = n; k < op.a.length; k++) {
            out.push({ type: "del", oldText: op.a[k], newText: "" });
          }
          for (let k = n; k < next.b.length; k++) {
            out.push({ type: "add", oldText: "", newText: next.b[k] });
          }
          i++;
        } else {
          for (const line of op.a) {
            out.push({ type: "del", oldText: line, newText: "" });
          }
        }
      } else {
        for (const line of op.b) {
          out.push({ type: "add", oldText: "", newText: line });
        }
      }
    }
    return out;
  }

  private renderSideCell(row: SideRow, side: "old" | "new") {
    const isOld = side === "old";
    const text = isOld ? row.oldText : row.newText;
    const segs = isOld ? row.oldSegs : row.newSegs;
    const hasContent = row.type === "equal" || text !== "";
    if (!hasContent) {
      return html`<span class="side-cell" aria-hidden="true"></span>`;
    }
    const markClass = isOld ? "w-del" : "w-add";
    const content = segs
      ? segs.map((seg) =>
          seg.type === "equal"
            ? seg.text
            : html`<mark class=${markClass}>${seg.text}</mark>`,
        )
      : text;
    return html`<span class="side-cell">${content}</span>`;
  }

  private renderSideBySide() {
    const before = this.oldLabel || this.t("common.before");
    const after = this.newLabel || this.t("common.after");
    const label = this.label || this.t("common.comparison");

    if (this.effectiveGranularity === "none") {
      return html`
        <section class="diff" aria-label=${label}>
          ${
            this.tooLarge
              ? html`<p class="notice notice--full">
                  ${this.t("diff.tooLarge")}
                </p>`
              : nothing
          }
          <div class="pane old">
            <h3>${before}</h3>
            <pre>${this.old}</pre>
          </div>
          <div class="pane new">
            <h3>${after}</h3>
            <pre>${this.newText}</pre>
          </div>
        </section>
      `;
    }

    const rows = this.sideRows();
    return html`
      <section aria-label=${label}>
        ${this.renderSummary()}
        <div class="side">
          <div class="side-head">
            <h3>${before}</h3>
            <h3>${after}</h3>
          </div>
          ${rows.map(
            (row) =>
              html`<div class="side-row ${row.type}">
                ${this.renderSideCell(row, "old")}
                ${this.renderSideCell(row, "new")}
              </div>`,
          )}
        </div>
      </section>
    `;
  }

  render() {
    return this.mode === "unified"
      ? this.renderUnified()
      : this.renderSideBySide();
  }
}

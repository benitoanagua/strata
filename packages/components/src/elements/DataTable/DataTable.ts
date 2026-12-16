import { LitElement, html, css, unsafeCSS, nothing } from "lit";
import tableCSS from "./DataTable.css?inline";
import { customElement, property } from "lit/decorators.js";

export type DataTableSize = "small" | "default" | "large";
export type DataTableValign = "top" | "middle" | "bottom";
export type DataTableResponsive = "scroll" | "stack" | "auto";
export type DataTableAlign = "left" | "center" | "right";

export interface StrataDataTableColumn {
  label: string;
  numeric?: boolean;
  align?: DataTableAlign;
  /** Column width accepted by `<col>`: CSS length or sizing keyword. */
  width?: string;
  /** Ellipsize overflowing cell text; full value is exposed via `title`. */
  truncate?: boolean;
  /** Prevent cell text from wrapping. */
  nowrap?: boolean;
}

const COLUMN_ALIGNS = new Set(["left", "center", "right"]);
const WIDTH_PATTERN =
  /^(?:auto|min-content|max-content|fit-content|\d*\.?\d+(?:px|rem|em|%|ch|ex|vw|vh|vmin|vmax|pt|pc|in|cm|mm|q))$/i;

function safeWidth(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const width = value.trim();
  return WIDTH_PATTERN.test(width) ? width : undefined;
}

function toColumns(value: unknown): StrataDataTableColumn[] {
  let raw = value;
  if (typeof raw === "string") {
    const text = raw.trim();
    if (!text) return [];
    if (text.startsWith("[")) {
      try {
        raw = JSON.parse(text);
      } catch {
        raw = text.split("|");
      }
    } else {
      raw = text.split("|");
    }
  }
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry): StrataDataTableColumn | null => {
      if (typeof entry === "string") return entry ? { label: entry } : null;
      if (entry && typeof entry === "object") {
        const e = entry as Record<string, unknown>;
        const label = String(e.label ?? e.key ?? "");
        if (!label) return null;
        const align =
          typeof e.align === "string" && COLUMN_ALIGNS.has(e.align)
            ? (e.align as DataTableAlign)
            : undefined;
        return {
          label,
          numeric: Boolean(e.numeric),
          align,
          width: safeWidth(e.width),
          truncate: Boolean(e.truncate),
          nowrap: Boolean(e.nowrap),
        };
      }
      return null;
    })
    .filter((c): c is StrataDataTableColumn => c !== null);
}

function toRows(value: unknown): string[][] {
  let raw = value;
  if (typeof raw === "string") {
    const text = raw.trim();
    if (!text) return [];
    if (text.startsWith("[")) {
      try {
        raw = JSON.parse(text);
      } catch {
        raw = [];
      }
    } else {
      raw = text
        .split("\n")
        .map((line) => line.split("|"))
        .filter((cells) => cells.some((c) => c.trim()));
    }
  }
  if (!Array.isArray(raw)) return [];
  return raw
    .map((row) =>
      Array.isArray(row)
        ? row.map((cell) => String(cell ?? ""))
        : [String(row ?? "")],
    )
    .filter((cells) => cells.some((c) => c.trim()));
}

/**
 * Data table. Two interchangeable sources:
 *
 * - **SSR / light DOM (preferred for Razor hosts):** server-rendered
 *   `<table>` (or wrapper elements containing one) as children are slotted
 *   and styled by the light-DOM stylesheet (`DataTable.css` in `main.css`).
 *   Without JS it is a normal, fully readable table.
 * - **Props:** `columns` accepts a pipe list (`Name|Zone`) or JSON
 *   (`[{"label":"Name","numeric":true,"width":"20%","truncate":true}]`);
 *   `rows` and `footer` accept a JSON array of arrays or newline/pipe rows
 *   (`Alameda|Oeste|42`).
 *
 * Slotted table markup wins over `columns`/`rows` when present. Variant
 * attributes (`size`, `striped`, `hover`, `divider`, `vertical-align`,
 * `responsive`) style both rendering paths; `data-label` attributes on
 * slotted `<td>` cells are required for the stacked responsive layout.
 */
@customElement("strata-data-table")
export class StrataDataTable extends LitElement {
  static styles = [
    css`
      :host {
        display: block;
        overflow: auto;
      }
    `,
    unsafeCSS(tableCSS),
  ];

  @property() columns: string | Array<string | StrataDataTableColumn> = "";
  @property() rows: string | unknown[] = "";
  /** Single footer row (or rows) rendered in `<tfoot>`; same format as `rows`. */
  @property() footer: string | unknown[] = "";
  /** Accessible table caption rendered as `<caption>`. */
  @property() caption = "";
  /** Cell density: `small`, `default` or `large`. */
  @property({ reflect: true }) size: DataTableSize = "default";
  /** Alternate row backgrounds. */
  @property({ type: Boolean, reflect: true }) striped = false;
  /** Highlight the hovered body row (pointer devices only). */
  @property({ type: Boolean, reflect: true }) hover = true;
  /** Horizontal separators between rows (default on). */
  @property({ type: Boolean, reflect: true }) divider = true;
  /** Vertical alignment of cell content. */
  @property({ reflect: true, attribute: "vertical-align" })
  vertical_align: DataTableValign = "middle";
  /**
   * Narrow-layout behavior: `scroll` keeps the tabular layout with
   * horizontal scrolling (default), `stack` turns rows into labelled cards
   * below the viewport breakpoint, `auto` does the same based on the
   * table's own width via container queries (falls back to `scroll` where
   * unsupported).
   */
  @property({ reflect: true }) responsive: DataTableResponsive = "scroll";

  private domObserver?: MutationObserver;

  override connectedCallback() {
    super.connectedCallback();
    // Re-render when light-DOM children change so a server-rendered <table>
    // (or its removal) is picked up even when no prop changes.
    this.domObserver = new MutationObserver(() => this.requestUpdate());
    this.domObserver.observe(this, { childList: true, subtree: true });
  }

  override disconnectedCallback() {
    this.domObserver?.disconnect();
    this.domObserver = undefined;
    super.disconnectedCallback();
  }

  private get hasSlottedTable(): boolean {
    return Boolean(this.querySelector("table"));
  }

  private cellClass(col: StrataDataTableColumn | undefined): string {
    if (!col) return "";
    return [
      col.numeric ? "numeric" : "",
      col.align && !col.numeric ? `align-${col.align}` : "",
      col.truncate ? "truncate" : "",
      col.nowrap ? "nowrap" : "",
    ]
      .filter(Boolean)
      .join(" ");
  }

  private renderCell(cell: string, col: StrataDataTableColumn | undefined) {
    const className = this.cellClass(col);
    const truncated = col?.truncate && cell.length > 0;
    return html`<td
      class="${className}"
      data-label="${col?.label ?? ""}"
      title="${truncated ? cell : nothing}"
    >
      ${cell}
    </td>`;
  }

  render() {
    if (this.hasSlottedTable) {
      // Server-rendered table: slot it through (styled via DataTable.css).
      return html`<slot></slot>`;
    }
    const cols = toColumns(this.columns);
    const body = toRows(this.rows);
    const foot = toRows(this.footer);
    if (!cols.length && !body.length && !foot.length && !this.caption) {
      // No props: still expose the slot so light DOM renders when present.
      return html`<slot></slot>`;
    }
    const hasWidths = cols.some((c) => c.width);
    return html`<table>
      ${
        this.caption
          ? html`<caption>
              ${this.caption}
            </caption>`
          : ""
      }
      ${
        hasWidths
          ? html`<colgroup>
              ${cols.map((c) => html`<col style="width: ${c.width}" />`)}
            </colgroup>`
          : ""
      }
      ${
        cols.length
          ? html`<thead>
              <tr>
                ${cols.map(
                  (c) =>
                    html`<th class="${this.cellClass(c)}" scope="col">
                      ${c.label}
                    </th>`,
                )}
              </tr>
            </thead>`
          : ""
      }
      ${
        body.length
          ? html`<tbody>
              ${body.map(
                (cells) =>
                  html`<tr>
                    ${cells.map((cell, i) => this.renderCell(cell, cols[i]))}
                  </tr>`,
              )}
            </tbody>`
          : ""
      }
      ${
        foot.length
          ? html`<tfoot>
              ${foot.map(
                (cells) =>
                  html`<tr>
                    ${cells.map((cell, i) => this.renderCell(cell, cols[i]))}
                  </tr>`,
              )}
            </tfoot>`
          : ""
      }
    </table>`;
  }
}

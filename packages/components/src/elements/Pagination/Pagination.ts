import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { focusRingStyles } from "../../utils/interaction-styles.js";

/** Numbered page slot or an ellipsis marker between non-adjacent pages. */
type PageItem = number | "gap";

/** Pages always visible when the collection is small enough to fit. */
const FULL_WINDOW = 7;

function toCount(value: number): number {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

function toPage(value: number, total: number): number {
  const n = Math.floor(Number(value));
  if (!Number.isFinite(n)) return 1;
  return Math.min(Math.max(n, 1), Math.max(total, 1));
}

/*
 * Window of page numbers around the current page, always including both
 * extremes. With more than FULL_WINDOW pages the row becomes
 * `1 … c-1 c c+1 … N`, so the control never pretends the collection ends
 * at the seventh page.
 */
function pageItems(current: number, total: number): PageItem[] {
  if (total <= FULL_WINDOW) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const shown = new Set(
    [1, total, current - 1, current, current + 1].filter(
      (n) => n >= 1 && n <= total,
    ),
  );
  const sorted = [...shown].sort((a, b) => a - b);
  const items: PageItem[] = [];
  let previous = 0;
  for (const n of sorted) {
    if (previous && n - previous > 1) items.push("gap");
    items.push(n);
    previous = n;
  }
  return items;
}

/**
 * Numbered pagination for collections with a known page count. For
 * server-driven cursor navigation without a total, use
 * strata-cursor-pagination instead — they are not interchangeable.
 */
@customElement("strata-pagination")
export class StrataPagination extends StrataElement {
  static styles = [
    strataComponentStyles,
    focusRingStyles,
    css`
      nav {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
        align-items: center;
      }
      .strata-pagination__control {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 32px;
        height: var(--strata-control-height-small);
        padding: 0 8px;
        border: 0;
        border-radius: var(--strata-radius-medium);
        background: transparent;
        color: var(--strata-color-text-primary);
        font: var(--strata-type-label-medium) var(--strata-font-mono);
        cursor: pointer;
      }
      .strata-pagination__control:hover:not(:disabled) {
        background: var(--strata-color-surface-hover);
      }
      .strata-pagination__control[aria-current="page"] {
        background: var(--strata-color-surface-selected);
        font-weight: 700;
      }
      .strata-pagination__control:disabled {
        opacity: 0.45;
        cursor: not-allowed;
      }
      .strata-pagination__gap {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 24px;
        height: var(--strata-control-height-small);
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-medium) var(--strata-font-mono);
        user-select: none;
      }
    `,
  ];

  @property({ type: Number }) page = 1;
  @property({ type: Number }) pages = 1;
  @property({ type: String }) label = "";

  private selectPage(page: number) {
    const total = toCount(this.pages);
    const next = Math.floor(Number(page));
    if (!Number.isFinite(next) || next < 1 || next > total) return;
    if (next === toPage(this.page, total)) return;
    this.page = next;
    this.dispatchEvent(
      new CustomEvent("pagination-change", {
        bubbles: true,
        composed: true,
        detail: { page: this.page, pages: total },
      }),
    );
  }

  render() {
    const total = toCount(this.pages);
    if (total < 1) return nothing;
    const current = toPage(this.page, total);
    const items = pageItems(current, total);
    return html`<nav aria-label=${this.label || this.t("nav.pagination")}>
      <button
        class="strata-pagination__control strata-pagination__step"
        type="button"
        ?disabled=${current <= 1}
        aria-label=${this.t("common.previous")}
        @click=${() => this.selectPage(current - 1)}
      >
        <iconify-icon
          icon="carbon:chevron-left"
          aria-hidden="true"
        ></iconify-icon>
      </button>
      ${items.map((item) =>
        item === "gap"
          ? html`<span class="strata-pagination__gap" aria-hidden="true"
              >…</span
            >`
          : html`<button
              class="strata-pagination__control"
              type="button"
              aria-current=${item === current ? "page" : nothing}
              @click=${() => this.selectPage(item)}
            >
              ${item}
            </button>`,
      )}
      <button
        class="strata-pagination__control strata-pagination__step"
        type="button"
        ?disabled=${current >= total}
        aria-label=${this.t("common.next")}
        @click=${() => this.selectPage(current + 1)}
      >
        <iconify-icon
          icon="carbon:chevron-right"
          aria-hidden="true"
        ></iconify-icon>
      </button>
    </nav>`;
  }
}

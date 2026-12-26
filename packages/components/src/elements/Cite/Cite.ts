import { css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import {
  CITE_EVENT,
  listCites,
  notifyCitesChanged,
  type CiteLike,
} from "../../utils/cites.js";
import { slugify } from "../../utils/headings.js";
import {
  disposeFloating,
  floatingLayerOwnsEvent,
  floatingLayerRoot,
  renderFloating,
} from "../../utils/floating-layer.js";

export type CiteFormat = "numeric" | "superscript" | "author-date";

interface RefEntry {
  id: string;
  text: string;
  author?: string;
  year?: string;
  title?: string;
  kind?: string;
  description?: string;
}

interface RefsApi extends HTMLElement {
  textFor?: (id: string) => string;
  entryFor?: (id: string) => RefEntry | undefined;
  reveal?: (id: string) => boolean;
}

function refsApi(node: Node): RefsApi | null {
  return (node as ParentNode).querySelector?.(
    "strata-references",
  ) as RefsApi | null;
}

/** `"a|b"`, `"a,b"` or a JSON array → ordered unique ids. */
function parseRefs(raw: string): string[] {
  const s = raw.trim();
  if (!s) return [];
  let list: unknown[] = [];
  if (s.startsWith("[")) {
    try {
      const parsed = JSON.parse(s);
      if (Array.isArray(parsed)) list = parsed;
    } catch {
      list = [];
    }
  } else {
    list = s.split(/[|,]/);
  }
  const out: string[] = [];
  for (const e of list) {
    const id = String(e).trim();
    if (id && !out.includes(id)) out.push(id);
  }
  return out;
}

const PREVIEW_CSS = `
.strata-cite-preview {
  pointer-events: auto;
  position: fixed;
  top: 0;
  left: 0;
  z-index: var(--strata-z-popover);
  transform: translateY(-100%);
  box-sizing: border-box;
  width: min(19rem, calc(100vw - 16px));
  padding: 10px 12px;
  border: var(--strata-border-small) solid var(--strata-color-border-subtle);
  border-radius: var(--strata-radius-medium);
  background: var(--strata-color-surface-raised);
  box-shadow: var(--strata-shadow-popover);
  color: var(--strata-color-text-primary);
  font: var(--strata-type-body-small) var(--strata-font-sans);
}
.strata-cite-preview .t {
  display: block;
  font: var(--strata-type-title-small) var(--strata-font-serif);
  margin-bottom: 2px;
}
.strata-cite-preview .m {
  display: block;
  color: var(--strata-color-text-secondary);
  font: var(--strata-type-label-small) var(--strata-font-sans);
  margin-bottom: 4px;
}
.strata-cite-preview .d {
  display: block;
  color: var(--strata-color-text-secondary);
  margin-bottom: 6px;
}
.strata-cite-preview .go {
  color: var(--strata-color-accent-link);
  font: var(--strata-type-label-small) var(--strata-font-sans);
  text-decoration: none;
}
.strata-cite-preview .go:hover { text-decoration: underline; }
.strata-cite-preview .go:focus-visible {
  outline: 2px solid var(--strata-color-focus-ring);
  outline-offset: 1px;
}
`;

/**
 * Inline citation marker, numbered by order of first appearance in the
 * document. Pair with `<strata-references>` (same `ref` id).
 *
 * Formats: `numeric` (default, `[n]`), `superscript` (`n`), and
 * `author-date` (`(Author, Year)` resolved from the References entry).
 * `refs="a|b|c"` renders a grouped marker `[1, 2, 3]` where every number
 * links to its own entry. `locator` appends a pinpoint inside the marker
 * (`[1, p. 24]`, `(Author, Year, p. 24)`). `preview` shows a rich source
 * card on hover/focus through the shared floating layer; without it the
 * marker keeps the native `title` tooltip. Click jumps to the reference.
 */
@customElement("strata-cite")
export class StrataCite extends StrataElement implements CiteLike {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: inline;
      }
      sup {
        line-height: 0;
        font: var(--strata-type-label-small) var(--strata-font-sans);
      }
      a {
        padding: 0 1px;
        color: var(--strata-color-text-secondary);
        font-variant-numeric: tabular-nums;
        text-decoration: none;
      }
      a:hover {
        color: var(--strata-color-text-primary);
        text-decoration: underline;
      }
      a:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 1px;
      }
      .ad {
        color: var(--strata-color-text-secondary);
      }
    `,
  ];
  /** Id of the matching reference (single citation). */
  @property({ type: String }) ref = "";
  /** Grouped citations: `"a|b"`, `"a,b"` or a JSON array of ids. */
  @property({ type: String }) refs = "";
  /** Marker format: numeric `[n]`, superscript `n`, author-date `(A, Y)`. */
  @property({ type: String }) format: CiteFormat = "numeric";
  /** Pinpoint inside the source, e.g. `p. 24` or `sec. 3.2`. */
  @property({ type: String }) locator = "";
  /** Rich source preview on hover/focus (floating layer). */
  @property({ type: Boolean }) preview = false;
  /** Overrides the number (e.g. `a`, `nota 1`). */
  @property({ type: String }) label = "";
  /** Tooltip/preview fallback text; defaults to the referenced entry. */
  @property({ type: String }) note = "";
  @state() private previewFor = "";
  private order: string[] = [];
  private autoId = false;
  private renumber = () => this.compute();
  private hideTimer?: ReturnType<typeof setTimeout>;
  private outsideListener?: (event: Event) => void;

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener(CITE_EVENT, this.renumber);
    this.outsideListener = (event: Event) => {
      if (this.previewFor && !floatingLayerOwnsEvent(event, this))
        this.previewFor = "";
    };
    document.addEventListener("pointerdown", this.outsideListener, true);
    notifyCitesChanged();
  }

  disconnectedCallback() {
    window.removeEventListener(CITE_EVENT, this.renumber);
    if (this.outsideListener)
      document.removeEventListener("pointerdown", this.outsideListener, true);
    clearTimeout(this.hideTimer);
    disposeFloating(this);
    notifyCitesChanged();
    super.disconnectedCallback();
  }

  protected updated(changed: Map<string, unknown>) {
    if (changed.has("ref") || changed.has("refs")) notifyCitesChanged();
    if (changed.has("preview") && !this.preview) this.previewFor = "";
    if (changed.has("previewFor")) this.renderPreview();
  }

  private compute() {
    const all = listCites(this.getRootNode());
    const order: string[] = [];
    for (const c of all)
      for (const r of c.citeRefs?.length ? c.citeRefs : [c.ref])
        if (r && !order.includes(r)) order.push(r);
    this.order = order;
    this.requestUpdate();
    const same = all.filter((c) => c.ref === this.ref);
    if (!this.id || this.autoId) {
      this.id = `cite-${slugify(this.ref || "x")}-${same.indexOf(this) + 1}`;
      this.autoId = true;
    }
  }

  /** Effective reference ids for this marker (grouped or single). */
  get citeRefs(): string[] {
    return this.ids();
  }

  private ids(): string[] {
    const grouped = parseRefs(this.refs);
    return grouped.length ? grouped : this.ref ? [this.ref] : [];
  }

  private num(id: string): number {
    return this.order.indexOf(id) + 1;
  }

  focusLink() {
    this.renderRoot.querySelector<HTMLElement>("a")?.focus();
  }

  private lookupText(id: string): string {
    if (this.note) return this.note;
    const refs = refsApi(this.getRootNode());
    return refs?.entryFor?.(id)?.text ?? refs?.textFor?.(id) ?? "";
  }

  private entry(id: string): RefEntry | undefined {
    return refsApi(this.getRootNode())?.entryFor?.(id);
  }

  private jump(event: Event, id: string) {
    const refs = refsApi(this.getRootNode());
    if (refs?.reveal?.(id)) event.preventDefault();
    this.previewFor = "";
  }

  /* ── Preview ─────────────────────────────────────────────────── */

  private showPreview(id: string) {
    if (!this.preview) return;
    clearTimeout(this.hideTimer);
    this.previewFor = id;
  }

  private hidePreview() {
    clearTimeout(this.hideTimer);
    this.hideTimer = setTimeout(() => (this.previewFor = ""), 120);
  }

  private renderPreview() {
    if (!this.previewFor) {
      if (floatingLayerRoot(this)) renderFloating(this, PREVIEW_CSS, html``);
      return;
    }
    const id = this.previewFor;
    const e = this.entry(id);
    const title = e?.title ?? e?.text ?? this.lookupText(id);
    const meta = [e?.author, e?.year, e?.kind, this.locator || undefined]
      .filter(Boolean)
      .join(" · ");
    const desc = e?.description ?? (!e?.title ? e?.text : undefined);
    const anchor = this.renderRoot.querySelector<HTMLElement>("a");
    const rect = anchor?.getBoundingClientRect();
    const left = rect
      ? Math.min(Math.max(8, rect.left), Math.max(8, window.innerWidth - 312))
      : 8;
    const go = (ev: Event) => this.jump(ev, id);
    // Position is applied through CSSOM in the rAF below: strict CSP
    // blocks inline style attributes (same contract as the floating layer).
    renderFloating(
      this,
      PREVIEW_CSS,
      html`<div class="strata-cite-preview" role="note">
        <strong class="t">${title}</strong>
        ${meta ? html`<span class="m">${meta}</span>` : nothing}
        ${desc && desc !== title ? html`<span class="d">${desc}</span>` : nothing}
        <a class="go" href=${`#${id}`} @click=${go}
          >${this.t("editorial.viewReference")}</a
        >
      </div>`,
    );
    // The card hangs above the marker; flip below when there is no room.
    const later =
      typeof requestAnimationFrame === "function"
        ? requestAnimationFrame
        : (fn: () => void) => setTimeout(fn, 0);
    later(() => {
      const panel = floatingLayerRoot(this)?.querySelector<HTMLElement>(
        ".strata-cite-preview",
      );
      if (!panel || !rect) return;
      panel.style.left = `${left}px`;
      const r = panel.getBoundingClientRect();
      if (r.top < 8) {
        panel.style.top = `${rect.bottom + 6}px`;
        panel.style.transform = "none";
      } else {
        panel.style.top = `${rect.top - 6}px`;
      }
    });
  }

  /* ── Marker rendering ────────────────────────────────────────── */

  private link(id: string, inner: unknown, ariaText: string) {
    return html`<a
      href=${`#${id}`}
      aria-label=${ariaText}
      @click=${(e: Event) => this.jump(e, id)}
      @pointerenter=${() => this.showPreview(id)}
      @pointerleave=${() => this.hidePreview()}
      @focus=${() => this.showPreview(id)}
      @blur=${() => this.hidePreview()}
      @mouseenter=${(e: Event) => {
        if (!this.preview)
          (e.currentTarget as HTMLElement).setAttribute(
            "title",
            this.lookupText(id),
          );
      }}
      @keydown=${(e: KeyboardEvent) => {
        if (e.key === "Escape") this.previewFor = "";
      }}
      >${inner}</a
    >`;
  }

  private numericMark(ids: string[]) {
    const loc = this.locator ? `, ${this.locator}` : "";
    if (ids.length === 1) {
      const id = ids[0];
      const text = this.label || String(this.num(id) || "?");
      const mark = `[${text}${loc}]`;
      return this.link(id, mark, `Reference ${text}${loc}`);
    }
    return html`[${ids.map(
      (id, i) =>
        html`${i ? html`<span aria-hidden="true">, </span>` : ""}${this.link(id, String(this.num(id)), `Reference ${this.num(id)}`)}`,
    )}]`;
  }

  private superscriptMark(ids: string[]) {
    return html`<sup
      >${ids.map(
        (id, i) =>
          html`${i ? html`<span aria-hidden="true">, </span>` : ""}${this.link(
            id,
            String(this.num(id)),
            `Reference ${this.num(id)}${this.locator ? `, ${this.locator}` : ""}`,
          )}`,
      )}</sup
    >`;
  }

  private authorDateMark(ids: string[]) {
    const part = (id: string) => {
      const e = this.entry(id);
      const author = e?.author ?? "";
      const year = e?.year ?? "";
      if (!author && !year) return null;
      const text = `${author}${author && year ? ", " : ""}${year}`;
      const loc = this.locator && ids.length === 1 ? `, ${this.locator}` : "";
      return { text: `${text}${loc}`, id };
    };
    const parts = ids.map(part);
    if (parts.some((p) => p === null)) {
      // Unresolvable author-date degrades to the numeric marker.
      return this.numericMark(ids);
    }
    return html`<span class="ad"
      >(${parts.map(
        (p, i) =>
          html`${i ? html`<span aria-hidden="true">; </span>` : ""}${this.link(p!.id, p!.text, `Reference ${p!.text}`)}`,
      )})</span
    >`;
  }

  render() {
    const ids = this.ids();
    if (!ids.length) return html``;
    const marker =
      this.format === "superscript"
        ? this.superscriptMark(ids)
        : this.format === "author-date"
          ? this.authorDateMark(ids)
          : this.numericMark(ids);
    return html`<span>${marker}</span>`;
  }
}

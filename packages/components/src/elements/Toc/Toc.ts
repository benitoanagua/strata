import { css, html, nothing, type TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { emitValueEvent } from "../../events.js";
import { safeHref } from "../../utils/items.js";
import {
  activeHeadingId,
  collectHeadings,
  onScrollFrame,
  parseLevels,
  resolveTarget,
  scrollToElement,
  slugify,
  type HeadingInfo,
} from "../../utils/headings.js";

interface TocNode {
  h: HeadingInfo;
  num: string;
  children: TocNode[];
  /** True when the label already carries consumer-provided numbering. */
  preNumbered: boolean;
}

const PRE_NUMBERED = /^\s*\d+(?:\.\d+)*[.)]\s*/;

function buildTree(list: HeadingInfo[]): TocNode[] {
  const root: TocNode[] = [];
  const stack: { level: number; children: TocNode[]; num: string }[] = [
    { level: 0, children: root, num: "" },
  ];
  for (const h of list) {
    while (stack.length > 1 && stack[stack.length - 1].level >= h.level)
      stack.pop();
    const parent = stack[stack.length - 1];
    const idx = parent.children.length + 1;
    const num = parent.num ? `${parent.num}.${idx}` : `${idx}`;
    const node: TocNode = {
      h,
      num,
      children: [],
      preNumbered: PRE_NUMBERED.test(h.text),
    };
    parent.children.push(node);
    stack.push({ level: h.level, children: node.children, num });
  }
  return root;
}

function flatten(
  nodes: TocNode[],
  depth = 0,
  out: { n: TocNode; depth: number }[] = [],
): { n: TocNode; depth: number }[] {
  for (const n of nodes) {
    out.push({ n, depth });
    flatten(n.children, depth + 1, out);
  }
  return out;
}

function ancestors(
  nodes: TocNode[],
  id: string,
  path: string[] = [],
): string[] | null {
  for (const n of nodes) {
    if (n.h.id === id) return path;
    const hit = ancestors(n.children, id, [...path, n.h.id]);
    if (hit) return hit;
  }
  return null;
}

let tocSeq = 0;

/**
 * Table of contents with scroll-spy. Build it from the headings of a
 * `target` container, or pass `items` manually. The current section is
 * marked by weight and surface (`aria-current="location"`), never by a
 * decorative border. `variant="rail"` shows a compact tick rail whose
 * marks indent with heading depth. `numbered` renders hierarchical
 * numbers (1, 1.1, 2) unless a label already carries its own numbering.
 * `progress` adds a discreet reading-progress hairline driven by the same
 * scroll pass — no second scroll-spy. Emits `strata-change`
 * `{ id, text }` when the current section changes.
 */
@customElement("strata-toc")
export class StrataToc extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host([sticky]) {
        position: sticky;
        top: var(--strata-toc-top, 16px);
        max-height: calc(100vh - 2 * var(--strata-toc-top, 16px));
        overflow-y: auto;
        /* Sticky inside a flex parent needs the item to keep its own size. */
        align-self: flex-start;
      }
      :host {
        display: block;
        /* An inline-size container cannot measure its own contents, so the
           host must claim the offered width explicitly (same constraint
           as strata-correction). */
        width: 100%;
        max-width: var(--strata-toc-max-width, 280px);
        box-sizing: border-box;
        min-width: 0;
      }
      :host([variant="rail"]) {
        max-width: var(--strata-toc-rail-width, 56px);
      }
      nav {
        display: block;
        font: var(--strata-type-body-medium) var(--strata-font-sans);
        /* The shared base styles target breadcrumb-style nav lists with a
           flex row and mono type; the TOC list must stay a vertical index. */
        container-type: inline-size;
        container-name: strata-toc;
        /* Document styles always beat :host rules, so the editorial measure
           is enforced on the shadow nav itself: a host stretched by an
           outer max-width:100% still yields a 280px index. */
        max-width: var(--strata-toc-max-width, 280px);
      }
      :host([variant="rail"]) nav {
        max-width: var(--strata-toc-rail-width, 56px);
      }
      nav ol {
        display: block;
        gap: 0;
        align-items: stretch;
        flex-wrap: nowrap;
        font: inherit;
      }
      .title {
        margin: 0 0 8px;
        padding-bottom: 6px;
        border-bottom: var(--strata-border-small) solid
          var(--strata-color-border-subtle);
        font: var(--strata-type-label-large) var(--strata-font-sans);
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        color: var(--strata-color-text-secondary);
      }
      .progress {
        height: 2px;
        margin: 0 0 8px;
        border-radius: var(--strata-radius-small);
        background: var(--strata-color-surface-subtle);
        overflow: hidden;
      }
      .progress i {
        display: block;
        height: 100%;
        background: var(--strata-color-text-primary);
        transition: width var(--strata-motion-normal)
          var(--strata-ease-standard);
      }
      ol {
        margin: 0;
        padding: 0;
        list-style: none;
      }
      ol ol {
        padding-inline-start: 14px;
      }
      li {
        margin: 0 0 2px;
      }
      .row {
        display: flex;
        align-items: flex-start;
      }
      a {
        flex: 1;
        display: flex;
        gap: 8px;
        padding: 8px 10px;
        border-radius: var(--strata-radius-small);
        color: var(--strata-color-text-secondary);
        text-decoration: none;
        min-width: 0;
      }
      a > span:last-child {
        overflow-wrap: anywhere;
      }
      a:hover {
        background: var(--strata-color-surface-hover);
        color: var(--strata-color-text-primary);
      }
      a[aria-current="location"] {
        background: var(--strata-color-surface-selected);
        color: var(--strata-color-text-primary);
        font-weight: 700;
      }
      a:focus-visible,
      .toggle:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 1px;
      }
      .num {
        flex: none;
        font: var(--strata-type-numeric-small) var(--strata-font-mono);
        font-variant-numeric: tabular-nums;
        color: var(--strata-color-text-secondary);
      }
      .toggle {
        flex: none;
        width: 24px;
        height: 24px;
        margin-top: 2px;
        border: 0;
        border-radius: var(--strata-radius-small);
        background: transparent;
        color: var(--strata-color-text-secondary);
      }
      .toggle:hover {
        background: var(--strata-color-surface-hover);
        color: var(--strata-color-text-primary);
      }
      .toggle iconify-icon {
        transition: transform var(--strata-motion-fast);
      }
      .toggle[aria-expanded="false"] iconify-icon {
        transform: rotate(-90deg);
      }
      ul[hidden],
      ol[hidden] {
        display: none;
      }
      /* Rail variant: a vertical minimap of tick marks. Each tick indents
         with heading depth; the current section gets a longer primary mark. */
      .rail {
        padding: 4px 0;
      }
      .rail li {
        margin: 0;
      }
      .rail a {
        display: block;
        position: relative;
        height: 22px;
        padding: 0;
        border-radius: 0;
      }
      .rail a::before {
        content: "";
        position: absolute;
        top: 50%;
        inset-inline-start: calc(6px + var(--_d, 0) * 9px);
        width: 12px;
        height: 2px;
        transform: translateY(-50%);
        border-radius: var(--strata-radius-small);
        background: var(--strata-color-border-subtle);
        transition:
          background var(--strata-motion-fast),
          width var(--strata-motion-fast);
      }
      .rail a:hover {
        background: transparent;
      }
      .rail a:hover::before {
        background: var(--strata-color-text-secondary);
      }
      .rail a[aria-current="location"]::before {
        width: 20px;
        background: var(--strata-color-text-primary);
      }
      @container strata-toc (max-width: 15rem) {
        .title {
          margin-bottom: 6px;
          padding-bottom: 4px;
        }
        a {
          padding: 6px 8px;
          gap: 6px;
        }
        ol ol {
          padding-inline-start: 10px;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .toggle iconify-icon,
        .progress i,
        .rail a::before {
          transition: none;
        }
      }
    `,
  ];
  @property({ type: String }) label = "";
  /** Visible title; empty hides it (the nav keeps `label` as its name). */
  @property({ type: String }) heading = "";
  /** CSS selector of the article whose headings build the TOC. */
  @property({ type: String }) target = "";
  /** Heading levels to include, e.g. `2-4`. */
  @property({ type: String }) levels = "2-3";
  /** Manual list: `[{label,id,level}]` JSON, array or `a|b|c`. */
  @property() items: string | unknown[] = "";
  @property({ type: Boolean }) numbered = false;
  @property({ type: Boolean }) collapsible = false;
  /** Show a discreet reading-progress hairline (same scroll pass). */
  @property({ type: Boolean }) progress = false;
  /** Px below the viewport top where a heading counts as "current". */
  @property({ type: Number }) offset = 96;
  @property({ type: String, reflect: true }) variant: "list" | "rail" = "list";
  @property({ type: Boolean, reflect: true }) sticky = false;
  @property({ type: String, attribute: "expand-label" }) expandLabel = this.t(
    "control.toggleSubsections",
  );
  @state() private list: HeadingInfo[] = [];
  @state() private current = "";
  @state() private open = new Set<string>();
  @state() private pct = 0;
  private readonly uid = `toc-${++tocSeq}`;
  private stopScroll?: () => void;
  private mo?: MutationObserver;

  connectedCallback() {
    super.connectedCallback();
    // capture:true also catches scrolls inside nested scroll containers
    // (editorial rails, drawers) instead of only the window scroller.
    this.stopScroll = onScrollFrame(() => this.spy(), true);
    const start = () => this.refresh();
    document.readyState === "loading"
      ? document.addEventListener("DOMContentLoaded", start, { once: true })
      : queueMicrotask(start);
  }

  disconnectedCallback() {
    this.stopScroll?.();
    this.mo?.disconnect();
    super.disconnectedCallback();
  }

  protected willUpdate(changed: Map<string, unknown>) {
    if (
      ["target", "levels", "items"].some((k) => changed.has(k)) &&
      this.isConnected
    )
      this.refresh();
    else if (changed.has("progress") && this.progress && this.isConnected)
      this.spy();
  }

  /** Rebuild from the DOM (call after injecting new content). */
  refresh() {
    const root = resolveTarget(this, this.target);
    const levels = parseLevels(this.levels);
    if (root) {
      this.list = collectHeadings(root, levels);
      this.mo?.disconnect();
      this.mo = new MutationObserver(() => {
        const next = collectHeadings(root, levels);
        const same =
          next.length === this.list.length &&
          next.every(
            (h, i) => h.id === this.list[i].id && h.text === this.list[i].text,
          );
        if (!same) this.list = next;
      });
      this.mo.observe(root, {
        childList: true,
        subtree: true,
        characterData: true,
      });
    } else {
      this.list = this.manual();
    }
    this.spy();
  }

  private manual(): HeadingInfo[] {
    let raw: unknown = this.items;
    if (typeof raw === "string") {
      const s = raw.trim();
      if (s.startsWith("[")) {
        try {
          raw = JSON.parse(s);
        } catch {
          raw = [];
        }
      } else
        raw = s
          ? s
              .split("|")
              .map((x) => x.trim())
              .filter(Boolean)
          : [];
    }
    if (!Array.isArray(raw)) return [];
    const doc = this.getRootNode() as Document | ShadowRoot;
    return raw.flatMap((entry) => {
      const e =
        typeof entry === "string"
          ? { label: entry }
          : (entry as Record<string, unknown>);
      const text = String(e?.label ?? e?.title ?? "").trim();
      if (!text) return [];
      const id = String(e.id ?? "") || slugify(text);
      const level = Math.min(6, Math.max(1, Number(e.level) || 2));
      const el = (doc.getElementById?.(id) ??
        document.getElementById(id)) as HTMLElement | null;
      return [{ id, text, level, el }];
    });
  }

  private spy() {
    const id = activeHeadingId(this.list, this.offset);
    if (id !== this.current) {
      this.current = id;
      if (this.collapsible)
        this.open = new Set([
          ...this.open,
          ...(ancestors(buildTree(this.list), id) ?? []),
        ]);
      const h = this.list.find((x) => x.id === id);
      if (h) emitValueEvent(this, "strata-change", { id: h.id, text: h.text });
    }
    if (this.progress) this.measureProgress();
  }

  /**
   * Reading progress for the same scroll pass: fraction of the target
   * scrolled past the reading line, falling back to the section index for
   * manual lists without a measurable target.
   */
  private measureProgress() {
    const root = resolveTarget(this, this.target);
    let p = 0;
    if (root) {
      const r = root.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      p = (vh * 0.9 - r.top) / Math.max(1, r.height);
    } else if (this.list.length) {
      const idx = this.list.findIndex((h) => h.id === this.current);
      p = idx < 0 ? 0 : (idx + 1) / this.list.length;
    }
    this.pct = Math.min(1, Math.max(0, p));
  }

  private go(event: Event, h: HeadingInfo) {
    if (!h.el) return;
    event.preventDefault();
    scrollToElement(h.el, this.offset - 8);
    try {
      history.replaceState(null, "", `#${h.id}`);
    } catch {
      /* sandboxed frame */
    }
    if (!h.el.hasAttribute("tabindex")) h.el.setAttribute("tabindex", "-1");
    h.el.focus?.({ preventScroll: true });
    this.current = h.id;
  }

  private toggle(id: string) {
    const next = new Set(this.open);
    next.has(id) ? next.delete(id) : next.add(id);
    this.open = next;
  }

  private node(n: TocNode): TemplateResult {
    const expanded = !this.collapsible || this.open.has(n.h.id);
    const href = safeHref(`#${n.h.id}`);
    const subId = `${this.uid}-sub-${String(n.h.id).replace(/[^\w-]/g, "_")}`;
    const showNum = this.numbered && !n.preNumbered;
    return html`<li>
      <div class="row">
        ${
          this.collapsible && n.children.length
            ? html`<button
                type="button"
                class="toggle"
                aria-label=${`${this.expandLabel}: ${n.h.text}`}
                aria-expanded=${String(expanded)}
                aria-controls=${subId}
                @click=${() => this.toggle(n.h.id)}
              >
                <iconify-icon icon="carbon:chevron-down"></iconify-icon>
              </button>`
            : this.collapsible
              ? html`<span class="toggle" aria-hidden="true"></span>`
              : nothing
        }
        <a
          href=${href}
          aria-current=${this.current === n.h.id ? "location" : nothing}
          @click=${(e: Event) => this.go(e, n.h)}
        >
          ${showNum ? html`<span class="num">${n.num}</span>` : nothing}
          <span>${n.h.text}</span>
        </a>
      </div>
      ${
        n.children.length
          ? html`<ol id=${subId} ?hidden=${!expanded}>
              ${n.children.map((c) => this.node(c))}
            </ol>`
          : nothing
      }
    </li>`;
  }

  private rail() {
    return html`<ol class="rail">
      ${flatten(buildTree(this.list)).map(({ n, depth }) => {
        // Depth is clamped so the deepest tick (left 33px + 20px) stays
        // inside the narrow rail.
        const d = Math.min(depth, 3);
        return html`<li>
          <a
            href=${safeHref(`#${n.h.id}`)}
            title=${n.h.text}
            aria-label=${n.h.text}
            style=${`--_d:${d}`}
            aria-current=${this.current === n.h.id ? "location" : nothing}
            @click=${(e: Event) => this.go(e, n.h)}
          ></a>
        </li>`;
      })}
    </ol>`;
  }

  render() {
    if (!this.list.length)
      return html`<nav
        aria-label=${this.label || this.t("control.toc")}
      ></nav>`;
    return html`<nav aria-label=${this.label || this.t("control.toc")}>
      ${
        this.heading && this.variant !== "rail"
          ? html`<p class="title">${this.heading || this.t("control.toc")}</p>`
          : nothing
      }
      ${
        this.progress && this.variant !== "rail"
          ? html`<div
              class="progress"
              role="progressbar"
              aria-valuemin="0"
              aria-valuemax="100"
              aria-valuenow=${Math.round(this.pct * 100)}
            >
              <i style="width:${Math.round(this.pct * 1000) / 10}%"></i>
            </div>`
          : nothing
      }
      ${
        this.variant === "rail"
          ? this.rail()
          : html`<ol>
              ${buildTree(this.list).map((n) => this.node(n))}
            </ol>`
      }
    </nav>`;
  }
}

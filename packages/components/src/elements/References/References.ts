import { css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import "../SectionHeader/SectionHeader.js";
import {
  CITE_EVENT,
  citeOrder,
  listCites,
  type CiteLike,
} from "../../utils/cites.js";
import { safeHref } from "../../utils/items.js";
import { prefersReducedMotion } from "../../utils/headings.js";

export interface Entry {
  id: string;
  nodes?: Node[];
  text: string;
  href?: string;
  author?: string;
  year?: string;
  title?: string;
  venue?: string;
  kind?: string;
  description?: string;
}

/**
 * Numbered reference list. Entries come from `items`
 * (`[{id,label,href}]`) or from child `<li id="…">` elements (their rich
 * content is cloned, so links and emphasis survive). Entries are numbered in
 * order of first `<strata-cite>`, and each gets back-links to its citations.
 */
@customElement("strata-references")
export class StrataReferences extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      /* Numbering lives in its own grid column, not ::marker: outside
         markers overflow the ol's left padding and get clipped by card
         stages. The fixed track fits multi-digit numbers and right-aligns
         them so the gap to the entry stays uniform. */
      ol {
        margin: 12px 0 0;
        padding: 0;
        list-style: none;
        font: var(--strata-type-reading-small) var(--strata-font-serif);
      }
      li {
        display: grid;
        grid-template-columns: var(--strata-space-12) minmax(0, 1fr);
        column-gap: var(--strata-space-3);
        align-items: start;
        padding: 4px 6px;
        margin: 0 0 2px;
        border-radius: var(--strata-radius-small);
      }
      .num {
        font: var(--strata-type-numeric-small) var(--strata-font-mono);
        color: var(--strata-color-text-secondary);
        text-align: end;
      }
      li[data-hit] {
        background: var(--strata-color-surface-selected);
      }
      li:focus-visible,
      a:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 1px;
      }
      .back {
        margin-inline-end: 6px;
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-small) var(--strata-font-sans);
        white-space: nowrap;
      }
      .back a {
        color: inherit;
        text-decoration: none;
      }
      .back a:hover {
        text-decoration: underline;
      }
      .src {
        color: var(--strata-color-text-primary);
      }
      .ve {
        color: var(--strata-color-text-secondary);
      }
    `,
  ];
  @property({ type: String }) heading = "";
  @property() items: string | unknown[] = "";
  @state() private slotted: Entry[] = [];
  @state() private hit = "";
  private renumber = () => this.requestUpdate();

  connectedCallback() {
    super.connectedCallback();
    window.addEventListener(CITE_EVENT, this.renumber);
    this.readSlot();
  }

  disconnectedCallback() {
    window.removeEventListener(CITE_EVENT, this.renumber);
    super.disconnectedCallback();
  }

  private readSlot() {
    const lis = Array.from(
      this.querySelectorAll<HTMLElement>(
        ":scope > li, :scope > ol > li, :scope > ul > li",
      ),
    );
    this.slotted = lis.map((li, i) => ({
      id: li.id || `ref-${i + 1}`,
      text: (li.textContent ?? "").trim(),
      nodes: Array.from(li.childNodes).map((n) => n.cloneNode(true)),
    }));
  }

  private entries(): Entry[] {
    let raw: unknown = this.items;
    if (typeof raw === "string" && raw.trim().startsWith("[")) {
      try {
        raw = JSON.parse(raw);
      } catch {
        raw = [];
      }
    } else if (typeof raw === "string") {
      raw = raw
        .split("|")
        .map((s) => s.trim())
        .filter(Boolean);
    }
    const given: Entry[] = Array.isArray(raw)
      ? raw.flatMap((e, i) => {
          const o =
            typeof e === "string"
              ? { label: e }
              : (e as Record<string, unknown>);
          const author = o.author ? String(o.author) : undefined;
          const year =
            (o.year ?? o.date) ? String(o.year ?? o.date) : undefined;
          const title = o.title ? String(o.title) : undefined;
          const venue =
            (o.venue ?? o.publication ?? o.publisher)
              ? String(o.venue ?? o.publication ?? o.publisher)
              : undefined;
          const who = [author, year ? `(${year})` : ""]
            .filter(Boolean)
            .join(" ");
          const text =
            String(o?.label ?? o?.text ?? "").trim() ||
            (title
              ? `${who ? `${who}. ` : ""}${title}${venue ? `. ${venue}` : ""}`
              : "");
          if (!text) return [];
          return [
            {
              id: String(o.id ?? `ref-${i + 1}`),
              text,
              href: safeHref(o.href ?? o.url),
              author,
              year,
              title,
              venue,
              kind: o.kind ? String(o.kind) : undefined,
              description: o.description ? String(o.description) : undefined,
            },
          ];
        })
      : [];
    const all = [...given, ...this.slotted];
    const order = citeOrder(this.getRootNode());
    const rank = (id: string) => {
      const i = order.indexOf(id);
      return i < 0 ? order.length : i;
    };
    return all
      .map((e, i) => ({ e, i }))
      .sort((a, b) => rank(a.e.id) - rank(b.e.id) || a.i - b.i)
      .map((x) => x.e);
  }

  /** Plain text of an entry (used for cite tooltips). */
  textFor(id: string): string {
    return this.entries().find((e) => e.id === id)?.text ?? "";
  }

  /** Full entry record — cite markers use it for author-date and preview. */
  entryFor(id: string): Entry | undefined {
    return this.entries().find((e) => e.id === id);
  }

  /** Scroll to and highlight an entry. Returns false if it does not exist. */
  reveal(id: string): boolean {
    const li = Array.from(
      this.renderRoot.querySelectorAll<HTMLElement>("li[data-ref]"),
    ).find((x) => x.dataset.ref === id);
    if (!li) return false;
    li.scrollIntoView?.({
      block: "center",
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
    li.focus?.({ preventScroll: true });
    this.hit = id;
    setTimeout(() => (this.hit === id ? (this.hit = "") : null), 2500);
    return true;
  }

  private back(c: CiteLike, e: Event) {
    e.preventDefault();
    c.scrollIntoView?.({
      block: "center",
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
    (c as CiteLike & { focusLink?: () => void }).focusLink?.();
  }

  /**
   * Bibliographic line: when the entry carries structured metadata
   * (author/year/title/venue) it renders as `Author (Year). Title. Venue.`
   * with the title in italic — the plain `text` label stays the fallback
   * for tooltip/preview resolution.
   */
  private entryBody(e: Entry) {
    const body = e.title ? this.structuredLine(e) : e.text;
    return e.href ? html`<a href=${e.href}>${body}</a>` : body;
  }

  private structuredLine(e: Entry) {
    const who = e.author
      ? `${e.author}${e.year ? ` (${e.year})` : ""}`
      : e.year
        ? `(${e.year})`
        : "";
    return html`${who ? html`${who}. ` : nothing}<em>${e.title}</em>${
      e.venue ? html`. <span class="ve">${e.venue}</span>` : nothing
    }`;
  }

  private backlinks(id: string) {
    const cites = listCites(this.getRootNode()).filter((c) =>
      c.citeRefs?.length ? c.citeRefs.includes(id) : c.ref === id,
    );
    if (!cites.length) return nothing;
    return html`<span class="back">
      <iconify-icon icon="carbon:arrow-up" aria-hidden="true"></iconify-icon>
      ${cites.map((c, i) => {
        const letter = String.fromCharCode(97 + (i % 26));
        const label =
          cites.length > 1
            ? this.t("editorial.backToCitation", { letter })
            : this.t("editorial.backToText");
        return html`<a
            href=${`#${c.id}`}
            aria-label=${label}
            @click=${(e: Event) => this.back(c, e)}
            >${cites.length > 1 ? letter : ""}</a
          >${" "}`;
      })}
    </span>`;
  }

  render() {
    const entries = this.entries();
    return html`<section
      aria-label=${this.heading || this.t("editorial.references")}
    >
      <strata-section-header
        heading=${this.heading || this.t("editorial.references")}
        size="small"
      ></strata-section-header>
      <ol>
        ${entries.map(
          (e, i) =>
            html`<li
              data-ref=${e.id}
              tabindex="-1"
              ?data-hit=${this.hit === e.id}
            >
              <span class="num" aria-hidden="true">${i + 1}.</span>
              <span class="entry"
                >${this.backlinks(e.id)}<span class="src"
                  >${e.nodes ?? this.entryBody(e)}</span
                ></span
              >
            </li>`,
        )}
      </ol>
      <slot hidden @slotchange=${() => this.readSlot()}></slot>
    </section>`;
  }
}

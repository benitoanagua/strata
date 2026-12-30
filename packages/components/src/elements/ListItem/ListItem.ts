import { css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { focusRingStyles } from "../../utils/interaction-styles.js";
import { safeHref } from "../../utils/items.js";

/**
 * One row of a `strata-list`: a flexible composition of four independent
 * regions — `leading`, `content` (title/description/meta or any custom
 * markup), `trailing` and `actions`.
 *
 * ```html
 * <strata-list-item href="/docs/guide">
 *   <iconify-icon slot="leading" icon="carbon:document"></iconify-icon>
 *   <span slot="title">Guía de fiscalización</span>
 *   <span slot="description">Ana Beltrán · 19 diciembre</span>
 *   <strata-badge slot="trailing" tone="success" label="Publicado"></strata-badge>
 *   <strata-icon-button slot="actions" icon="carbon:menu" label="Acciones"></strata-icon-button>
 * </strata-list-item>
 * ```
 *
 * `title`, `description` and `meta` are optional and can be set either as
 * properties (rendered as fallback content) or as named slots, which take
 * precedence. `href` turns the content region into a real link; `disabled`
 * suppresses it, and `selected` marks the current row (`aria-current`).
 * `title` is content, not a tooltip: the attribute is consumed on connect
 * and removed so the browser never shows a redundant native tooltip.
 *
 * The `actions` region is laid out outside the link, so action controls
 * (buttons, menus) never trigger row navigation. Inside an ordered
 * `strata-list` the row exposes `aria-posinset`/`aria-setsize` and a
 * visual ordinal via the `--_ordinal` custom property, rendered in a
 * reserved gutter aligned with the first content line.
 */
@customElement("strata-list-item")
export class StrataListItem extends StrataElement {
  static styles = [
    strataComponentStyles,
    focusRingStyles,
    css`
      :host {
        display: block;
        /* A row always spans its container. The explicit width also keeps
           the host definite in shrink-to-fit contexts (flex items, floats),
           where inline-size containment below would otherwise collapse the
           intrinsic size to zero. */
        width: 100%;
        min-width: 0;
        /* The item is its own query container, so the @container rules
           below answer to the space this row actually gets — including
           inside multi-column lists, where cells are narrower than the
           list itself. */
        container-type: inline-size;
      }
      .row {
        display: flex;
        align-items: center;
        gap: var(--strata-space-3);
        min-width: 0;
        padding: var(--_item-padding, var(--strata-space-3))
          var(--_item-padding-x, var(--strata-space-3));
        border-radius: var(--strata-radius-small);
        transition: background-color var(--strata-motion-fast)
          var(--strata-ease-standard);
      }
      .region {
        display: flex;
        align-items: center;
        justify-content: center;
        flex: none;
        min-width: 0;
        color: var(--strata-color-text-secondary);
      }
      .region[hidden] {
        display: none;
      }
      .region.leading ::slotted([slot="leading"]) {
        max-width: 2.5rem;
        max-height: 2.5rem;
      }
      ::slotted([slot="trailing"]),
      ::slotted([slot="actions"]) {
        flex: none;
      }
      .content,
      .link {
        flex: 1 1 auto;
        min-width: 0;
      }
      .content {
        position: relative;
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--strata-space-1);
        overflow-wrap: break-word;
        font: var(--strata-type-body-medium) var(--strata-font-serif);
        color: var(--strata-color-text-primary);
      }
      /* Ordered rows reserve a gutter via left padding; the marker is
         absolutely positioned into it so it shares the first line with
         the leading content and wrapped lines keep the text alignment.
         (Slotted nodes are display:contents grid items, so a grid-column
         rule on the slots cannot place them — padding is robust.) */
      :host([data-ordered]) .content {
        padding-inline-start: calc(3ch + var(--strata-space-3));
      }
      :host([data-ordered]) .content::before {
        content: var(--_ordinal, none);
        position: absolute;
        inset-inline-start: 0;
        top: 0;
        width: 3ch;
        font: var(--strata-type-label-medium) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
        text-align: end;
      }
      .link {
        display: block;
        color: inherit;
        text-decoration: none;
        border-radius: var(--strata-radius-small);
      }
      strong {
        color: var(--strata-color-text-primary);
        font: var(--strata-type-title-small) var(--strata-font-sans);
      }
      .description {
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-reading-small) var(--strata-font-serif);
      }
      .meta {
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-medium) var(--strata-font-sans);
      }
      /* Named-slot content gets the same editorial treatment as the
         property fallbacks above. */
      ::slotted([slot="title"]) {
        color: var(--strata-color-text-primary);
        font: var(--strata-type-title-small) var(--strata-font-sans);
      }
      ::slotted([slot="description"]) {
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-reading-small) var(--strata-font-serif);
      }
      ::slotted([slot="meta"]) {
        color: var(--strata-color-text-secondary);
        font: var(--strata-type-label-medium) var(--strata-font-sans);
      }
      .link:hover ::slotted([slot="title"]),
      .link:hover strong {
        text-decoration: underline;
        text-underline-offset: 3px;
      }
      /* Interactive surface: hover/active only exist on real links, so
         informational rows stay quiet. selected is a persistent surface
         and wins over any transient state. */
      :host([href]:not([href=""]):not([disabled]):not([selected])) .row:hover {
        background: var(--strata-color-surface-hover);
      }
      :host([href]:not([href=""]):not([disabled]):not([selected]))
        .row:has(> .link:active) {
        background: var(--strata-color-surface-selected);
      }
      :host([selected]) .row {
        background: var(--strata-color-surface-selected);
      }
      /* Keyboard focus rings the whole row instead of just the link box. */
      .row:has(> .link:focus-visible) {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: -2px;
      }
      .link:focus-visible {
        outline: none;
      }
      :host([disabled]) .content,
      :host([disabled]) ::slotted([slot="title"]),
      :host([disabled]) ::slotted([slot="description"]),
      :host([disabled]) ::slotted([slot="meta"]) {
        color: var(
          --strata-color-text-disabled,
          var(--strata-color-text-secondary)
        );
      }
      @container (max-width: 28rem) {
        .row {
          gap: var(--strata-space-2);
        }
      }
      /* Narrow rows: content keeps a readable basis and trailing/actions
         wrap to a second line instead of crushing the text column.
         Leading stays on the first line with the content; the wrapped
         regions right-align via auto margins. */
      @container (max-width: 24rem) {
        .row {
          flex-wrap: wrap;
          row-gap: var(--strata-space-2);
        }
        .content,
        .link {
          flex-basis: 11rem;
        }
        .region.trailing {
          margin-inline-start: auto;
        }
        .region.actions {
          margin-inline-start: var(--strata-space-2);
        }
        .row:not(:has(> .region.trailing:not([hidden]))) > .region.actions {
          margin-inline-start: auto;
        }
      }
    `,
  ];
  @property({ type: String }) title = "";
  @property({ type: String }) description = "";
  @property({ type: String }) meta = "";
  @property({ type: String, reflect: true }) href = "";
  /** Optional search term wrapped in <mark> inside title/description (text only). */
  @property({ type: String }) highlight = "";
  @property({ type: Boolean, reflect: true }) disabled = false;
  @property({ type: Boolean, reflect: true }) selected = false;
  @state() private regions = {
    leading: false,
    trailing: false,
    actions: false,
  };

  override connectedCallback() {
    super.connectedCallback();
    // Removing the attribute fires attributeChangedCallback, which would
    // reset the property; restore it immediately so only the attribute —
    // and therefore the native tooltip — goes away.
    if (this.hasAttribute("title")) {
      const title = this.title;
      this.removeAttribute("title");
      this.title = title;
    }
  }

  private mark(text: string): unknown {
    const term = this.highlight.trim();
    if (!term || !text) return text;
    const i = text.toLowerCase().indexOf(term.toLowerCase());
    if (i < 0) return text;
    return [
      text.slice(0, i),
      html`<mark>${text.slice(i, i + term.length)}</mark>`,
      text.slice(i + term.length),
    ];
  }

  private hasAssignedContent(slot: HTMLSlotElement): boolean {
    return slot
      .assignedNodes({ flatten: true })
      .some(
        (node) =>
          node.nodeType === Node.ELEMENT_NODE ||
          (node.nodeType === Node.TEXT_NODE && !!node.textContent?.trim()),
      );
  }

  private trackRegion = (event: Event) => {
    const slot = event.target as HTMLSlotElement;
    const name = slot.getAttribute("name") as keyof typeof this.regions;
    if (!(name in this.regions)) return;
    const has = this.hasAssignedContent(slot);
    if (this.regions[name] !== has) {
      this.regions = { ...this.regions, [name]: has };
    }
  };

  /**
   * Recompute ordinal and list position among `strata-list-item` siblings.
   * Called by `strata-list` whenever its slot changes; also runs on every
   * item update so standalone items stay consistent.
   */
  reindex() {
    const parent = this.parentElement;
    const isListChild = parent?.tagName === "STRATA-LIST";
    const items = isListChild
      ? [...parent.children].filter(
          (child) => child.tagName === "STRATA-LIST-ITEM",
        )
      : [];
    const index = items.indexOf(this);
    const isOrdered =
      isListChild && index >= 0 && parent.hasAttribute("ordered");
    this.toggleAttribute("data-ordered", isOrdered);
    if (isOrdered) {
      this.style.setProperty("--_ordinal", `"${index + 1}."`);
    } else {
      this.style.removeProperty("--_ordinal");
    }
    const row = this.renderRoot?.querySelector(".row");
    if (isListChild && index >= 0) {
      row?.setAttribute("aria-posinset", String(index + 1));
      row?.setAttribute("aria-setsize", String(items.length));
    } else {
      row?.removeAttribute("aria-posinset");
      row?.removeAttribute("aria-setsize");
    }
  }

  protected override updated() {
    this.reindex();
  }

  focus() {
    this.renderRoot.querySelector<HTMLElement>(".link")?.focus();
  }

  render() {
    const content = html`<div class="content">
      <slot name="title"
        >${
          this.title ? html`<strong>${this.mark(this.title)}</strong>` : nothing
        }</slot
      >
      <slot name="description"
        >${
          this.description
            ? html`<span class="description"
                >${this.mark(this.description)}</span
              >`
            : nothing
        }</slot
      >
      <slot name="meta"
        >${this.meta ? html`<span class="meta">${this.meta}</span>` : nothing}</slot
      >
      <slot></slot>
    </div>`;
    const href = this.disabled ? "" : safeHref(this.href);
    const body = href
      ? html`<a class="link" href=${href}>${content}</a>`
      : content;
    return html`<div
      class="row"
      role="listitem"
      aria-current=${this.selected ? "true" : nothing}
    >
      <span class="region leading" ?hidden=${!this.regions.leading}
        ><slot name="leading" @slotchange=${this.trackRegion}></slot
      ></span>
      ${body}
      <span class="region trailing" ?hidden=${!this.regions.trailing}
        ><slot name="trailing" @slotchange=${this.trackRegion}></slot
      ></span>
      <span class="region actions" ?hidden=${!this.regions.actions}
        ><slot name="actions" @slotchange=${this.trackRegion}></slot
      ></span>
    </div>`;
  }
}

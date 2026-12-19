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
 *
 * The `actions` region is laid out outside the link, so action controls
 * (buttons, menus) never trigger row navigation. Inside an ordered
 * `strata-list` the row exposes `aria-posinset`/`aria-setsize` and a
 * visual ordinal via the `--_ordinal` custom property.
 */
@customElement("strata-list-item")
export class StrataListItem extends StrataElement {
  static styles = [
    strataComponentStyles,
    focusRingStyles,
    css`
      :host {
        display: block;
        min-width: 0;
      }
      .row {
        display: flex;
        align-items: center;
        gap: var(--strata-space-3);
        min-width: 0;
        padding: var(--_item-padding, var(--strata-space-3)) 0;
        border-radius: var(--strata-radius-small);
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
        display: grid;
        gap: var(--strata-space-1);
        overflow-wrap: break-word;
        font: var(--strata-type-body-medium) var(--strata-font-serif);
        color: var(--strata-color-text-primary);
      }
      /* Ordered lists: strata-list writes --_ordinal on each item; the
         pseudo box only exists while the property carries a value. */
      .content::before {
        content: var(--_ordinal, none);
        font: var(--strata-type-label-medium) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
      }
      .link {
        display: block;
        color: inherit;
        text-decoration: none;
        border-radius: var(--strata-radius-small);
      }
      strong {
        color: var(--strata-color-text-primary);
        font: var(--strata-type-label-medium) var(--strata-font-sans);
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
        font: var(--strata-type-label-medium) var(--strata-font-sans);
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
      :host([href]:not([disabled])) .row:hover {
        background: var(--strata-color-surface-hover);
      }
      :host([selected]) .row {
        background: var(--strata-color-surface-selected);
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
    if (isListChild && index >= 0 && parent.hasAttribute("ordered")) {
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

import { css, html, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

type GalleryMedia = HTMLImageElement | HTMLVideoElement;

/** Masonry media gallery with an accessible image/video lightbox. */
@customElement("strata-gallery")
export class StrataGallery extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      .grid { column-count: var(--_cols, 3); column-gap: var(--strata-space-4); }
      ::slotted(figure) { display:inline-block; width:100%; break-inside: avoid; margin: 0 0 var(--strata-space-4); cursor: zoom-in; }
      ::slotted(img), ::slotted(video) { cursor: zoom-in; }
      ::slotted(img), ::slotted(video) {
        display: block; width: 100%; max-width: 100%; height: auto;
      }
      dialog {
        width: min(96vw, 1100px); max-height: 94vh; padding: var(--strata-space-3);
        border: var(--strata-border-medium) solid var(--strata-color-border-strong);
        border-radius: var(--strata-radius-small);
        background: var(--strata-color-surface-page); color: var(--strata-color-text-primary);
      }
      dialog::backdrop { background: var(--strata-color-black); opacity: .82; }
      .stage { display: grid; grid-template-columns: auto minmax(0,1fr) auto; align-items: center; gap: var(--strata-space-2); }
      .stage img, .stage video { display: block; max-width: 100%; max-height: 78vh; margin: 0 auto; }
      .caption { margin: var(--strata-space-3) 0 0; text-align: center; color: var(--strata-color-text-secondary); font: var(--strata-type-reading-small) var(--strata-font-serif); }
      .bar { display: flex; justify-content: space-between; align-items: center; }
      button { display: inline-grid; place-items: center; min-width: 2.25rem; min-height: 2.25rem; border: 0; border-radius: var(--strata-radius-small); background: transparent; color: inherit; cursor: pointer; }
      button:hover { background: var(--strata-color-surface-hover); }
      button:focus-visible { outline: 2px solid var(--strata-color-focus-ring); outline-offset: 2px; }
      .counter { font: var(--strata-type-numeric-small) var(--strata-font-mono); }
      @container (max-width: 36rem) { .grid { column-count: min(var(--_cols, 3), 2); } }
      @media (max-width: 640px) { .grid { column-count: min(var(--_cols, 3), 2); } }
      @media (prefers-reduced-motion: reduce) { * { scroll-behavior: auto !important; } }
    `,
  ];
  @property({ type: Number }) columns = 3;
  @property({ type: Boolean }) lightbox = true;
  @property({ type: String }) label = "Gallery";
  @property({ type: Boolean, attribute: "show-counter" }) showCounter = true;
  @state() private index = -1;
  private previouslyFocused: HTMLElement | null = null;

  private onSlotChange = () => {\n    this.items().forEach((item) => {\n      if (item.matches("figure, img, video") && !item.hasAttribute("tabindex")) item.tabIndex = 0;\n      if (item.matches("figure, img, video") && !item.hasAttribute("role")) item.setAttribute("role", "button");\n    });\n    this.requestUpdate();\n  };\n\n  private items(): HTMLElement[] {
    const slot = this.renderRoot.querySelector("slot");
    return (slot?.assignedElements({ flatten: true }) ?? []) as HTMLElement[];
  }

  private media(item?: HTMLElement): GalleryMedia | undefined {
    return item?.querySelector("img, video") as GalleryMedia | null ?? undefined;
  }

  private open(event: Event) {
    if (!this.lightbox) return;
    const path = event.composedPath();
    const items = this.items();
    const hit = items.findIndex((item) => path.includes(item) || item.contains(event.target as Node));
    if (hit < 0 || !this.media(items[hit])) return;
    this.index = hit;
    this.previouslyFocused = document.activeElement as HTMLElement;
    this.updateComplete.then(() => {
      const dialog = this.renderRoot.querySelector("dialog");
      if (dialog && !dialog.open) {
        if (typeof dialog.showModal === "function") dialog.showModal();
        else dialog.setAttribute("open", "");
      }
      this.renderRoot.querySelector<HTMLButtonElement>(".close")?.focus();
    });
  }

  private close = () => {
    const dialog = this.renderRoot.querySelector("dialog");
    if (dialog?.open && typeof dialog.close === "function") dialog.close();
    else dialog?.removeAttribute("open");
    this.index = -1;
    this.updateComplete.then(() => this.previouslyFocused?.focus());
  };

  private step = (direction: 1 | -1) => {
    const count = this.items().length;
    if (count) this.index = (this.index + direction + count) % count;
  };

  private onKey = (event: KeyboardEvent) => {
    if (event.key === "ArrowRight") { event.preventDefault(); this.step(1); }
    else if (event.key === "ArrowLeft") { event.preventDefault(); this.step(-1); }
  };

  private renderMedia(media?: GalleryMedia) {
    if (!media) return nothing;
    if (media instanceof HTMLVideoElement) {
      return html`<video src=${media.currentSrc || media.src} poster=${media.poster || nothing} controls autoplay playsinline aria-label=${media.getAttribute("aria-label") || "Gallery video"}></video>`;
    }
    return html`<img src=${media.currentSrc || media.src} alt=${media.alt} />`;
  }

  render() {
    const items = this.items();
    const current = items[this.index];
    const media = this.media(current);
    const caption = current?.querySelector("figcaption")?.textContent?.trim() ?? "";
    const columns = Math.min(6, Math.max(1, Number(this.columns) || 3));
    return html`
      <div class="grid" style=${`--_cols:${columns}`} role="group" aria-label=${this.label} @click=${this.open}>
        <slot @slotchange=${() => this.requestUpdate()}></slot>
      </div>
      ${this.lightbox ? html`
        <dialog aria-label=${this.label} @close=${() => { this.index = -1; }} @keydown=${this.onKey}>
          <div class="bar">
            ${this.showCounter ? html`<span class="counter">${this.index + 1} / ${items.length}</span>` : nothing}
            <button class="close" type="button" aria-label="Close gallery" @click=${this.close}><iconify-icon icon="carbon:close"></iconify-icon></button>
          </div>
          <div class="stage">
            <button type="button" aria-label="Previous media" @click=${() => this.step(-1)}><iconify-icon icon="carbon:chevron-left"></iconify-icon></button>
            ${this.renderMedia(media)}
            <button type="button" aria-label="Next media" @click=${() => this.step(1)}><iconify-icon icon="carbon:chevron-right"></iconify-icon></button>
          </div>
          ${caption ? html`<p class="caption">${caption}</p>` : nothing}
        </dialog>` : nothing}
    `;
  }
}

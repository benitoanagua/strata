import { css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

/**
 * Editorial reading layout: start aside for TOC/context, default slot for the
 * article, and end aside for sources/related content. Empty asides collapse;
 * narrow screens prioritize the article before contextual rails.
 */
@customElement("strata-page-layout")
export class StrataPageLayout extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: block;
        min-width: 0;
      }
      .layout {
        display: grid;
        align-items: start;
        gap: clamp(24px, 3vw, 40px);
        grid-template-columns: minmax(0, 1fr);
      }
      .main {
        order: -1;
        min-width: 0;
        width: 100%;
        max-width: var(--strata-editorial-measure, 68ch);
        margin-inline: auto;
      }
      .start:not([data-filled]),
      .end:not([data-filled]) {
        display: none;
      }
      .start,
      .end {
        min-width: 0;
      }
      @media (min-width: 900px) {
        .layout[data-start]:not([data-end]) {
          grid-template-columns:
            minmax(160px, var(--strata-layout-start, 220px))
            minmax(0, 1fr);
        }
        .layout[data-end]:not([data-start]) {
          grid-template-columns: minmax(0, 1fr) minmax(
              180px,
              var(--strata-layout-end, 260px)
            );
        }
        .main {
          order: 0;
        }
        .layout[data-start][data-end] .main {
          order: -1;
        }
      }
      @media (min-width: 1200px) {
        .layout[data-start][data-end] {
          grid-template-columns:
            minmax(160px, var(--strata-layout-start, 220px))
            minmax(0, 1fr) minmax(180px, var(--strata-layout-end, 260px));
        }
        .layout[data-start][data-end] .main {
          order: 0;
        }
        :host([sticky]) .start,
        :host([sticky]) .end {
          position: sticky;
          top: var(--strata-layout-sticky-offset, 16px);
          align-self: start;
          max-height: calc(
            100vh - var(--strata-layout-sticky-offset, 16px) - 16px
          );
          overflow: auto;
        }
      }
    `,
  ];
  @property({ type: Boolean, reflect: true }) sticky = false;
  @state() private hasStart = false;
  @state() private hasEnd = false;

  private track(name: "hasStart" | "hasEnd") {
    return (event: Event) => {
      this[name] = (event.target as HTMLSlotElement)
        .assignedNodes()
        .some(
          (node) =>
            node.nodeType === Node.ELEMENT_NODE ||
            Boolean(node.textContent?.trim()),
        );
    };
  }

  render() {
    return html`<div
      class="layout"
      ?data-start=${this.hasStart}
      ?data-end=${this.hasEnd}
    >
      <aside
        class="start"
        ?data-filled=${this.hasStart}
        aria-label=${this.t("layout.contents")}
      >
        <slot name="aside-start" @slotchange=${this.track("hasStart")}></slot>
      </aside>
      <div class="main"><slot></slot></div>
      <aside
        class="end"
        ?data-filled=${this.hasEnd}
        aria-label=${this.t("layout.related")}
      >
        <slot name="aside-end" @slotchange=${this.track("hasEnd")}></slot>
      </aside>
    </div>`;
  }
}

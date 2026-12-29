import { css, html } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";

/**
 * Editorial reading layout: start aside for TOC/context, default slot for the
 * article, and end aside for sources/related content. Empty asides collapse.
 *
 * Distribution is driven by CONTAINER queries, not the viewport: the wrapper
 * is an inline-size query container, so the layout responds to the space it
 * actually gets inside cards, panels or app shells. Three levels:
 *
 * - Compact (< 48rem): one column, article first, rails stacked after it.
 * - Reading (>= 48rem): article plus one contextual rail; a second aside is
 *   presented as a section after the article.
 * - Editorial (>= 70rem): start rail · article · end rail.
 *
 * Thresholds derive from real measures, not viewport guesses: the reading
 * measure token is 560px and the functional rail floors are ~200/260px, so
 * 768px is the narrowest container that still gives the article ~516px next
 * to a rail, and 1120px fits 560px of text plus both rails and gaps.
 * `@container` cannot style its own container, hence the `.page-layout`
 * wrapper; browsers without container-query support get the compact layout.
 *
 * Visual order on compact screens is deliberately article → start → end
 * (the article is the priority); the DOM order stays start → main → end so
 * assistive tech gets a coherent navigation-first reading order.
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
      .page-layout {
        container-type: inline-size;
        container-name: strata-page-layout;
      }
      .layout {
        display: grid;
        align-items: start;
        gap: var(--strata-space-6) var(--strata-space-8);
        grid-template-columns: minmax(0, 1fr);
        /* Compact: article first, then the rails in DOM order. Areas are
           declared per aside combination so empty regions leave no row gap. */
        grid-template-areas: "main";
      }
      .layout[data-start]:not([data-end]) {
        grid-template-areas: "main" "start";
      }
      .layout[data-end]:not([data-start]) {
        grid-template-areas: "main" "end";
      }
      .layout[data-start][data-end] {
        grid-template-areas: "main" "start" "end";
      }
      .main {
        grid-area: main;
        min-width: 0;
        width: 100%;
        max-width: var(--strata-editorial-measure, 68ch);
        margin-inline: auto;
      }
      .start {
        grid-area: start;
      }
      .end {
        grid-area: end;
      }
      .start:not([data-filled]),
      .end:not([data-filled]) {
        display: none;
      }
      .start,
      .end {
        min-width: 0;
        padding: var(--strata-space-4);
        border: var(--strata-border-small) solid
          var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-large);
      }
      /* A rail hosting strata-sticky must span the full row height: sticky
         positioning is constrained by the containing block, and a
         content-height rail leaves the pinned element no room to travel.
         Opt-in via a DIRECTLY slotted strata-sticky — a wrapper element
         would become the sticky containing block instead. Plain rails keep
         their compact, content-sized card. */
      .layout[data-sticky-start] .start {
        align-self: stretch;
      }
      /* Start rail: quiet tinted surface for navigation/context. */
      .start[data-filled] {
        background: var(--strata-color-surface-subtle);
      }
      /* End rail: context panel reads one step deeper than the article. */
      .end[data-filled] {
        background: var(--strata-color-surface-default);
      }

      /* Reading: room for the article measure plus ONE contextual rail. */
      @container strata-page-layout (min-width: 48rem) {
        .layout[data-start]:not([data-end]) {
          grid-template-columns:
            minmax(180px, var(--strata-layout-start, 220px))
            minmax(0, 1fr);
          grid-template-areas: "start main";
        }
        .layout[data-end]:not([data-start]) {
          grid-template-columns:
            minmax(0, 1fr)
            minmax(200px, var(--strata-layout-end, 260px));
          grid-template-areas: "main end";
        }
        .layout[data-start][data-end] {
          grid-template-columns:
            minmax(180px, var(--strata-layout-start, 220px))
            minmax(0, 1fr);
          /* The start rail keeps the full column height; the end aside is
             presented as a section after the article. */
          grid-template-areas:
            "start main"
            "end   end";
        }
      }

      /* Editorial: three differentiated columns. */
      @container strata-page-layout (min-width: 70rem) {
        .layout[data-start][data-end] {
          grid-template-columns:
            minmax(180px, var(--strata-layout-start, 220px))
            minmax(0, 1fr)
            minmax(200px, var(--strata-layout-end, 280px));
          grid-template-areas: "start main end";
        }
        :host([sticky]) .start,
        :host([sticky]) .end {
          position: sticky;
          top: var(--strata-layout-sticky-offset, 16px);
          max-height: calc(
            100vh - var(--strata-layout-sticky-offset, 16px) - var(
                --strata-space-4
              )
          );
          /* dvh keeps the cap honest inside dynamic browser chrome. */
          max-height: calc(
            100dvh - var(--strata-layout-sticky-offset, 16px) - var(
                --strata-space-4
              )
          );
          overflow: auto;
        }
      }
    `,
  ];
  @property({ type: Boolean, reflect: true }) sticky = false;
  @state() private hasStart = false;
  @state() private hasEnd = false;
  @state() private stickyStart = false;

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

  private trackStickyStart(event: Event) {
    this.stickyStart = (event.target as HTMLSlotElement)
      .assignedNodes()
      .some(
        (node) =>
          node.nodeType === Node.ELEMENT_NODE &&
          (node as Element).tagName === "STRATA-STICKY",
      );
  }

  render() {
    return html`<div class="page-layout">
      <div
        class="layout"
        ?data-start=${this.hasStart}
        ?data-end=${this.hasEnd}
        ?data-sticky-start=${this.stickyStart}
      >
        <aside
          class="start"
          ?data-filled=${this.hasStart}
          aria-label=${this.t("layout.contents")}
        >
          <slot
            name="aside-start"
            @slotchange=${(e: Event) => {
              this.track("hasStart")(e);
              this.trackStickyStart(e);
            }}
          ></slot>
        </aside>
        <div class="main"><slot></slot></div>
        <aside
          class="end"
          ?data-filled=${this.hasEnd}
          aria-label=${this.t("layout.related")}
        >
          <slot name="aside-end" @slotchange=${this.track("hasEnd")}></slot>
        </aside>
      </div>
    </div>`;
  }
}

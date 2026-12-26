import { css, html, nothing } from "lit";
import { customElement, property } from "lit/decorators.js";
import { StrataElement, strataComponentStyles } from "../StrataBase.js";
import { safeHref } from "../../utils/items.js";

/**
 * Single dashboard/summary metric. Numbers render in mono per the editorial
 * law; `href` turns the whole stat into a link (URL sanitized via safeHref).
 * Status is never color alone — `detail` carries the qualifier text.
 */
@customElement("strata-stat")
export class StrataStat extends StrataElement {
  static styles = [
    strataComponentStyles,
    css`
      :host {
        display: block;
        min-width: 0;
      }
      .stat {
        display: grid;
        gap: var(--strata-space-1);
        padding: var(--strata-space-3);
        border: var(--strata-border-small) solid
          var(--strata-color-border-subtle);
        border-radius: var(--strata-radius-small);
        background: var(--strata-color-surface-default);
        color: var(--strata-color-text-primary);
        text-decoration: none;
      }
      a.stat:hover {
        background: var(--strata-color-surface-hover);
      }
      .stat:focus-visible {
        outline: 2px solid var(--strata-color-focus-ring);
        outline-offset: 2px;
      }
      .value {
        font: var(--strata-type-numeric-large) var(--strata-font-mono);
        font-variant-numeric: tabular-nums;
        overflow-wrap: anywhere;
      }
      .label {
        font: var(--strata-type-label-medium) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
      }
      .detail {
        font: var(--strata-type-label-small) var(--strata-font-sans);
        color: var(--strata-color-text-secondary);
      }
    `,
  ];

  @property({ type: String }) label = "";
  @property({ type: String }) value = "";
  @property({ type: String }) detail = "";
  @property({ type: String }) href = "";

  render() {
    const body = html`
      <span class="value">${this.value}</span>
      <span class="label">${this.label}</span>
      ${this.detail ? html`<span class="detail">${this.detail}</span>` : nothing}
    `;
    const href = safeHref(this.href);
    return href
      ? html`<a class="stat" href=${href}>${body}</a>`
      : html`<div class="stat">${body}</div>`;
  }
}

import { LitElement, html, css } from "lit";
import { customElement, property } from "lit/decorators.js";
import { applyHeadingAnchors, parseLevels } from "../../utils/headings.js";
import { strataLangFor, strataT } from "@strata-design-system/core";

/**
 * Reading wrapper: adds the `strata-prose` class to the host so the
 * platform-agnostic prose stylesheet (`@strata-design-system/prose/prose.css`) styles
 * the slotted light-DOM content. Headings within the prose automatically
 * receive permalink anchors (`#`) that link to their section; the anchor is
 * hidden by default and shown on hover or keyboard focus, styled by the prose
 * stylesheet. The component itself ships no typography — consumers must
 * import `@strata-design-system/prose/prose.css` (or an equivalent
 * integration stylesheet).
 */
@customElement("strata-prose")
export class StrataProse extends LitElement {
  static styles = css`
    :host {
      display: block;
    }
  `;
  /** Heading levels to annotate with permalinks, e.g. `2-4`. */
  @property({ type: String }) levels = "2-4";
  /** Accessible label for each permalink anchor. */
  @property({ type: String }) label = strataT(
    "control.linkToSection",
    strataLangFor(undefined),
  );

  connectedCallback() {
    super.connectedCallback();
    this.classList.add("strata-prose");
    this.apply();
  }

  protected updated(changed: Map<string, unknown>) {
    if (changed.has("levels") || changed.has("label")) this.apply();
  }

  /** (Re)apply permalink anchors to the slotted headings. */
  private apply() {
    applyHeadingAnchors(this, {
      levels: parseLevels(this.levels),
      label: this.label,
    });
  }

  render() {
    return html`<slot @slotchange=${() => this.apply()}></slot>`;
  }
}

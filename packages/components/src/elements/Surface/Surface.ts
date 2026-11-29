import { LitElement, html, css } from "lit";
import { customElement, property } from "lit/decorators.js";

@customElement("strata-surface")
export class StrataSurface extends LitElement {
  static styles = css`
    :host {
      display: block;
    }
    .strata-surface {
      padding: var(--strata-space-6);
      border-radius: var(--strata-radius-medium);
      border: var(--strata-border-medium) solid transparent;
      background-color: var(--strata-color-surface-raised);
      background-image: none;
    }
    :host([size="small"]) .strata-surface {
      padding: var(--strata-space-4);
      border-radius: var(--strata-radius-small);
      border-width: var(--strata-border-small);
    }
    :host([size="large"]) .strata-surface {
      padding: var(--strata-space-8);
      border-radius: var(--strata-radius-large);
      border-width: var(--strata-border-large);
    }
    :host([size="hero"]) .strata-surface {
      padding: var(--strata-space-10);
      border-radius: var(--strata-radius-hero);
      border-width: var(--strata-border-hero);
    }
    :host([outlined]) .strata-surface {
      border-color: var(--strata-color-border-subtle);
      box-shadow: none;
    }

    /* Textures are painted entirely by CSS on the surface itself. */
    :host([texture="halftone"]) .strata-surface {
      background-image: radial-gradient(
        var(--strata-color-border-subtle) 0.8px,
        transparent 0.95px
      );
      background-size: 5px 5px;
    }
    :host([texture="stochastic"]) .strata-surface {
      background-image:
        radial-gradient(var(--strata-color-border-subtle) 0.65px, transparent 0.9px),
        radial-gradient(var(--strata-color-border-subtle) 0.55px, transparent 0.85px),
        radial-gradient(var(--strata-color-border-subtle) 0.7px, transparent 1px);
      background-size: 17px 19px, 23px 29px, 31px 23px;
      background-position: 0 0, 7px 11px, 13px 5px;
    }
    :host([texture="lines"]) .strata-surface {
      background-image: repeating-linear-gradient(
        0deg,
        transparent 0,
        transparent 5px,
        var(--strata-color-border-subtle) 5.5px,
        transparent 6px
      );
    }
    :host([texture="crosshatch"]) .strata-surface {
      background-image:
        repeating-linear-gradient(
          45deg,
          transparent 0,
          transparent 6px,
          var(--strata-color-border-subtle) 6.5px,
          transparent 7px
        ),
        repeating-linear-gradient(
          -45deg,
          transparent 0,
          transparent 6px,
          var(--strata-color-border-subtle) 6.5px,
          transparent 7px
        );
    }
    :host([texture="grain"]) .strata-surface {
      background-image:
        radial-gradient(var(--strata-color-border-subtle) 0.45px, transparent 0.8px),
        radial-gradient(var(--strata-color-border-subtle) 0.35px, transparent 0.75px);
      background-size: 7px 9px, 11px 13px;
      background-position: 0 0, 4px 6px;
    }
  `;

  @property() size: "small" | "medium" | "large" | "hero" = "medium";
  @property({ type: Boolean, reflect: true }) outlined = false;
  @property({ reflect: true })
  texture: "plain" | "halftone" | "stochastic" | "lines" | "crosshatch" | "grain" = "plain";

  render() {
    return html`<section class="strata-surface"><slot></slot></section>`;
  }
}

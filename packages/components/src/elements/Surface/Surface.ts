import { LitElement, html, css } from "lit";
import { customElement, property } from "lit/decorators.js";

@customElement("strata-surface")
export class StrataSurface extends LitElement {
  static styles = css`
    :host {
      display: block;
    }
    .strata-surface {
      box-sizing: border-box;
      padding: var(--strata-space-6);
      border-radius: var(--strata-radius-medium);
      border: var(--strata-border-medium) solid transparent;
      color: inherit;
      background-color: var(--strata-color-surface-raised);
      background-image: none;
    }
    :host([outlined]) .strata-surface {
      border-color: var(--strata-color-border-subtle);
    }

    /* Print-inspired surface variants, rendered only with CSS backgrounds. */
    :host([variant="ink"]) .strata-surface {
      color: var(--strata-color-surface-raised);
      background-color: var(--strata-color-text-primary);
    }
    :host([variant="halftone-am"]) .strata-surface {
      background-image: radial-gradient(
        var(--strata-color-text-primary) 1px,
        transparent 1.15px
      );
      background-size: 6px 6px;
    }
    :host([variant="stochastic-fm"]) .strata-surface {
      background-image:
        radial-gradient(var(--strata-color-text-primary) 0.65px, transparent 0.95px),
        radial-gradient(var(--strata-color-text-primary) 0.5px, transparent 0.85px),
        radial-gradient(var(--strata-color-text-primary) 0.75px, transparent 1.05px);
      background-size: 13px 17px, 19px 23px, 29px 31px;
      background-position: 0 0, 7px 11px, 13px 5px;
    }
    :host([variant="line-screen-0"]) .strata-surface {
      background-image: repeating-linear-gradient(
        0deg,
        transparent 0,
        transparent 5px,
        var(--strata-color-text-primary) 5.5px,
        transparent 6px
      );
    }
    :host([variant="line-screen-45"]) .strata-surface {
      background-image: repeating-linear-gradient(
        45deg,
        transparent 0,
        transparent 6px,
        var(--strata-color-text-primary) 6.5px,
        transparent 7px
      );
    }
    :host([variant="crosshatch"]) .strata-surface {
      background-image:
        repeating-linear-gradient(
          45deg,
          transparent 0,
          transparent 6px,
          var(--strata-color-text-primary) 6.5px,
          transparent 7px
        ),
        repeating-linear-gradient(
          135deg,
          transparent 0,
          transparent 6px,
          var(--strata-color-text-primary) 6.5px,
          transparent 7px
        );
    }
    :host([variant="frosted"]) .strata-surface {
      background-color: color-mix(
        in srgb,
        var(--strata-color-surface-raised) 88%,
        var(--strata-color-text-primary)
      );
      background-image:
        radial-gradient(var(--strata-color-border-subtle) 0.55px, transparent 1px),
        radial-gradient(var(--strata-color-border-subtle) 0.4px, transparent 0.9px);
      background-size: 5px 7px, 11px 13px;
      background-position: 0 0, 4px 6px;
    }
  `;

  @property({ type: Boolean, reflect: true }) outlined = false;
  @property({ reflect: true })
  variant:
    | "paper"
    | "ink"
    | "halftone-am"
    | "stochastic-fm"
    | "line-screen-0"
    | "line-screen-45"
    | "crosshatch"
    | "frosted" = "paper";

  render() {
    return html`<section class="strata-surface"><slot></slot></section>`;
  }
}

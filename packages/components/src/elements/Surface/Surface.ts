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

    /* Print-inspired textures use a restrained mid-contrast so the material remains visible without competing with content. */
    :host([variant="ink"]) .strata-surface {
      color: var(--strata-color-surface-raised);
      background-color: var(--strata-color-text-primary);
    }
    :host([variant="halftone-am"]) .strata-surface {
      background-image: radial-gradient(
        color-mix(in srgb, var(--strata-color-text-primary) 24%, transparent)
          0.65px,
        transparent 0.8px
      );
      background-size: 8px 8px;
    }
    :host([variant="stochastic-fm"]) .strata-surface {
      background-image:
        radial-gradient(
          color-mix(in srgb, var(--strata-color-text-primary) 22%, transparent)
            0.5px,
          transparent 0.8px
        ),
        radial-gradient(
          color-mix(in srgb, var(--strata-color-text-primary) 17%, transparent)
            0.45px,
          transparent 0.75px
        ),
        radial-gradient(
          color-mix(in srgb, var(--strata-color-text-primary) 20%, transparent)
            0.55px,
          transparent 0.85px
        );
      background-size:
        17px 21px,
        23px 29px,
        31px 27px;
      background-position:
        0 0,
        7px 11px,
        13px 5px;
    }
    :host([variant="line-screen-0"]) .strata-surface {
      background-image: repeating-linear-gradient(
        0deg,
        transparent 0,
        transparent 7px,
        color-mix(in srgb, var(--strata-color-text-primary) 21%, transparent)
          7.5px,
        transparent 8px
      );
    }
    :host([variant="line-screen-45"]) .strata-surface {
      background-image: repeating-linear-gradient(
        45deg,
        transparent 0,
        transparent 8px,
        color-mix(in srgb, var(--strata-color-text-primary) 22%, transparent)
          8.5px,
        transparent 9px
      );
    }
    :host([variant="crosshatch"]) .strata-surface {
      background-image:
        repeating-linear-gradient(
          45deg,
          transparent 0,
          transparent 8px,
          color-mix(in srgb, var(--strata-color-text-primary) 18%, transparent)
            8.5px,
          transparent 9px
        ),
        repeating-linear-gradient(
          135deg,
          transparent 0,
          transparent 8px,
          color-mix(in srgb, var(--strata-color-text-primary) 10%, transparent)
            8.5px,
          transparent 9px
        );
    }
    :host([variant="frosted"]) .strata-surface {
      background-color: color-mix(
        in srgb,
        var(--strata-color-surface-raised) 96%,
        var(--strata-color-text-primary)
      );
      background-image:
        radial-gradient(
          color-mix(in srgb, var(--strata-color-text-primary) 12%, transparent)
            0.45px,
          transparent 0.85px
        ),
        radial-gradient(
          color-mix(in srgb, var(--strata-color-text-primary) 9%, transparent)
            0.35px,
          transparent 0.8px
        );
      background-size:
        7px 9px,
        13px 15px;
      background-position:
        0 0,
        4px 6px;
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

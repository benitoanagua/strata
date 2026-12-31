import { css } from "lit";

/** Shared keyboard-focus treatment for interactive controls and links. */
export const focusRingStyles = css`
  :focus-visible {
    outline: 2px solid var(--strata-color-focus-ring);
    outline-offset: 2px;
  }
`;

/**
 * Windows High Contrast / forced-colors support. System color keywords are
 * the only palette allowed to survive forced-color adjustment, so focus,
 * selection and state indicators are re-declared with them inside the media
 * query. Included by `strataComponentStyles`, so every StrataElement gets it.
 */
export const forcedColorsStyles = css`
  @media (forced-colors: active) {
    :focus-visible {
      outline: 2px solid Highlight;
      outline-offset: 2px;
    }
    ::selection,
    ::target-text {
      background: Highlight;
      color: HighlightText;
    }
    /* State indicators that rely on tinted surfaces keep a visible
       system-highlight outline when author colors are stripped. */
    [aria-selected="true"],
    [aria-checked="true"],
    [aria-pressed="true"],
    [aria-current],
    :host([selected]),
    :host([aria-selected="true"]),
    :host([aria-checked="true"]),
    :host([aria-current]) {
      outline: 1px solid Highlight;
      outline-offset: -1px;
    }
    :disabled,
    [aria-disabled="true"],
    [disabled] {
      color: GrayText;
    }
  }
`;

/** Shared visual reset for semantic ordered and unordered content lists. */
export const listResetStyles = css`
  ol,
  ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
`;

/**
 * Shared link/button anatomy for navigation and sidebar-menu items.
 * Components retain their distinct semantics, routing and keyboard behavior.
 */
export const navigationItemStyles = css`
  .strata-navigation-item {
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--strata-control-height-small);
    padding: var(--strata-space-1) var(--strata-space-3);
    border: 0;
    border-radius: var(--strata-radius-small);
    background: transparent;
    color: var(--strata-color-text-primary);
    text-align: start;
    text-decoration: none;
    cursor: pointer;
  }
  .strata-navigation-item:hover {
    background: var(--strata-color-surface-hover);
  }
  .strata-navigation-item:focus-visible {
    outline: 2px solid var(--strata-color-focus-ring);
    outline-offset: 2px;
  }
  :host([selected]) .strata-navigation-item {
    background: var(--strata-color-surface-selected);
    color: var(--strata-color-text-primary);
    font-weight: 700;
  }
  .strata-navigation-item:disabled,
  .strata-navigation-item[aria-disabled="true"] {
    color: var(--strata-color-text-disabled);
    cursor: not-allowed;
  }
`;

import { css } from "lit";

/** Shared keyboard-focus treatment for interactive controls and links. */
export const focusRingStyles = css`
  &:focus-visible {
    outline: 2px solid var(--strata-color-focus-ring);
    outline-offset: 2px;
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

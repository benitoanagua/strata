import { css } from "lit";

/** Shared semantic tone palette for feedback, notices, and notifications. */
export const feedbackToneStyles = css`
  .strata-feedback-tone--neutral {
    --strata-feedback-accent: var(--strata-color-text-primary);
  }
  .strata-feedback-tone--info {
    --strata-feedback-accent: var(--strata-color-text-primary);
  }
  .strata-feedback-tone--success {
    --strata-feedback-accent: var(--strata-color-status-success);
  }
  .strata-feedback-tone--warning {
    --strata-feedback-accent: var(--strata-color-status-warning);
  }
  .strata-feedback-tone--error {
    --strata-feedback-accent: var(--strata-color-status-error);
  }
`;

export const feedbackToneIcons = {
  info: "carbon:information",
  success: "carbon:checkmark",
  warning: "carbon:warning-alt",
  error: "carbon:error",
} as const;

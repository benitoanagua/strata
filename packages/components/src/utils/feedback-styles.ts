import { css } from "lit";

/**
 * Shared semantic tone palette for feedback, notices, and notifications.
 *
 * Each tone resolves the functional color roles defined in
 * `tokens.json` (`status<Status>[Background|Border|Accent|Strong]`):
 *
 * - `--strata-feedback-fg`     text and icons (status foreground)
 * - `--strata-feedback-bg`     tinted surface (status background)
 * - `--strata-feedback-border` semantic border
 * - `--strata-feedback-accent` solid indicator / filete
 * - `--strata-feedback-strong` high-emphasis variant
 * - `--strata-feedback-solid`  filled chip background (compact status badges)
 * - `--strata-feedback-on-solid` ink paired with the solid fill
 *
 * Components consume these variables instead of mixing status colors
 * themselves, so every feedback surface shares one palette per theme.
 */
export const feedbackToneStyles = css`
  .strata-feedback-tone--neutral {
    --strata-feedback-fg: var(--strata-color-text-primary);
    --strata-feedback-bg: var(--strata-color-surface-subtle);
    --strata-feedback-border: var(--strata-color-border-subtle);
    --strata-feedback-accent: var(--strata-color-text-primary);
    --strata-feedback-strong: var(--strata-color-text-primary);
  }
  .strata-feedback-tone--info {
    --strata-feedback-fg: var(--strata-color-status-info);
    --strata-feedback-bg: var(--strata-color-status-info-background);
    --strata-feedback-border: var(--strata-color-status-info-border);
    --strata-feedback-accent: var(--strata-color-status-info-accent);
    --strata-feedback-strong: var(--strata-color-status-info-strong);
    --strata-feedback-solid: var(--strata-color-status-info-solid);
    --strata-feedback-on-solid: var(--strata-color-status-info-on-solid);
  }
  .strata-feedback-tone--success {
    --strata-feedback-fg: var(--strata-color-status-success);
    --strata-feedback-bg: var(--strata-color-status-success-background);
    --strata-feedback-border: var(--strata-color-status-success-border);
    --strata-feedback-accent: var(--strata-color-status-success-accent);
    --strata-feedback-strong: var(--strata-color-status-success-strong);
    --strata-feedback-solid: var(--strata-color-status-success-solid);
    --strata-feedback-on-solid: var(--strata-color-status-success-on-solid);
  }
  .strata-feedback-tone--warning {
    --strata-feedback-fg: var(--strata-color-status-warning);
    --strata-feedback-bg: var(--strata-color-status-warning-background);
    --strata-feedback-border: var(--strata-color-status-warning-border);
    --strata-feedback-accent: var(--strata-color-status-warning-accent);
    --strata-feedback-strong: var(--strata-color-status-warning-strong);
    --strata-feedback-solid: var(--strata-color-status-warning-solid);
    --strata-feedback-on-solid: var(--strata-color-status-warning-on-solid);
  }
  .strata-feedback-tone--error {
    --strata-feedback-fg: var(--strata-color-status-error);
    --strata-feedback-bg: var(--strata-color-status-error-background);
    --strata-feedback-border: var(--strata-color-status-error-border);
    --strata-feedback-accent: var(--strata-color-status-error-accent);
    --strata-feedback-strong: var(--strata-color-status-error-strong);
    --strata-feedback-solid: var(--strata-color-status-error-solid);
    --strata-feedback-on-solid: var(--strata-color-status-error-on-solid);
  }
`;

export const feedbackToneIcons = {
  neutral: "carbon:document",
  info: "carbon:information",
  success: "carbon:checkmark",
  warning: "carbon:warning-alt",
  error: "carbon:error",
} as const;

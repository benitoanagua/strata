/**
 * Events fired by badge, alert and close-button elements.
 */

export type BadgeRemoveEvent = CustomEvent<Record<string, never>>;

export type AlertDismissReason = "manual" | "timeout";

export interface AlertDismissDetail {
  reason: AlertDismissReason;
}

export type AlertDismissEvent = CustomEvent<AlertDismissDetail>;

export type CloseButtonCloseEvent = CustomEvent<Record<string, never>>;

declare global {
  interface HTMLElementEventMap {
    "strata-remove": BadgeRemoveEvent;
    /** @deprecated Use `strata-remove`. */
    remove: BadgeRemoveEvent;

    "strata-dismiss": AlertDismissEvent;

    "strata-close": CloseButtonCloseEvent;
  }
}

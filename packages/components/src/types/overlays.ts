import type { DrawerCloseReason } from "../elements/Drawer/Drawer.js";

/**
 * Events fired by overlay and feedback elements. Events without a payload
 * use an empty detail record, matching the modal event types.
 */

export interface PopoverOpenEvent extends CustomEvent<Record<string, never>> {}
export interface PopoverCloseEvent extends CustomEvent<Record<string, never>> {}

export interface MessageBarCloseEvent extends CustomEvent<
  Record<string, never>
> {}

export interface DrawerShowEvent extends CustomEvent<Record<string, never>> {}

export interface DrawerHideDetail {
  reason: DrawerCloseReason;
}

export interface DrawerHideEvent extends CustomEvent<DrawerHideDetail> {}

declare global {
  interface HTMLElementEventMap {
    "strata-popover-open": PopoverOpenEvent;
    /** @deprecated Use `strata-popover-open`. */
    "popover-open": PopoverOpenEvent;
    "strata-popover-close": PopoverCloseEvent;
    /** @deprecated Use `strata-popover-close`. */
    "popover-close": PopoverCloseEvent;

    "strata-message-bar-close": MessageBarCloseEvent;
    /** @deprecated Use `strata-message-bar-close`. */
    "message-bar-close": MessageBarCloseEvent;

    "strata-drawer-before-show": DrawerShowEvent;
    /** @deprecated Use `strata-drawer-before-show`. */
    "drawer-before-show": DrawerShowEvent;
    "strata-drawer-show": DrawerShowEvent;
    /** @deprecated Use `strata-drawer-show`. */
    "drawer-show": DrawerShowEvent;
    /** @deprecated `drawer-open` alias of `drawer-show`; prefer `strata-drawer-show`. */
    "strata-drawer-open": DrawerShowEvent;
    /** @deprecated Use `strata-drawer-show`. */
    "drawer-open": DrawerShowEvent;
    "strata-drawer-shown": DrawerShowEvent;
    /** @deprecated Use `strata-drawer-shown`. */
    "drawer-shown": DrawerShowEvent;

    "strata-drawer-before-hide": DrawerHideEvent;
    /** @deprecated Use `strata-drawer-before-hide`. */
    "drawer-before-hide": DrawerHideEvent;
    "strata-drawer-hide": DrawerHideEvent;
    /** @deprecated Use `strata-drawer-hide`. */
    "drawer-hide": DrawerHideEvent;
    /** @deprecated `drawer-close` alias of `drawer-hide`; prefer `strata-drawer-hide`. */
    "strata-drawer-close": DrawerHideEvent;
    /** @deprecated Use `strata-drawer-hide`. */
    "drawer-close": DrawerHideEvent;
    "strata-drawer-hidden": DrawerHideEvent;
    /** @deprecated Use `strata-drawer-hidden`. */
    "drawer-hidden": DrawerHideEvent;
  }
}

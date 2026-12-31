export type ModalSize = "small" | "medium" | "large";

export interface ModalProps {
  open: boolean;
  title?: string;
  size?: ModalSize;
  closeOnOverlay?: boolean;
  closeOnEscape?: boolean;
  showClose?: boolean;
  preventScroll?: boolean;
}

export interface ModalOpenEvent extends CustomEvent {
  detail: Record<string, never>;
}

export interface ModalCloseEvent extends CustomEvent {
  detail: Record<string, never>;
}

export interface ModalBeforeCloseEvent extends CustomEvent {
  detail: Record<string, never>;
}

declare global {
  interface HTMLElementEventMap {
    "strata-modal-open": ModalOpenEvent;
    "strata-modal-close": ModalCloseEvent;
    "strata-modal-before-close": ModalBeforeCloseEvent;
    /** @deprecated Use `strata-modal-open`. */
    "modal-open": ModalOpenEvent;
    /** @deprecated Use `strata-modal-close`. */
    "modal-close": ModalCloseEvent;
    /** @deprecated Use `strata-modal-before-close`. */
    "modal-before-close": ModalBeforeCloseEvent;
  }
}

export type ModalSize = "small" | "medium" | "large" | "xlarge" | "full";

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
    "modal-open": ModalOpenEvent;
    "modal-close": ModalCloseEvent;
    "modal-before-close": ModalBeforeCloseEvent;
  }
}

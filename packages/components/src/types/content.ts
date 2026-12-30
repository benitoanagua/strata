import type {
  StrataShareMode,
  StrataShareMethod,
} from "../elements/Share/Share.js";
import type { StrataContextType } from "../elements/ContextSwitcher/ContextSwitcher.js";

/**
 * Events fired by content and utility elements (comments, share, copy
 * affordances, context switcher, facet panel).
 */

export interface CommentReplyDetail {
  author: string;
}

export type CommentReplyEvent = CustomEvent<CommentReplyDetail>;

export interface ShareEventDetail {
  mode: StrataShareMode;
  method: StrataShareMethod;
  url: string;
  title: string;
  text: string;
}

export type ShareEvent = CustomEvent<ShareEventDetail>;

export interface CopyEventDetail {
  value: string;
}

export type CopyEvent = CustomEvent<CopyEventDetail>;
export type CopyErrorEvent = CustomEvent<Record<string, never>>;

export interface ContextChangeDetail {
  contextType: StrataContextType;
  value: string;
}

export type ContextChangeEvent = CustomEvent<ContextChangeDetail>;

export interface FacetSubmitDetail {
  selected: Record<string, string[]>;
}

export type FacetSubmitEvent = CustomEvent<FacetSubmitDetail>;

declare global {
  interface HTMLElementEventMap {
    "strata-reply": CommentReplyEvent;
    "strata-share": ShareEvent;
    "strata-copy": CopyEvent;
    "strata-copy-error": CopyErrorEvent;
    "strata-context-change": ContextChangeEvent;
    "strata-submit": FacetSubmitEvent;
  }
}

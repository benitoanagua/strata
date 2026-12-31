import type { StrataSortable } from "../elements/Sortable/Sortable.js";

/**
 * Events fired by `strata-sortable` during pointer, keyboard and cross-list
 * drag operations. All events bubble and are composed.
 */

export interface SortStartDetail {
  item: HTMLElement;
  from: StrataSortable;
}

export interface SortStopDetail extends SortStartDetail {
  to: StrataSortable;
}

export interface SortAddedDetail {
  item: HTMLElement;
  from: StrataSortable;
}

export interface SortRemovedDetail {
  item: HTMLElement;
  to: StrataSortable;
}

export interface SortMovedDetail {
  item: HTMLElement;
  order: HTMLElement[];
  input?: "keyboard";
}

export interface SortOrderEntry {
  element: HTMLElement;
  index: number;
  id: string | null;
}

export interface SortDetail {
  items: HTMLElement[];
  order: SortOrderEntry[];
}

export type SortStartEvent = CustomEvent<SortStartDetail>;
export type SortStopEvent = CustomEvent<SortStopDetail>;
export type SortAddedEvent = CustomEvent<SortAddedDetail>;
export type SortRemovedEvent = CustomEvent<SortRemovedDetail>;
export type SortMovedEvent = CustomEvent<SortMovedDetail>;
export type SortEvent = CustomEvent<SortDetail>;

declare global {
  interface HTMLElementEventMap {
    "strata-sort-start": SortStartEvent;
    "strata-sort-stop": SortStopEvent;
    "strata-sort-added": SortAddedEvent;
    "strata-sort-removed": SortRemovedEvent;
    "strata-sort-moved": SortMovedEvent;
    "strata-sort": SortEvent;
  }
}

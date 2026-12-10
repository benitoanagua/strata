# StrataBase selector inventory

Branch audited: `improvements`  
Revision audited: `2a77b92e65ea7405a41d3088d2bb140ed9712b03`

## Scope and method

The recursive Git tree contained 105 TypeScript files under `packages/components/src/elements/`. The audit inspected `StrataBase.ts` and searched the component TypeScript sources for each legacy class selector. The scan is a static text inventory, not a proof of runtime reachability: dynamically assembled class names, external stylesheets, slots, and conditional templates can affect usage. GitHub code search returned no matches for the two test queries, so its empty result was not treated as evidence.

## Consumer inventory

| Selector family                              | Confirmed TypeScript consumers                                                     | Decision                                                                                                                                            |
| -------------------------------------------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `.strata-avatar`                             | Avatar (rendered by AuthorBox and Comment)                                         | Styles moved into `Avatar.ts`; AuthorBox and Comment compose the custom element instead of duplicating avatar markup or styles.                     |
| `.strata-menu`                               | Menu                                                                               | Surface styles are owned by `Menu.ts`; item anatomy is shared separately through `navigationItemStyles`.                                            |
| `.strata-nav`                                | Nav                                                                                | Container and responsive layout are owned by `Nav.ts`; item anatomy is shared with MenuItem through `navigationItemStyles`.                         |
| `.strata-field` / `.strata-field-wrapper`    | Checkbox, DateField, Fieldset, FileUpload, NumberField, Radio, SearchField, Slider | Centralized in `utils/formAssociated.ts` as `strataFieldLayoutStyles` and `strataFieldErrorStyles`; composed into `strataComponentStyles`.          |
| `.strata-drawer`                             | Drawer                                                                             | Specific to the drawer implementation; candidate for a local overlay stylesheet, but do not move without checking related CSS and tests.            |
| `.strata-list` / `.strata-list-item`         | List, ListItem                                                                     | Keep shared; these classes represent the public list composition pattern.                                                                           |
| `.strata-spinner`                            | Spinner                                                                            | Extracted to Spinner-local styles; animation keyframes now live with the component.                                                                 |
| `.strata-stepper` / `.strata-stepper__value` | Stepper                                                                            | Extracted to Stepper-local styles; button reset is scoped to the stepper.                                                                           |
| `.strata-number-field__input`                | NumberField                                                                        | Extracted to NumberField-local styles.                                                                                                              |
| `.strata-tooltip`                            | Tooltip                                                                            | Extracted to Tooltip-local styles.                                                                                                                  |
| Feedback tones                               | Alert, MessageBar, NotificationItem                                                | Shared semantic accent variables and status icon mapping moved to `utils/feedback-styles.ts`; component-specific lifecycle and layout remain local. |

The remaining selectors in the base stylesheet (including title, control-group, popover, bottom-sheet, tag, file-upload, and field-stack variants) did not produce a confirmed literal class-name match in the inspected TypeScript sources. Treat them as **unconfirmed**, not automatically dead: class construction and stylesheets outside the scanned TS files can evade this method.

## Safe refactor order

1. Keep host reset, box sizing, inherited control typography, and size-token variables in `strataComponentStyles`.
2. Before moving a candidate, inspect its complete component implementation and adjacent CSS, then add a focused regression test.
3. Extract one family at a time to a private style module (not a public custom element). Prefer the existing form/overlay/list ownership boundary.
4. Search all component sources and catalog examples after each move; check both literal and dynamically composed class names.
5. Run component typecheck/tests and catalog checks before considering the extraction complete.

## Outcome

This pass produced a usage inventory and extracted four single-consumer style families—Spinner, Stepper, NumberField input, and Tooltip—from the global shared stylesheet into their owning components. Each component explicitly retains `strataComponentStyles`, so host reset, typography, and size tokens remain inherited. Confirmed shared families remain in the base. Drawer and unconfirmed families remain candidates for a later, test-backed pass. The form family was consolidated without changing public component contracts: field layout and validation styles now have one shared definition, and Checkbox/Radio share `strataChoiceControlStyles`. Navigation and sidebar-menu items now compose `navigationItemStyles` for focus, hover, selected, disabled, and base link/button anatomy; NavItem and MenuItem retain their typography/layout variants and distinct navigation/action semantics. Menu and Nav container styles were removed from StrataBase and remain component-owned. Avatar presentation styles now live in `Avatar.ts`, and AuthorBox/Comment reuse that custom element with the photo variant for supplied avatar URLs. `ListItem`, `IndexList`, and `RankedList` now reuse the existing `focusRingStyles` for linked content while retaining their distinct row, grouped-index, and ranked-list structures; ordered/unordered reset remains limited to IndexList and RankedList. Alert, MessageBar, and NotificationItem now consume `feedbackToneStyles` for shared semantic accent variables, and Alert also consumes the shared status icon map; dismissal timers, visibility/positioning, read state, roles, and announcements remain component-owned. Focused unit tests cover style composition and image fallback. Browser visual regression checks and the full test suite have not yet been run.

## Search and filter composition

`FilterBar` composes `strata-search-field` for its interactive searchable mode instead of maintaining a second native search-input implementation. The shared field remains responsible for search input, clear behavior, form association, validation, and its `strata-input` / `strata-change` events. `FilterBar` translates `strata-input` into its existing `StrataFilterState` event contract. Its declarative GET `form` mode remains slot-based and unchanged. `FacetPanel` remains a separate multi-select form organism: its `selected` contract is `Record<string, string[]>`, unlike FilterBar's single-value `Record<string, string>` facet map. These APIs are intentionally not merged.

## Shared focus-ring consumers

`SearchResult`, `ContextSwitcher`, `NotificationItem`, and `AuditEvent` now compose `focusRingStyles` from `utils/interaction-styles.ts` for their interactive links/select. This removes repeated focus-outline declarations while preserving each component's markup, semantics, events, and layout. `NotificationItem` continues to compose `feedbackToneStyles`; the shared focus treatment does not replace its feedback-tone behavior.

## Overlay-family audit

`Modal` and `Drawer` already consume the shared lifecycle primitives in `utils/overlay.ts` for body-scroll locking, focus capture/restoration, and Tab handling. Their interaction contracts remain intentionally distinct: Modal supports a delayed cancellable `modal-before-close` transition and configurable overlay/Escape behavior; Drawer supports left/right placement, optional backdrop, and its own close events. These are not merged into one component or controller.

`Popover` is non-modal floating content rather than a page-blocking overlay. It keeps its outside-pointer dismissal, hover delay, trigger modes, and non-trapping focus behavior; it now consumes the shared `focusRingStyles` primitive for its trigger. Escape continues to close and return focus to the trigger. No generalized positioning or dismissal controller was extracted because the current lifecycle and interaction policies differ materially.

No `BottomSheet` element directory or `strata-bottom-sheet` component was present in `packages/components/src/elements` during this audit. The bottom-sheet styling previously found in `StrataBase` is not evidence of a standalone component, so it was not modified or removed. Revisit if a concrete component implementation is added.

## Button-family interaction audit

`Button`, `IconButton`, and `CloseButton` remain separate public components because their contracts are not interchangeable: `Button` owns form association, submit/reset behavior, confirmation flow, loading/disabled state, link rendering, variants and ripple feedback; `IconButton` owns compact icon-only toggle/disclosure semantics (`aria-pressed` and `aria-expanded`); `CloseButton` owns the localized close affordance, imperative `focus()` bridge, and composed `strata-close` event. No shared rendering abstraction was introduced because it would obscure these distinct responsibilities.

The common keyboard focus treatment is shared by `IconButton` and `CloseButton` through `focusRingStyles`. `Button` renders into light DOM and keeps its focus selector in `Button.css`; its declaration is covered by a parity test against the same focus-ring contract rather than moving it into a shadow-DOM-only style primitive. Existing button sizing, disabled states, visual variants, and event/form contracts remain component-owned.

## Selection and interaction-control audit

`Checkbox` and `Radio` share `strataChoiceControlStyles` for the native choice label/input anatomy, including spacing, accent color, disabled presentation, and input focus treatment. Their value and selection rules remain component-owned: Checkbox is independently checkable, while Radio participates in same-name peer selection and required-group validation.

`RadioGroup` is a coordinating form-associated organism, not another radio control. It owns the fieldset/legend, aggregate value, required validation, reset/restore behavior, and synchronization with child `strata-radio` elements. It intentionally does not duplicate the choice-control styles or replace the child radio's native input semantics.

`Switch` remains distinct from Checkbox: it renders a button with `role="switch"` and `aria-checked`, and its visual thumb/track interaction is component-specific. `ThemeToggle` is also not a form choice control: it changes the document-wide theme through the core theme API and exposes a pressed button state. Their focus selectors target internal buttons in their own shadow roots, so the host-level `focusRingStyles` primitive is not directly interchangeable without a selector-aware primitive. The current focus declarations are intentionally retained until a shared internal-control selector can be adopted without changing the existing offset/color treatment.

A focused regression test records these composition and semantic boundaries. No public API or `StrataFormController` behavior was changed in this pass.

## Text-entry and picker audit

`TextField` and `Textarea` now compose `strataTextEntryStyles` for the genuinely shared label typography and native text-control surface: width, padding, border, radius, page surface, foreground, disabled treatment, focus treatment, and invalid border. Their component-owned differences remain local: TextField keeps its single-line 44px minimum height; Textarea keeps vertical/no-resize behavior, hint, character counter, and multiline semantics.

`SearchField` remains a distinct composite control built on the existing `.strata-field` anatomy: it adds a search icon, clear action, density modes, and click-to-focus behavior. `NumberField` retains numeric typography and number-specific validation; `DateField` retains its calendar trigger, popover, keyboard navigation, and date constraints. `Select` remains a combobox/listbox interaction with its own trigger, popup positioning, active-option navigation, and option state. These controls share form association and validation infrastructure, but not one interchangeable visual or interaction primitive.

The shared text-entry style is intentionally limited to TextField and Textarea in this pass. No behavior, validation rules, public properties, or `StrataFormController` logic changed.

## Data presentation and summary anatomy audit

`Card` is an editorial content preview with media placement, author/category metadata, excerpt, reading time, and responsive density. `AuthCard` is a centered access-layout composition with a heading, description, and action slot. Their shared rounded/bordered surface is incidental rather than a stable component contract, so they remain separate.

`DescriptionList` is a semantic `dl/dt/dd` entity-facts pattern; it should not be merged with tabular data because key/value facts and row/column datasets have different reading semantics. No `StatCard` component exists in the current elements tree, so no metric-card abstraction was introduced.

`DataTable` had duplicated table presentation rules: its prop-rendered shadow table defined the same typography, borders, numeric alignment, and row-hover rules as the light-DOM SSR stylesheet. `DataTable.css` is now the single source for those table rules and supports both contexts through paired `:host` and `strata-data-table` selectors. The shadow-root host scrolling behavior remains local to `DataTable.ts`. The SSR slot path, prop-driven rendering, and native table semantics are preserved.

No public component contracts or data-rendering behavior changed in this pass.

## Navigation and page-structure audit

Navigation primitives retain their separate roles: `Nav` is primary site navigation, `Menu` is sidebar navigation with ordinary link tab order, `Breadcrumb` communicates hierarchy, `ArticleNav` links adjacent editorial entries, and `ContextSwitcher` changes the active application context. `NavItem` and `MenuItem` continue to share only their internal navigation-item presentation primitive; their composition and host contracts remain distinct.

`Pagination` remains page-number navigation and `CursorPagination` remains server-directed previous/next navigation. They are not interchangeable and no cursor behavior is inferred by the page-number component.

The Tabs audit identified missing programmatic relationships between tab controls and panels, duplicate panel IDs across separate tab groups, and group disabling that overwrote an individual tab's own disabled state. Tabs now assign per-instance tab/panel IDs, connect controls with `aria-controls` and `aria-labelledby`, make panels keyboard reachable, and refresh relationships after slot changes. Group disabling is represented separately from each tab's own disabled property; keyboard navigation skips individually disabled tabs and wraps among enabled tabs.

No public selection event or active-tab contract was removed. The tab/panel relationship attributes are additive.

## Complex selection and picker audit

The current elements tree contains `Checkbox`, `Radio`, `RadioGroup`, and `Select`. It does not contain separate `CheckboxGroup`, `Combobox`, `Autocomplete`, or `MultiSelect` elements; no speculative components or public contracts were added.

`Checkbox` is an independent boolean form-associated control. `Radio` is an exclusive native-radio-backed control and can coordinate peers by effective name. `RadioGroup` remains the semantic fieldset/legend coordinator: it owns the grouped value, required validation, reset/restore behavior, and child synchronization. Its behavior is not interchangeable with a checkbox collection.

`Select` is a single-value form-associated picker implemented with a button combobox and popup listbox. It owns popup positioning/lifecycle, active-option keyboard navigation, disabled-option skipping, selection events, outside dismissal, and form serialization. It is not a generic autocomplete or multi-select API. Its listbox now explicitly references the field label (or the displayed value when no field label is supplied) through `aria-labelledby`, complementing the existing combobox accessible name and `aria-controls` relationship.

The existing shared choice-control style primitive remains limited to Checkbox and Radio. RadioGroup is a semantic coordinator and Select has a distinct composite popup interaction; extracting a broader shared selection controller would couple different keyboard and form semantics without a demonstrated reusable contract.

## Complex selection and picker audit

The current element tree contains `Checkbox`, `Radio`, `RadioGroup`, and `Select`; no standalone `CheckboxGroup`, `Combobox`, `Autocomplete`, or `MultiSelect` implementation is present. `FilterBar` composes `SearchField` for searchable filtering, but it is not an autocomplete/listbox control and is not treated as one.

`Checkbox` and `Radio` retain the shared `strataChoiceControlStyles` primitive while keeping independent checked-state and exclusive-peer selection semantics. `RadioGroup` remains the form-associated fieldset/legend coordinator and owns aggregate value, validation, reset, restore, and child synchronization. Its child-radio discovery now excludes radios belonging to nested `strata-radio-group` instances, preventing an inner group's selection from being absorbed into an ancestor's value. Nested-group regression coverage was added to `form-controls-slice2.test.ts`.

`Select` already implements a custom single-select combobox/listbox contract: the trigger exposes expanded state, controls, active descendant, invalid state, and a field/value accessible name; the popup listbox is named; options expose selected/disabled state; keyboard navigation skips disabled options; selection returns focus to the trigger. Existing picker and accessibility tests cover these behaviors. Its custom popup and positioning are intentionally not abstracted into a shared primitive with RadioGroup because their interaction patterns and semantics differ.

No multi-select, autocomplete, or checkbox-group API was invented in this pass. Such components should be introduced only with concrete use cases and explicit keyboard, selection, validation, and form-submission contracts.

## Overlay focus-trap correction

A deeper runtime-oriented review found that the shared Tab trap read `Document.activeElement` even when its dialog surface lived inside a component shadow root. In that case the document reports the custom-element host, not the focused control inside the shadow tree, so the Modal/Drawer boundary checks could fail to recognize the active first or last control. The focusable-element scan also skipped controls supplied through the components' default slots.

`getFocusableElements` now walks the overlay's rendered element tree and expands assigned slot elements, preserving their position in the shadow-tree traversal. `trapTabKey` reads the active element from the container's `ShadowRoot` when applicable and falls back to the document for light-DOM containers. This repairs the existing shared primitive without merging Modal and Drawer policies or changing Popover's non-modal behavior.

Regression coverage was added for a shadow-root dialog with both an internal and a slotted button, verifying that Tab from the slotted last control wraps to the internal first control. The existing body-lock, focus restoration, and light-DOM wrap tests remain in place. The test source was updated, but the suite has not been executed in this environment; run `pnpm check` before merging.

## Alert and MessageBar announcement/lifecycle review

`strata-alert` and `strata-message-bar` remain separate feedback contracts. Alert supports persistent inline content and a transient snackbar with an optional timeout; MessageBar is a positioned, explicitly opened status ribbon with an optional action and close event. NotificationItem remains a feed item and is not converted into a live region, avoiding announcements every time a notification list renders.

The audit found two accessibility/lifecycle inconsistencies:

- Alert used `role="status"` for every tone while setting `aria-live="assertive"` for errors. It now uses `role="alert"` with assertive announcements only for error tone; info, success, and warning use polite `role="status"`.
- MessageBar treated warning and error as equally assertive. It now reserves `role="alert"` for error; neutral, info, success, and warning use polite status announcements. Closed content continues to be both `aria-hidden` and `inert`.

Alert's snackbar timer was cleared on disconnection but was not restarted if the same element was reconnected without a property change. The timer is now scheduled on connection as well as when open/mode/duration changes, and is still cleared on disconnection or dismissal. MessageBar's close handler now ignores duplicate close events after the first close, preventing duplicate public close notifications.

Regression tests cover the tone-to-role/live-region mapping, snackbar timer restart after disconnect/reconnect, and idempotent MessageBar close events. The focused tests have been updated but have not been executed in this environment.

## Loading and progress indicators

The loading family intentionally keeps distinct visual and semantic roles: Spinner is a compact activity status; Skeleton is a non-interactive placeholder whose individual shapes are hidden from assistive technology while one parent status announces loading; Progress is a task-level determinate/indeterminate progressbar; ReadingProgress measures document scroll position and remains a separate reading-navigation affordance; Button's loading state remains integrated into the button so its accessible name is preserved and the control becomes busy/disabled.

The audit corrected three concrete issues. Spinner now disables its rotation under `prefers-reduced-motion: reduce`, matching Skeleton, Progress, ReadingProgress, and Button's existing reduced-motion handling. Skeleton circle variants now receive an explicit bounded square size by default (40px) instead of inheriting a full-width block dimension that could produce an oversized avatar placeholder. Progress now clamps only finite values (normalizing `NaN` and infinities to zero) and supports an indeterminate mode that omits `aria-valuenow`, as required when progress cannot be quantified. Indeterminate motion also stops under reduced-motion preferences.

Regression tests cover status semantics, single status announcement for multi-line skeletons, circle dimensions, finite/clamped progress, and indeterminate ARIA behavior. These tests have been added but have not been executed in this environment.

## Loading indicators and progress audit

The loading family already has distinct responsibilities: `strata-spinner` is the reusable animated indicator, `strata-skeleton` represents placeholder content, `strata-progress` reports determinate or indeterminate task progress, and `strata-reading-progress` reports document scroll position. `strata-button[loading]` is the existing LoadingButton contract; a separate LoadingButton element would duplicate Button's disabled, busy, and accessible-name behavior.

The audit found a duplicated spinner implementation: Button maintained its own CSS ring and `strata-spin` keyframes while the Spinner atom implemented the same visual primitive. Button now composes `strata-spinner` at its small size with the `decorative` property. The parent button remains `aria-busy` and retains its visible label as its accessible name; the nested spinner is hidden from assistive technology so it does not create a second live status announcement. Standalone Spinner remains a polite status and supports small, medium, and large sizes.

Reduced-motion behavior remains owned by each animated primitive: Spinner and Skeleton disable their pulse/rotation, Progress disables its transition and indeterminate animation, and Button disables its transition/ripple animation. Progress continues to expose `aria-valuenow` only for determinate values and clamps invalid/out-of-range values. No new standalone LoadingButton or generic loading-state controller was introduced.

Regression tests now verify Spinner sizing/decorative semantics and that loading Button composes the shared Spinner rather than defining another ring/keyframe. Focused tests and package build/typecheck have not been run in this environment.

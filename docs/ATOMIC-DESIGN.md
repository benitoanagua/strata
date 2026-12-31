# STRATA catalog classification — Atomic Design

Atomic Design is used to explain composition and guide catalog navigation. It does not require a separate package or custom element for every level. The published Lit custom elements remain the source of truth; the Svelte catalog composes them but never reimplements them.

## Atoms — primitives

Smallest reusable visual units or controls. This level includes token-backed typography, iconography and spacing primitives as well as focused elements:

- Badge, Divider, Avatar, Spinner, Skeleton, Progress.
- Button, IconButton, CloseButton.
- Logo, Surface, ThemeToggle.

## Molecules — focused combinations

Controls and small groups with one clear interaction or information task:

- TextField, Textarea, NumberField, DateField, SearchField, Select.
- Checkbox, Radio, RadioGroup, Switch, Slider, Stepper.
- FormRow, FormActions, Breadcrumb, MenuItem, ListItem.
- Tooltip, Popover, Meta, Ticker, Cite, Hatnote.

## Organisms — functional sections

Complete sections that can be composed into multiple pages:

- Navigation: Nav, NavItem, Menu, Tree.
- Forms: Fieldset, FileUpload.
- Data: DataTable, DescriptionList, Pagination, Filters, IndexList, RankedList.
- Feedback: Alert, MessageBar, EmptyState.
- Editorial: ArticleHeader, SectionHeader, AuthorBox, Comment, CommentThread, Quote, Entry, Gallery, References.
- Actions: Button, IconButton, ButtonGroup, Stepper, Share.
- Content behavior: TOC, ReadingTime, ReadingProgress, BackToTop, HeadingAnchors, ArticleNav.
- Surfaces and interaction: Accordion, Carousel, Modal, Tabs, Tab, Drawer, Slideshow, Sticky, Sortable, Grille.

## Templates — reusable page structure

- **AppShell** — application banner, navigation sidebar, responsive navigation behavior and main landmark. It does not own product navigation data or business rules.
- **PageHeader** — page heading hierarchy, breadcrumb, description, metadata and action slots.
- **PageLayout** — editorial reading measure with optional start/end contextual rails.
- **AuthCard** — reusable authentication/access composition where the consumer owns authentication behavior.

Templates own structural layout and slot contracts, not domain logic. AuthCard is a public composite because the same centered access composition is used by multiple host views; it is not an authentication workflow.

## Catalog-only controls

- **ViewerSettings** is an Extra for STRATA's interactive catalog and canvas. It composes Popover and Select and is not part of the Wiki profile.
- **ContextSwitcher** is not a canonical component. The legacy root-bundle export remains temporarily for compatibility, but new consumers should compose Select or a host-owned menu/page pattern. It does not own organization membership, authorization or switching requests.

## Similar-looking components with distinct contracts

Do not merge components only because they share visual language or token styles:

- **Alert vs MessageBar** — Alert covers persistent inline feedback and timed snackbars with placement/duration behavior. MessageBar is a persistent application-level top/bottom message with optional title and action link. They share semantic tone primitives, not lifecycle or placement contracts.
- **IconButton vs CloseButton** — IconButton is a generic, labeled icon action and can expose pressed/expanded state. CloseButton is a specialized dismissal affordance that emits the composed `strata-close` event. Keep the close contract consistent across overlays.
- **Card vs Tile vs Surface** — Card is a content-summary layout with metadata, excerpt and media alignment; Tile is an image-led overlay/hero composition; Surface is a neutral container/background primitive. Surface should not acquire editorial content props, and Card/Tile should not become generic panels.

## Domain compositions (patterns, not new primitives)

- **Version history** — Timeline for the ordered event/version list, a host-controlled selected-version state, Diff for comparing the selected versions, and host action controls for restore/preview. STRATA presents state; the host owns version IDs, ordering, permissions, concurrency and persistence.
- **Organization switching** — a compact Popover + Menu + MenuItem pattern for a small quick-switch list, or Entry + server-rendered form + Button for a full organization selection page. The host owns available organizations, active context, antiforgery, authorization and POST navigation.

These patterns should remain compositions until a repeated, distinct interaction contract demonstrates that a dedicated component is necessary.

## Pages / scenarios — composed examples

- Knowledge workspace — AppShell + PageHeader + navigation + activity and review sections.
- Wiki article — PageHeader + PageLayout + TOC + prose + references and provenance.
- Editorial article — ArticleHeader + Meta + TagList + Prose + Gallery + AuthorBox.
- Internal collaboration — Share (link mode) + AuthorBox + CommentThread.
- Data exploration — FilterBar + DataTable + Pagination + IndexList + RankedList.
- Forms and Kanban — public controls composed into complete interaction examples.

## Rules for future additions

1. Classify before creating: check whether an existing component already owns the responsibility.
2. Do not create custom elements for one-off visual combinations.
3. Keep product-specific data and rules in consumer applications or catalog fixtures.
4. Preserve stable tags, routes, properties and slots.
5. Templates compose public elements; they do not fork their styles or behavior.
6. Use shared deterministic fixtures for catalog demonstrations, not production component defaults.

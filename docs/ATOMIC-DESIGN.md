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
- Editorial: ArticleHeader, SectionHeader, AuthorBox, Share, Comment, CommentThread, Quote, Entry, Gallery, References.
- Content behavior: TOC, ReadingTime, ReadingProgress, BackToTop, HeadingAnchors, ArticleNav.
- Surfaces and interaction: Accordion, Carousel, Modal, Overlay, Tabs, Tab, Drawer, Slideshow, Sticky, Sortable, Grille.

## Templates — reusable page structure

- **AppShell** — application banner, navigation sidebar, responsive navigation behavior and main landmark. It does not own product navigation data or business rules.
- **PageHeader** — page heading hierarchy, breadcrumb, description, metadata and action slots.
- **PageLayout** — editorial reading measure with optional start/end contextual rails.
- **AuthCard** — reusable authentication composition where the consumer owns authentication behavior.

Templates own structural layout and slot contracts, not domain logic.

## Pages / scenarios — composed examples

- Knowledge workspace — AppShell + PageHeader + navigation + activity and review sections.
- Wiki article — PageHeader + PageLayout + TOC + prose + references and provenance.
- Editorial article — ArticleHeader + Meta + TagList + Prose + Gallery + AuthorBox.
- Social interaction — Share + AuthorBox + CommentThread.
- Data exploration — FilterBar + DataTable + Pagination + IndexList + RankedList.
- Forms and Kanban — public controls composed into complete interaction examples.

## Rules for future additions

1. Classify before creating: check whether an existing component already owns the responsibility.
2. Do not create custom elements for one-off visual combinations.
3. Keep product-specific data and rules in consumer applications or catalog fixtures.
4. Preserve stable tags, routes, properties and slots.
5. Templates compose public elements; they do not fork their styles or behavior.
6. Use shared deterministic fixtures for catalog demonstrations, not production component defaults.

# STRATA component catalog

The canonical inventory is `STRATA_COMPONENT_CATALOG` in `packages/components/src/elements/ComponentCatalog.ts`, synchronized with public exports and the interactive catalog registry by executable tests.

## Component profiles

Every catalog entry must declare exactly one consumer profile:

- **wiki** — core knowledge, navigation, forms, data, search, review, provenance, history, audit and app-shell components.
- **media** — media-specific components. Quote is currently the only canonical member.
- **extra** — optional presentation and catalog-oriented components, available through individual `./extras/<name>` entrypoints and excluded from Wiki and Media bundles.

The classification describes packaging and responsibility, not whether a component is supported by the library. The root entry remains available for backwards compatibility. The `./wiki` and `./media` subpath exports are verified against the canonical profile catalog; Extras are imported individually rather than through a combined bundle.

| Profile | Current count | Scope                                                                 | Recommendation                                   |
| ------- | ------------: | --------------------------------------------------------------------- | ------------------------------------------------ |
| wiki    |            90 | Article, navigation, forms, data, search, review, audit and app shell | Recommended for MamayaWiki                       |
| media   |             1 | Quote                                                                 | Opt in when required                             |
| extra   |            12 | Optional presentation and catalog widgets                             | Import only the individual Extras the host needs |

## Actions

Button · IconButton · ButtonGroup · Stepper · Share

## Forms

TextField · Textarea · SearchField · NumberField · DateField · Select · Checkbox · Radio · RadioGroup · Switch · Slider · FileUpload · Fieldset · FormRow · FormActions

## Navigation

NavItem · Tabs · Breadcrumb · Menu · MenuItem · Tree · AppShell · PageHeader

## Feedback

Alert · Badge · EmptyState · Progress · Skeleton · Spinner · Tooltip

## Surfaces

Surface · AuthCard · Dialog · Modal · Drawer · BottomSheet · Popover

## Extras

Sticky · Card · Tile · ThemeToggle · Carousel · Slideshow · Grille · Logo · Ticker · RankedList · Gallery · ViewerSettings.

All 12 are optional catalog components. They are excluded from the Wiki and Media profile bundles and imported individually via `@strata-design-system/components/extras/<name>`. The root entry remains available for backwards compatibility.

## Data & Content

DataTable · DescriptionList · Pagination · CursorPagination · List · ListItem · Accordion · AccordionItem · Avatar · Divider · Prose · CodeBlock

## Editorial

Meta · TagList · SectionHeader · AuthorBox · Comment · CommentThread · ArticleHeader · Entry · Quote · FilterBar · IndexList · PageLayout

## Review, provenance and audit

CopyField · Timeline · Diff · Provenance · ReviewChecklist · RelationshipGraph · UploadQueue · FacetPanel · SearchResult · NotificationItem · AuditEvent · Annotation · Correction · EditorFrame

## Article Navigation

Toc · ReadingTime · ReadingProgress · BackToTop · Cite · References · Hatnote · ArticleNav · HeadingAnchors · Stat · StatGroup

## Contract

Every component documents purpose, anatomy, variants, size, states, accessibility, responsive behavior, tokens, examples and tests. The source implementation, public Lit metadata, canonical inventory, catalog registry and executable tests must remain synchronized. Every canonical entry declares exactly one `wiki`, `media` or `extra` profile via `STRATA_COMPONENT_PROFILES`; profile entrypoints and Extras distribution are covered by `packages/components/test/profiles*.test.ts` and `extras-distribution.test.ts`.

ContextSwitcher is retained only as a legacy root-bundle export and is not part of the canonical catalog or the Wiki profile.

See [Editorial components](EDITORIAL-COMPONENTS.md), [Catalog guide](CATALOG-GUIDE.md), [Design laws](DESIGN-LAWS.md) and [ADR 0002](adr/0002-wiki-media-profiles.md).

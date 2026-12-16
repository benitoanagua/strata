# STRATA component catalog

The canonical inventory is `STRATA_COMPONENT_CATALOG` in `packages/components/src/elements/ComponentCatalog.ts`, synchronized with public exports and the interactive catalog registry by executable tests.

## Component profiles

Every catalog entry must declare exactly one consumer profile:

- **wiki** — default profile for knowledge management, navigation, forms, dashboard/data presentation, articles, review, provenance, history and audit.
- **media** — optional profile for media/editorial presentation components: Carousel, Slideshow, Gallery, Ticker, Grille, RankedList, Share, Slider and AuthorBox.

The classification describes packaging and recommendation, not whether a component is supported by the library. Existing consumers may continue using the root entry. The `./wiki` and `./media` subpath exports are shipped (`src/wiki.ts`, `src/media.ts`) and verified against generated declarations; the ASP.NET adapter additionally emits a `strata-wiki.js` bundle built from the wiki entry. Measured at `0.2.0-next.5`: `strata-wiki.js` ≈ 112 kB vs `strata.js` ≈ 659 kB.

| Profile | Scope                                                                 | Recommendation                            |
| ------- | --------------------------------------------------------------------- | ----------------------------------------- |
| wiki    | Article, navigation, forms, data, search, review, audit and app shell | Recommended for MamayaWiki                |
| media   | Carousel/gallery/slideshow/ticker and supporting editorial widgets    | Opt in when the host needs these elements |

## Actions

Button · IconButton · ButtonGroup · Stepper

## Forms

TextField · Textarea · SearchField · NumberField · DateField · Select · Checkbox · Radio · RadioGroup · Switch · Slider · FileUpload · Fieldset · FormRow · FormActions

## Navigation

NavItem · Tabs · Breadcrumb · Menu · MenuItem · Tree · Sticky · AppShell · PageHeader

## Feedback

Alert · Badge · EmptyState · Progress · Skeleton · Spinner · Tooltip

## Surfaces

Surface · Card · Dialog · Modal · Drawer · BottomSheet · Popover

## Extras

Tile · ThemeToggle · AuthCard · ViewerSettings — opt-in components, always documented in the catalog but excluded from the main entrypoint. Import each individually via `@strata-design-system/components/extras/<name>`.

## Data & Content

DataTable · DescriptionList · Pagination · CursorPagination · List · ListItem · Accordion · Carousel · Slideshow · Grille · Avatar · Divider · Logo · Prose · CodeBlock

## Editorial

Meta · TagList · SectionHeader · AuthorBox · Share · Comment · CommentThread · ArticleHeader · Entry · Quote · Ticker · FilterBar · IndexList · RankedList · Gallery · PageLayout

## Review, provenance and audit

CopyField · Timeline · Diff · Provenance · ReviewChecklist · RelationshipGraph · UploadQueue · FacetPanel · SearchResult · ContextSwitcher · NotificationItem · AuditEvent · Annotation · Correction · EditorFrame

## Article Navigation

Toc · ReadingTime · ReadingProgress · BackToTop · Cite · References · Hatnote · ArticleNav · HeadingAnchors · Stat · StatGroup

## Contract

Every component documents purpose, anatomy, variants, size, states, accessibility, responsive behavior, tokens, examples and tests. The source implementation, public Lit metadata, canonical inventory, catalog registry and executable tests must remain synchronized. Every entry declares exactly one `wiki` or `media` profile via `STRATA_COMPONENT_PROFILES`; profile-based exports are shipped and covered by `packages/components/test/profiles*.test.ts`.

See [Editorial components](EDITORIAL-COMPONENTS.md), [Catalog guide](CATALOG-GUIDE.md), [Design laws](DESIGN-LAWS.md) and [ADR 0002](adr/0002-wiki-media-profiles.md).

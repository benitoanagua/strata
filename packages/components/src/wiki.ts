/**
 * STRATA wiki profile (ADR-0002). Registers only wiki-profile elements;
 * the root entry point (@strata-design-system/components) remains the
 * backwards-compatible full bundle.
 */
import "@strata-design-system/tokens/styles.css";
import "./iconify.js";
import { registerStrataIcons } from "./iconify.js";
import "./main.css";
import "./dirty-guard.js";

registerStrataIcons();

export { StrataAccordion } from "./elements/Accordion/Accordion.js";
export { StrataButton } from "./elements/Button/Button.js";
export { StrataCard } from "./elements/Card/Card.js";
export { StrataCloseButton } from "./elements/CloseButton/CloseButton.js";
export { StrataLogo } from "./elements/Logo/Logo.js";
export { StrataModal } from "./elements/Modal/Modal.js";
export { StrataTile } from "./elements/Tile/Tile.js";
export { StrataTab } from "./elements/Tab/Tab.js";
export { StrataTabs } from "./elements/Tab/Tabs.js";
export { StrataThemeToggle } from "./elements/ThemeToggle/ThemeToggle.js";
export { StrataSticky } from "./elements/Sticky/Sticky.js";
export { StrataSurface } from "./elements/Surface/Surface.js";
export { StrataDivider } from "./elements/Divider/Divider.js";
export { StrataBadge } from "./elements/Badge/Badge.js";
export { StrataEmptyState } from "./elements/EmptyState/EmptyState.js";
export { StrataAlert } from "./elements/Alert/Alert.js";
export { StrataProgress } from "./elements/Progress/Progress.js";
export { StrataSkeleton } from "./elements/Skeleton/Skeleton.js";
export { StrataIconButton } from "./elements/IconButton/IconButton.js";
export { StrataTextField } from "./elements/TextField/TextField.js";
export { StrataTextarea } from "./elements/Textarea/Textarea.js";
export { StrataSelect } from "./elements/Select/Select.js";
export { StrataCheckbox } from "./elements/Checkbox/Checkbox.js";
export { StrataSwitch } from "./elements/Switch/Switch.js";
export { StrataNav } from "./elements/Nav/Nav.js";
export { StrataNavItem } from "./elements/NavItem/NavItem.js";
export { StrataDataTable } from "./elements/DataTable/DataTable.js";
export { StrataDescriptionList } from "./elements/DescriptionList/DescriptionList.js";
export { StrataFieldset } from "./elements/Fieldset/Fieldset.js";
export { StrataFormRow } from "./elements/FormRow/FormRow.js";
export { StrataFormActions } from "./elements/FormActions/FormActions.js";
export { StrataPagination } from "./elements/Pagination/Pagination.js";
export {
  StrataAvatar,
  type StrataAvatarSize,
  type StrataAvatarVariant,
} from "./elements/Avatar/Avatar.js";
export { StrataBreadcrumb } from "./elements/Breadcrumb/Breadcrumb.js";
export { StrataMenu } from "./elements/Menu/Menu.js";
export { StrataMenuItem } from "./elements/MenuItem/MenuItem.js";
export { StrataRadio } from "./elements/Radio/Radio.js";
export { StrataRadioGroup } from "./elements/RadioGroup/RadioGroup.js";
export { StrataSlider } from "./elements/Slider/Slider.js";
export { StrataSearchField } from "./elements/SearchField/SearchField.js";
export { StrataNumberField } from "./elements/NumberField/NumberField.js";
export { StrataDateField } from "./elements/DateField/DateField.js";
export { StrataTooltip } from "./elements/Tooltip/Tooltip.js";
export { StrataPopover } from "./elements/Popover/Popover.js";
export { StrataDrawer } from "./elements/Drawer/Drawer.js";
export { StrataMessageBar } from "./elements/MessageBar/MessageBar.js";
export { StrataList } from "./elements/List/List.js";
export { StrataListItem } from "./elements/ListItem/ListItem.js";
export { StrataSpinner } from "./elements/Spinner/Spinner.js";
export { StrataFileUpload } from "./elements/FileUpload/FileUpload.js";
export { StrataStepper } from "./elements/Stepper/Stepper.js";
export { StrataProse } from "./elements/Prose/Prose.js";
export { StrataMeta } from "./elements/Meta/Meta.js";
export { StrataSectionHeader } from "./elements/SectionHeader/SectionHeader.js";
export { StrataAuthorBox } from "./elements/AuthorBox/AuthorBox.js";
export { StrataShare } from "./elements/Share/Share.js";
export { StrataComment } from "./elements/Comment/Comment.js";
export { StrataCommentThread } from "./elements/Comment/CommentThread.js";
export { StrataArticleHeader } from "./elements/ArticleHeader/ArticleHeader.js";
export { StrataEntry } from "./elements/Entry/Entry.js";
export { StrataFilters } from "./elements/FilterBar/FilterBar.js";
export { StrataIndexList } from "./elements/IndexList/IndexList.js";
export { StrataSortable } from "./elements/Sortable/Sortable.js";
export { StrataPageLayout } from "./elements/PageLayout/PageLayout.js";
export { StrataAppShell } from "./elements/AppShell/AppShell.js";
export { StrataPageHeader } from "./elements/PageHeader/PageHeader.js";
export { StrataAuthCard } from "./elements/AuthCard/AuthCard.js";
export { StrataToc } from "./elements/Toc/Toc.js";
export { StrataReadingTime } from "./elements/ReadingTime/ReadingTime.js";
export { StrataReadingProgress } from "./elements/ReadingProgress/ReadingProgress.js";
export { StrataBackToTop } from "./elements/BackToTop/BackToTop.js";
export { StrataCite } from "./elements/Cite/Cite.js";
export { StrataReferences } from "./elements/References/References.js";
export { StrataHatnote } from "./elements/Hatnote/Hatnote.js";
export { StrataArticleNav } from "./elements/ArticleNav/ArticleNav.js";
export { StrataHeadingAnchors } from "./elements/HeadingAnchors/HeadingAnchors.js";
export { StrataTree } from "./elements/Tree/Tree.js";
export { StrataViewerSettings } from "./elements/ViewerSettings/ViewerSettings.js";
export { StrataCopyField } from "./elements/CopyField/CopyField.js";
export { StrataTimeline } from "./elements/Timeline/Timeline.js";
export { StrataDiff } from "./elements/Diff/Diff.js";
export { StrataProvenance } from "./elements/Provenance/Provenance.js";
export { StrataReviewChecklist } from "./elements/ReviewChecklist/ReviewChecklist.js";
export { StrataCursorPagination } from "./elements/CursorPagination/CursorPagination.js";
export { StrataAnnotation } from "./elements/Annotation/Annotation.js";
export { StrataUploadQueue } from "./elements/UploadQueue/UploadQueue.js";
export { StrataRelationshipGraph } from "./elements/RelationshipGraph/RelationshipGraph.js";
export { StrataFacetPanel } from "./elements/FacetPanel/FacetPanel.js";
export { StrataSearchResult } from "./elements/SearchResult/SearchResult.js";
export { StrataContextSwitcher } from "./elements/ContextSwitcher/ContextSwitcher.js";
export { StrataNotificationItem } from "./elements/NotificationItem/NotificationItem.js";
export { StrataAuditEvent } from "./elements/AuditEvent/AuditEvent.js";
export { StrataAuditTimeline } from "./elements/AuditTimeline/AuditTimeline.js";
export { StrataCodeBlock } from "./elements/CodeBlock/CodeBlock.js";
export { StrataCorrection } from "./elements/Correction/Correction.js";
export { StrataStat } from "./elements/Stat/Stat.js";
export { StrataStatGroup } from "./elements/StatGroup/StatGroup.js";
export { StrataEditorFrame } from "./elements/EditorFrame/EditorFrame.js";

export const STRATA_WIKI_TAGS = [
  "strata-accordion",
  "strata-button",
  "strata-card",
  "strata-close-button",
  "strata-logo",
  "strata-modal",
  "strata-tile",
  "strata-tab",
  "strata-tabs",
  "strata-theme-toggle",
  "strata-sticky",
  "strata-surface",
  "strata-divider",
  "strata-badge",
  "strata-empty-state",
  "strata-alert",
  "strata-progress",
  "strata-skeleton",
  "strata-icon-button",
  "strata-text-field",
  "strata-textarea",
  "strata-select",
  "strata-checkbox",
  "strata-switch",
  "strata-nav",
  "strata-nav-item",
  "strata-data-table",
  "strata-description-list",
  "strata-fieldset",
  "strata-form-row",
  "strata-form-actions",
  "strata-pagination",
  "strata-avatar",
  "strata-breadcrumb",
  "strata-menu",
  "strata-menu-item",
  "strata-radio",
  "strata-radio-group",
  "strata-slider",
  "strata-search-field",
  "strata-number-field",
  "strata-date-field",
  "strata-tooltip",
  "strata-popover",
  "strata-drawer",
  "strata-message-bar",
  "strata-list",
  "strata-list-item",
  "strata-spinner",
  "strata-file-upload",
  "strata-stepper",
  "strata-prose",
  "strata-meta",
  "strata-section-header",
  "strata-author-box",
  "strata-share",
  "strata-comment",
  "strata-comment-thread",
  "strata-article-header",
  "strata-entry",
  "strata-filters",
  "strata-index-list",
  "strata-sortable",
  "strata-page-layout",
  "strata-app-shell",
  "strata-page-header",
  "strata-auth-card",
  "strata-toc",
  "strata-reading-time",
  "strata-reading-progress",
  "strata-back-to-top",
  "strata-cite",
  "strata-references",
  "strata-hatnote",
  "strata-article-nav",
  "strata-heading-anchors",
  "strata-tree",
  "strata-viewer-settings",
  "strata-copy-field",
  "strata-timeline",
  "strata-diff",
  "strata-provenance",
  "strata-review-checklist",
  "strata-cursor-pagination",
  "strata-annotation",
  "strata-upload-queue",
  "strata-relationship-graph",
  "strata-facet-panel",
  "strata-search-result",
  "strata-context-switcher",
  "strata-notification-item",
  "strata-audit-event",
  "strata-code-block",
  "strata-correction",
  "strata-stat",
  "strata-stat-group",
  "strata-editor-frame",
] as const;

export type {
  StrataComponentName,
  StrataProfile,
} from "./elements/ComponentCatalog.js";
export {
  STRATA_COMPONENT_CATALOG,
  STRATA_COMPONENT_PROFILES,
  strataComponentsForProfile,
} from "./elements/ComponentCatalog.js";

export { addCollection, addIcon, registerStrataIcons } from "./iconify.js";
export {
  installStrataDirtyGuard,
  strataDirtyGuardMessage,
} from "./dirty-guard.js";
export type { StrataIconName } from "./types/iconify.js";

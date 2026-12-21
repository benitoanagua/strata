import "iconify-icon";
import { registerStrataIcons } from "../iconify.js";
import "./AppShell/AppShell.js";
import "./PageHeader/PageHeader.js";
import "./AuthCard/AuthCard.js";
import "./CopyField/CopyField.js";
import "./Timeline/Timeline.js";
import "./Diff/Diff.js";
import "./Provenance/Provenance.js";
import "./ReviewChecklist/ReviewChecklist.js";
import "./CursorPagination/CursorPagination.js";
import "./Annotation/Annotation.js";
import "./UploadQueue/UploadQueue.js";
import "./RelationshipGraph/RelationshipGraph.js";
import "./FacetPanel/FacetPanel.js";
import "./SearchResult/SearchResult.js";
import "./ContextSwitcher/ContextSwitcher.js";
import "./NotificationItem/NotificationItem.js";
import "./AuditEvent/AuditEvent.js";

registerStrataIcons();

export { addCollection, addIcon, registerStrataIcons } from "../iconify.js";

export { StrataAppShell } from "./AppShell/AppShell.js";
export { StrataPageHeader } from "./PageHeader/PageHeader.js";
export { StrataAuthCard } from "./AuthCard/AuthCard.js";
export { StrataCopyField } from "./CopyField/CopyField.js";
export {
  StrataTimeline,
  type StrataTimelineEvent,
} from "./Timeline/Timeline.js";
export { StrataDiff } from "./Diff/Diff.js";
export { StrataCodeBlock } from "./CodeBlock/CodeBlock.js";
export { StrataCorrection } from "./Correction/Correction.js";
export { StrataStat } from "./Stat/Stat.js";
export { StrataStatGroup } from "./StatGroup/StatGroup.js";
export { StrataEditorFrame } from "./EditorFrame/EditorFrame.js";
export {
  StrataProvenance,
  type StrataProvenanceItem,
} from "./Provenance/Provenance.js";
export {
  StrataReviewChecklist,
  type StrataReviewCheck,
  type StrataReviewCheckStatus,
} from "./ReviewChecklist/ReviewChecklist.js";
export { StrataAccordion } from "./Accordion/Accordion.js";
export { StrataAccordionItem } from "./Accordion/AccordionItem.js";
export { StrataButton } from "./Button/Button.js";
export { StrataCloseButton } from "./CloseButton/CloseButton.js";
export type { StrataCard } from "./Card/Card.js";
export type { StrataCarousel } from "./Carousel/Carousel.js";
export type { StrataSlideshow } from "./Slideshow/Slideshow.js";
export { StrataSticky } from "./Sticky/Sticky.js";
export type { StrataGrille } from "./Grille/Grille.js";
export type { StrataGrilleItem } from "./Grille/GrilleItem.js";
export type { StrataLogo } from "./Logo/Logo.js";
export type { StrataTile } from "./Tile/Tile.js";
export { StrataModal } from "./Modal/Modal.js";
export { StrataTab } from "./Tab/Tab.js";
export { StrataTabPanel } from "./Tab/TabPanel.js";
export { StrataTabs } from "./Tab/Tabs.js";
export type { StrataThemeToggle } from "./ThemeToggle/ThemeToggle.js";
export { StrataSurface } from "./Surface/Surface.js";
export { StrataDivider } from "./Divider/Divider.js";
export { StrataBadge } from "./Badge/Badge.js";
export { StrataEmptyState } from "./EmptyState/EmptyState.js";
export { StrataAlert } from "./Alert/Alert.js";
export { StrataProgress } from "./Progress/Progress.js";
export { StrataSkeleton } from "./Skeleton/Skeleton.js";
export { StrataIconButton } from "./IconButton/IconButton.js";
export { StrataTextField } from "./TextField/TextField.js";
export { StrataTextarea } from "./Textarea/Textarea.js";
export { StrataSelect } from "./Select/Select.js";
export { StrataCheckbox } from "./Checkbox/Checkbox.js";
export { StrataSwitch } from "./Switch/Switch.js";
export { StrataNav } from "./Nav/Nav.js";
export { StrataNavItem } from "./NavItem/NavItem.js";
export { StrataDataTable } from "./DataTable/DataTable.js";
export { StrataDescriptionList } from "./DescriptionList/DescriptionList.js";
export { StrataFieldset } from "./Fieldset/Fieldset.js";
export { StrataFormRow } from "./FormRow/FormRow.js";
export { StrataFormActions } from "./FormActions/FormActions.js";
export { StrataPagination } from "./Pagination/Pagination.js";
export { StrataCursorPagination } from "./CursorPagination/CursorPagination.js";
export { StrataAnnotation } from "./Annotation/Annotation.js";
export {
  StrataUploadQueue,
  type StrataUploadItem,
  type StrataUploadStatus,
} from "./UploadQueue/UploadQueue.js";
export {
  StrataRelationshipGraph,
  type StrataRelationshipNode,
  type StrataRelationshipEdge,
} from "./RelationshipGraph/RelationshipGraph.js";
export {
  StrataFacetPanel,
  type StrataFacet,
  type StrataFacetOption,
} from "./FacetPanel/FacetPanel.js";
export { StrataSearchResult } from "./SearchResult/SearchResult.js";
export {
  StrataContextSwitcher,
  type StrataContextOption,
} from "./ContextSwitcher/ContextSwitcher.js";
export { StrataNotificationItem } from "./NotificationItem/NotificationItem.js";
export {
  StrataAuditEvent,
  type StrataAuditEventType,
  type StrataAuditEventVariant,
} from "./AuditEvent/AuditEvent.js";
export {
  StrataAuditTimeline,
  type StrataAuditTimelineEvent,
} from "./AuditTimeline/AuditTimeline.js";

export {
  StrataAvatar,
  type StrataAvatarSize,
  type StrataAvatarVariant,
} from "./Avatar/Avatar.js";
export { StrataBreadcrumb } from "./Breadcrumb/Breadcrumb.js";
export { StrataMenu } from "./Menu/Menu.js";
export { StrataMenuItem } from "./MenuItem/MenuItem.js";
export { StrataRadio } from "./Radio/Radio.js";
export { StrataRadioGroup } from "./RadioGroup/RadioGroup.js";
export { StrataSlider } from "./Slider/Slider.js";
export { StrataSearchField } from "./SearchField/SearchField.js";
export { StrataNumberField } from "./NumberField/NumberField.js";
export { StrataDateField } from "./DateField/DateField.js";
export { StrataTooltip } from "./Tooltip/Tooltip.js";
export { StrataPopover } from "./Popover/Popover.js";
export { StrataDrawer } from "./Drawer/Drawer.js";
export { StrataMessageBar } from "./MessageBar/MessageBar.js";
export { StrataList } from "./List/List.js";
export { StrataListItem } from "./ListItem/ListItem.js";
export { StrataSpinner } from "./Spinner/Spinner.js";
export { StrataFileUpload } from "./FileUpload/FileUpload.js";
export { StrataStepper } from "./Stepper/Stepper.js";
export { StrataProse } from "./Prose/Prose.js";
export { StrataMeta } from "./Meta/Meta.js";
export { StrataSectionHeader } from "./SectionHeader/SectionHeader.js";
export { StrataAuthorBox } from "./AuthorBox/AuthorBox.js";
export { StrataShare } from "./Share/Share.js";
export { StrataComment } from "./Comment/Comment.js";
export { StrataCommentThread } from "./Comment/CommentThread.js";
export { StrataArticleHeader } from "./ArticleHeader/ArticleHeader.js";
export { StrataEntry } from "./Entry/Entry.js";
export { StrataQuote } from "./Quote/Quote.js";
export { StrataTicker } from "./Ticker/Ticker.js";
export { StrataFilterBar, StrataFilters } from "./FilterBar/FilterBar.js";
export { StrataIndexList } from "./IndexList/IndexList.js";
export { StrataRankedList } from "./RankedList/RankedList.js";
export { StrataGallery } from "./Gallery/Gallery.js";
export { StrataSortable } from "./Sortable/Sortable.js";

export { StrataPageLayout } from "./PageLayout/PageLayout.js";

export { StrataToc } from "./Toc/Toc.js";
export { StrataReadingTime } from "./ReadingTime/ReadingTime.js";
export { StrataReadingProgress } from "./ReadingProgress/ReadingProgress.js";
export { StrataBackToTop } from "./BackToTop/BackToTop.js";
export { StrataCite } from "./Cite/Cite.js";
export { StrataReferences } from "./References/References.js";
export { StrataHatnote } from "./Hatnote/Hatnote.js";
export { StrataArticleNav } from "./ArticleNav/ArticleNav.js";
export { StrataHeadingAnchors } from "./HeadingAnchors/HeadingAnchors.js";
export { StrataTree } from "./Tree/Tree.js";
export type { StrataViewerSettings } from "./ViewerSettings/ViewerSettings.js";
export { STRATA_SHARE_NETWORKS } from "./Share/Share.js";
export {
  STRATA_COMPONENT_CATALOG,
  STRATA_COMPONENT_PROFILES,
  strataComponentsForProfile,
} from "./ComponentCatalog.js";
export type { StrataComponentName, StrataProfile } from "./ComponentCatalog.js";
export type { StrataIconName } from "../types/iconify.js";
export type {
  StrataTreeNode,
  TreeSelectDetail,
  TreeSelectionDetail,
  TreeToggleDetail,
  StrataTreeSelectEvent,
  StrataTreeSelectionEvent,
  StrataTreeToggleEvent,
} from "../types/tree.js";
export type {
  ViewerMotionPreference,
  ViewerSettingsValue,
  ViewerSurfacePreference,
  ViewerThemePreference,
  ViewerViewportPreference,
} from "../types/viewer-settings.js";

// Global element typing is kept here so IDEs know every public element.
declare global {
  interface HTMLElementTagNameMap {
    "strata-sortable": import("./Sortable/Sortable.js").StrataSortable;
    "strata-toc": import("./Toc/Toc.js").StrataToc;
    "strata-reading-time": import("./ReadingTime/ReadingTime.js").StrataReadingTime;
    "strata-reading-progress": import("./ReadingProgress/ReadingProgress.js").StrataReadingProgress;
    "strata-back-to-top": import("./BackToTop/BackToTop.js").StrataBackToTop;
    "strata-cite": import("./Cite/Cite.js").StrataCite;
    "strata-references": import("./References/References.js").StrataReferences;
    "strata-hatnote": import("./Hatnote/Hatnote.js").StrataHatnote;
    "strata-article-nav": import("./ArticleNav/ArticleNav.js").StrataArticleNav;
    "strata-heading-anchors": import("./HeadingAnchors/HeadingAnchors.js").StrataHeadingAnchors;
    "strata-tree": import("./Tree/Tree.js").StrataTree;
    "strata-viewer-settings": import("./ViewerSettings/ViewerSettings.js").StrataViewerSettings;
    "strata-copy-field": import("./CopyField/CopyField.js").StrataCopyField;
    "strata-timeline": import("./Timeline/Timeline.js").StrataTimeline;
    "strata-diff": import("./Diff/Diff.js").StrataDiff;
    "strata-code-block": import("./CodeBlock/CodeBlock.js").StrataCodeBlock;
    "strata-correction": import("./Correction/Correction.js").StrataCorrection;
    "strata-stat": import("./Stat/Stat.js").StrataStat;
    "strata-stat-group": import("./StatGroup/StatGroup.js").StrataStatGroup;
    "strata-editor-frame": import("./EditorFrame/EditorFrame.js").StrataEditorFrame;
    "strata-provenance": import("./Provenance/Provenance.js").StrataProvenance;
    "strata-review-checklist": import("./ReviewChecklist/ReviewChecklist.js").StrataReviewChecklist;
    "strata-meta": import("./Meta/Meta.js").StrataMeta;
    "strata-section-header": import("./SectionHeader/SectionHeader.js").StrataSectionHeader;
    "strata-author-box": import("./AuthorBox/AuthorBox.js").StrataAuthorBox;
    "strata-share": import("./Share/Share.js").StrataShare;
    "strata-comment": import("./Comment/Comment.js").StrataComment;
    "strata-comment-thread": import("./Comment/CommentThread.js").StrataCommentThread;
    "strata-article-header": import("./ArticleHeader/ArticleHeader.js").StrataArticleHeader;
    "strata-entry": import("./Entry/Entry.js").StrataEntry;
    "strata-quote": import("./Quote/Quote.js").StrataQuote;
    "strata-ticker": import("./Ticker/Ticker.js").StrataTicker;
    "strata-filter-bar": import("./FilterBar/FilterBar.js").StrataFilterBar;
    "strata-filters": import("./FilterBar/FilterBar.js").StrataFilters;
    "strata-index-list": import("./IndexList/IndexList.js").StrataIndexList;
    "strata-ranked-list": import("./RankedList/RankedList.js").StrataRankedList;
    "strata-gallery": import("./Gallery/Gallery.js").StrataGallery;
    "strata-page-layout": import("./PageLayout/PageLayout.js").StrataPageLayout;
    "strata-app-shell": import("./AppShell/AppShell.js").StrataAppShell;
    "strata-page-header": import("./PageHeader/PageHeader.js").StrataPageHeader;
    "strata-auth-card": import("./AuthCard/AuthCard.js").StrataAuthCard;
    "strata-accordion": import("./Accordion/Accordion.js").StrataAccordion;
    "strata-accordion-item": import("./Accordion/AccordionItem.js").StrataAccordionItem;
    "strata-button": import("./Button/Button.js").StrataButton;
    "strata-close-button": import("./CloseButton/CloseButton.js").StrataCloseButton;
    "strata-card": import("./Card/Card.js").StrataCard;
    "strata-carousel": import("./Carousel/Carousel.js").StrataCarousel;
    "strata-slideshow": import("./Slideshow/Slideshow.js").StrataSlideshow;
    "strata-sticky": import("./Sticky/Sticky.js").StrataSticky;
    "strata-grille": import("./Grille/Grille.js").StrataGrille;
    "strata-grille-item": import("./Grille/GrilleItem.js").StrataGrilleItem;
    "strata-logo": import("./Logo/Logo.js").StrataLogo;
    "strata-modal": import("./Modal/Modal.js").StrataModal;
    "strata-tab": import("./Tab/Tab.js").StrataTab;
    "strata-tab-panel": import("./Tab/TabPanel.js").StrataTabPanel;
    "strata-tabs": import("./Tab/Tabs.js").StrataTabs;
    "strata-theme-toggle": import("./ThemeToggle/ThemeToggle.js").StrataThemeToggle;
    "strata-surface": import("./Surface/Surface.js").StrataSurface;
    "strata-divider": import("./Divider/Divider.js").StrataDivider;
    "strata-badge": import("./Badge/Badge.js").StrataBadge;
    "strata-empty-state": import("./EmptyState/EmptyState.js").StrataEmptyState;
    "strata-alert": import("./Alert/Alert.js").StrataAlert;
    "strata-progress": import("./Progress/Progress.js").StrataProgress;
    "strata-skeleton": import("./Skeleton/Skeleton.js").StrataSkeleton;
    "strata-icon-button": import("./IconButton/IconButton.js").StrataIconButton;
    "strata-text-field": import("./TextField/TextField.js").StrataTextField;
    "strata-textarea": import("./Textarea/Textarea.js").StrataTextarea;
    "strata-select": import("./Select/Select.js").StrataSelect;
    "strata-checkbox": import("./Checkbox/Checkbox.js").StrataCheckbox;
    "strata-switch": import("./Switch/Switch.js").StrataSwitch;
    "strata-nav": import("./Nav/Nav.js").StrataNav;
    "strata-nav-item": import("./NavItem/NavItem.js").StrataNavItem;
    "strata-data-table": import("./DataTable/DataTable.js").StrataDataTable;
    "strata-description-list": import("./DescriptionList/DescriptionList.js").StrataDescriptionList;
    "strata-fieldset": import("./Fieldset/Fieldset.js").StrataFieldset;
    "strata-form-row": import("./FormRow/FormRow.js").StrataFormRow;
    "strata-form-actions": import("./FormActions/FormActions.js").StrataFormActions;
    "strata-pagination": import("./Pagination/Pagination.js").StrataPagination;
    "strata-cursor-pagination": import("./CursorPagination/CursorPagination.js").StrataCursorPagination;
    "strata-annotation": import("./Annotation/Annotation.js").StrataAnnotation;
    "strata-upload-queue": import("./UploadQueue/UploadQueue.js").StrataUploadQueue;
    "strata-relationship-graph": import("./RelationshipGraph/RelationshipGraph.js").StrataRelationshipGraph;
    "strata-facet-panel": import("./FacetPanel/FacetPanel.js").StrataFacetPanel;
    "strata-search-result": import("./SearchResult/SearchResult.js").StrataSearchResult;
    "strata-context-switcher": import("./ContextSwitcher/ContextSwitcher.js").StrataContextSwitcher;
    "strata-notification-item": import("./NotificationItem/NotificationItem.js").StrataNotificationItem;
    "strata-audit-event": import("./AuditEvent/AuditEvent.js").StrataAuditEvent;
    "strata-audit-timeline": import("./AuditTimeline/AuditTimeline.js").StrataAuditTimeline;
    "strata-avatar": import("./Avatar/Avatar.js").StrataAvatar;
    "strata-breadcrumb": import("./Breadcrumb/Breadcrumb.js").StrataBreadcrumb;
    "strata-menu": import("./Menu/Menu.js").StrataMenu;
    "strata-menu-item": import("./MenuItem/MenuItem.js").StrataMenuItem;
    "strata-radio": import("./Radio/Radio.js").StrataRadio;
    "strata-radio-group": import("./RadioGroup/RadioGroup.js").StrataRadioGroup;
    "strata-slider": import("./Slider/Slider.js").StrataSlider;
    "strata-search-field": import("./SearchField/SearchField.js").StrataSearchField;
    "strata-number-field": import("./NumberField/NumberField.js").StrataNumberField;
    "strata-date-field": import("./DateField/DateField.js").StrataDateField;
    "strata-tooltip": import("./Tooltip/Tooltip.js").StrataTooltip;
    "strata-popover": import("./Popover/Popover.js").StrataPopover;
    "strata-drawer": import("./Drawer/Drawer.js").StrataDrawer;
    "strata-message-bar": import("./MessageBar/MessageBar.js").StrataMessageBar;
    "strata-list": import("./List/List.js").StrataList;
    "strata-list-item": import("./ListItem/ListItem.js").StrataListItem;
    "strata-spinner": import("./Spinner/Spinner.js").StrataSpinner;
    "strata-file-upload": import("./FileUpload/FileUpload.js").StrataFileUpload;
    "strata-stepper": import("./Stepper/Stepper.js").StrataStepper;
    "strata-prose": import("./Prose/Prose.js").StrataProse;
  }
}

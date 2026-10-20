import { accordionGroupMetadata } from "./content/accordion-group/accordion-group.metadata.js";
import { accordionPanelMetadata } from "./content/accordion-panel/accordion-panel.metadata.js";
import { alertMessageMetadata } from "./messaging/alert-message/alert-message.metadata.js";
import { appPaginationMetadata } from "./navigation/app-pagination/app-pagination.metadata.js";
import { baseIconMetadata } from "./icon/base-icon/base-icon.metadata.js";
import { baseModalMetadata } from "./messaging/base-modal/base-modal.metadata.js";
import { breadcrumbItemMetadata } from "./navigation/breadcrumb-item/breadcrumb-item.metadata.js";
import { breadcrumbListMetadata } from "./navigation/breadcrumb-list/breadcrumb-list.metadata.js";
import { formButtonGroupMetadata } from "./form/form-button-group/form-button-group.metadata.js";
import { chartLegendMetadata } from "./chart/chart-legend/chart-legend.metadata.js";
import { comboBoxMetadata } from "./content/combo-box/combo-box.metadata.js";
import { conditionalWrapperMetadata } from "./general/conditional-wrapper/conditional-wrapper.metadata.js";
import { confirmDialogMetadata } from "./messaging/confirm-dialog/confirm-dialog.metadata.js";
import { contentCardColumnsMetadata } from "./content/content-card-columns/content-card-columns.metadata.js";
import { contentCardFooterMetadata } from "./content/content-card-footer/content-card-footer.metadata.js";
import { contentCardHeaderMetadata } from "./content/content-card-header/content-card-header.metadata.js";
import { contentCardMetadata } from "./content/content-card/content-card.metadata.js";
import { contentCardSectionMetadata } from "./content/content-card-section/content-card-section.metadata.js";
import { contentSeparatorMetadata } from "./content/content-separator/content-separator.metadata.js";
import { copyContentMetadata } from "./interaction/copy-content/copy-content.metadata.js";
import { dataTableMetadata } from "./content/data-table/data-table.metadata.js";
import { displayDateMetadata } from "./content/display-date/display-date.metadata.js";
import { donutChartMetadata } from "./chart/donut-chart/donut-chart.metadata.js";
import { dropdownMenuButtonMetadata } from "./interaction/dropdown-menu-button/dropdown-menu-button.metadata.js";
import { dropdownMenuDividerMetadata } from "./interaction/dropdown-menu-divider/dropdown-menu-divider.metadata.js";
import { dropdownMenuLinkMetadata } from "./interaction/dropdown-menu-link/dropdown-menu-link.metadata.js";
import { dropdownMenuTitleMetadata } from "./interaction/dropdown-menu-title/dropdown-menu-title.metadata.js";
import { dropdownMenuMetadata } from "./interaction/dropdown-menu/dropdown-menu.metadata.js";
import { expandableTextMetadata } from "./content/expandable-text/expandable-text.metadata.js";
import { flashMessagesMetadata } from "./content/flash-messages/flash-messages.metadata.js";
import { floatingDetailsMetadata } from "./content/floating-details/floating-details.metadata.js";
import { formActionsMetadata } from "./form/form-actions/form-actions.metadata.js";
import { formCheckboxGroupMetadata } from "./form/form-checkbox-group/form-checkbox-group.metadata.js";
import { formCheckboxMetadata } from "./form/form-checkbox/form-checkbox.metadata.js";
import { formComboBoxMetadata } from "./form/form-combo-box/form-combo-box.metadata.js";
import { formDateMetadata } from "./form/form-date/form-date.metadata.js";
import { formFieldMetadata } from "./form/form-field/form-field.metadata.js";
import { formFieldsetMetadata } from "./form/form-fieldset/form-fieldset.metadata.js";
import { formFileMetadata } from "./form/form-file/form-file.metadata.js";
import { formFlowMetadata } from "./form/form-flow/form-flow.metadata.js";
import { formInputGroupMetadata } from "./form/form-input-group/form-input-group.metadata.js";
import { formInputMetadata } from "./form/form-input/form-input.metadata.js";
import { formLabelMetadata } from "./form/form-label/form-label.metadata.js";
import { formLayoutMetadata } from "./form/form-layout/form-layout.metadata.js";
import { formRadioGroupMetadata } from "./form/form-radio-group/form-radio-group.metadata.js";
import { formScreenMetadata } from "./form/form-screen/form-screen.metadata.js";
import { formSelectMetadata } from "./form/form-select/form-select.metadata.js";
import { formTextareaMetadata } from "./form/form-textarea/form-textarea.metadata.js";
import { formWrapperMetadata } from "./form/form-wrapper/form-wrapper.metadata.js";
import { imageTagMetadata } from "./display/image-tag/image-tag.metadata.js";
import { linkTagMetadata } from "./interaction/link-tag/link-tag.metadata.js";
import { loadingIndicatorMetadata } from "./content/loading-indicator/loading-indicator.metadata.js";
import { loadingSpinnerMetadata } from "./content/loading-spinner/loading-spinner.metadata.js";
import { loadingSkeletonIndicatorMetadata } from "./interaction/skeleton-indicator/loading-skeleton-indicator.metadata.js";
import { loadingSkeletonMetadata } from "./interaction/skeleton-loader/loading-skeleton.metadata.js";
import { modalControllerMetadata } from "./messaging/modal-controller/modal-controller.metadata.js";
import { modalDialogActionsMetadata } from "./messaging/modal-dialog-actions/modal-dialog-actions.metadata.js";
import { modalDialogMetadata } from "./messaging/modal-dialog/modal-dialog.metadata.js";
import { modalDialogTitleMetadata } from "./messaging/modal-dialog-title/modal-dialog-title.metadata.js";
import { noneFoundMetadata } from "./content/none-found/none-found.metadata.js";
import { notificationHandlerMetadata } from "./messaging/notification-handler/notification-handler.metadata.js";
import { overlaySheetMetadata } from "./messaging/overlay-sheet/overlay-sheet.metadata.js";
import { pillBadgeMetadata } from "./messaging/pill-badge/pill-badge.metadata.js";
import { progressBarMetadata } from "./chart/progress-bar/progress-bar.metadata.js";
import { relativeDateMetadata } from "./content/relative-date/relative-date.metadata.js";
import { searchableListMetadata } from "./content/searchable-list/searchable-list.metadata.js";
import { sparkBarMetadata } from "./chart/spark-bar/spark-bar.metadata.js";
import { starRatingMetadata } from "./interaction/star-rating/star-rating.metadata.js";
import { stepIndicatorMetadata } from "./messaging/step-indicator/step-indicator.metadata.js";
import { summaryDetailsMetadata } from "./content/summary-details/summary-details.metadata.js";
import { tabGroupMetadata } from "./content/tab-group/tab-group.metadata.js";
import { tabItemMetadata } from "./content/tab-item/tab-item.metadata.js";
import { uiButtonMetadata } from "./interaction/ui-button/ui-button.metadata.js";
import { userAvatarsMetadata } from "./display/user-avatars/user-avatars.metadata.js";

// Components that resolve source-backed snippets from a component-local folder.
const componentSourceBases = {
	"form-wrapper": new URL("./form/form-wrapper/", import.meta.url),
};

// Components with shared metadata for docs, snippets, and future CLI commands.
const componentMetadataRecords = [
	accordionGroupMetadata,
	accordionPanelMetadata,
	alertMessageMetadata,
	appPaginationMetadata,
	baseIconMetadata,
	baseModalMetadata,
	breadcrumbItemMetadata,
	breadcrumbListMetadata,
	formButtonGroupMetadata,
	chartLegendMetadata,
	comboBoxMetadata,
	conditionalWrapperMetadata,
	confirmDialogMetadata,
	contentCardColumnsMetadata,
	contentCardFooterMetadata,
	contentCardHeaderMetadata,
	contentCardMetadata,
	contentCardSectionMetadata,
	contentSeparatorMetadata,
	copyContentMetadata,
	dataTableMetadata,
	displayDateMetadata,
	donutChartMetadata,
	dropdownMenuButtonMetadata,
	dropdownMenuDividerMetadata,
	dropdownMenuLinkMetadata,
	dropdownMenuMetadata,
	dropdownMenuTitleMetadata,
	expandableTextMetadata,
	flashMessagesMetadata,
	floatingDetailsMetadata,
	formActionsMetadata,
	formCheckboxGroupMetadata,
	formCheckboxMetadata,
	formComboBoxMetadata,
	formDateMetadata,
	formFieldMetadata,
	formFieldsetMetadata,
	formFileMetadata,
	formFlowMetadata,
	formInputGroupMetadata,
	formInputMetadata,
	formLabelMetadata,
	formLayoutMetadata,
	formRadioGroupMetadata,
	formScreenMetadata,
	formSelectMetadata,
	formTextareaMetadata,
	formWrapperMetadata,
	imageTagMetadata,
	linkTagMetadata,
	loadingIndicatorMetadata,
	loadingSpinnerMetadata,
	loadingSkeletonIndicatorMetadata,
	loadingSkeletonMetadata,
	modalControllerMetadata,
	modalDialogActionsMetadata,
	modalDialogMetadata,
	modalDialogTitleMetadata,
	noneFoundMetadata,
	notificationHandlerMetadata,
	overlaySheetMetadata,
	pillBadgeMetadata,
	progressBarMetadata,
	relativeDateMetadata,
	searchableListMetadata,
	sparkBarMetadata,
	starRatingMetadata,
	stepIndicatorMetadata,
	summaryDetailsMetadata,
	tabGroupMetadata,
	tabItemMetadata,
	uiButtonMetadata,
	userAvatarsMetadata,
];

// Public metadata records with links to each component's source.
export const componentMetadata = componentMetadataRecords.map((component) => ({
	...component,
	_sourceBaseUrl: componentSourceBases[component.name],
}));

// Components keyed by kebab-case tag name for direct lookup.
export const componentMetadataByName = Object.fromEntries(
	componentMetadata.map((component) => [component.name, component]),
);

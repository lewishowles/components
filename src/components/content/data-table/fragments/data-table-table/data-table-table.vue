<template>
	<div
		:class="scrollIndicatorClasses"
		data-part="scroll-indicators"
		data-test="data-table-scroll-indicators"
	>
		<define-template v-slot="{ row, rowIndex, link }">
			<component
				:is="link.component"
				v-bind="link.attributes"
				class="after:absolute after:inset-0 after:content-[''] focus-visible:shadow-none"
				data-part="row-link"
				data-test="data-table-row-link"
			>
				<span class="sr-only">
					<slot name="row-link-label" v-bind="{ row: getRawRow(row), rowNumber: rowIndex + 1 }">
						<template v-if="primaryColumnKey">
							{{ getRowContent(row, primaryColumnKey) }}
						</template>
						<template v-else>View row {{ rowIndex + 1 }}</template>
					</slot>
				</span>
			</component>
		</define-template>

		<div
			ref="tableScrollWrapper"
			class="relative overflow-x-auto @max-xl/data-table:overflow-x-visible"
			data-part="scroll-region"
			data-test="data-table-scroll-region"
			v-bind="getScrollRegionAttributes()"
		>
			<table
				v-show="haveTableContent"
				class="w-full @max-xl/data-table:block"
				role="table"
				data-test="data-table-table"
			>
				<caption
					v-if="hasCaption() || (enableSort && sortedColumn)"
					:id="captionId"
					class="text-start italic"
					:class="{ 'mb-2': hasCaption() }"
				>
					<slot name="caption" />

					<span v-if="enableSort && sortedColumn" class="sr-only">
						<slot
							name="sorted-hint"
							v-bind="{
								sortedColumn: getColumnLabel(sortedColumn),
								ascending: isAscending,
							}"
						>
							Sorted by {{ getColumnLabel(sortedColumn) }}
							<template v-if="isAscending">ascending</template>
							<template v-else>descending</template>
						</slot>
					</span>
				</caption>

				<thead class="@max-xl/data-table:sr-only" role="rowgroup">
					<tr class="border-border-strong border-b" role="row">
						<th v-if="enableSelection" scope="col" role="columnheader" class="w-px px-4">
							<!-- The card layout hides the select-all checkbox,
							so this keeps a header for the selection column and
							each card's checkbox still pairs with the right
							column header. -->
							<span class="hidden @max-xl/data-table:sr-only @max-xl/data-table:block">
								<slot name="select-all-rows-label">Select all rows</slot>
							</span>

							<form-checkbox
								v-bind="{
									displayLabel: false,
									indeterminate: selectAllIndeterminate,
									showOptionalIndicator: false,
								}"
								v-model="selectAllRows"
								class="shrink @max-xl/data-table:hidden"
								data-test="data-table-select-all-rows"
								@change="toggleAllRows"
							>
								<slot name="select-all-rows-label">Select all rows</slot>
							</form-checkbox>
						</th>
						<th
							v-for="(column, columnKey) in visibleColumnDefinitions"
							:key="columnKey"
							v-bind="{ 'aria-sort': getColumnSortDirection(columnKey) }"
							scope="col"
							role="columnheader"
							class="py-4"
							:class="[
								{
									'ps-3': !isColumnSortable(column) && !column.first,
									'pe-3': !isColumnSortable(column) && !column.last,
									'text-start': column.align !== 'right',
									'text-end': column.align === 'right',
								},
								!isColumnSortable(column) ? getHeadingClasses(column) : null,
							]"
							data-test="data-table-heading"
						>
							<!-- The card layout hides the sort button, so this
							keeps the column label available to screen
							readers. -->
							<span
								v-if="isColumnSortable(column)"
								class="hidden @max-xl/data-table:sr-only @max-xl/data-table:block"
								data-test="data-table-card-heading"
							>
								{{ column.label }}
							</span>

							<ui-button
								v-if="isColumnSortable(column)"
								v-bind="{ iconEnd: getSortIcon(columnKey) }"
								class="hocus:border-primary hocus:bg-surface-sunken -mt-4 -mb-4.25 w-full border-b border-transparent py-4 @max-xl/data-table:hidden"
								:class="[
									{
										'ps-3': !column.first,
										'pe-3': !column.last,
										'justify-start': column.align !== 'right',
										'justify-end': column.align === 'right',
									},
									getHeadingClasses(column),
								]"
								data-test="data-table-sort"
								@click="sortColumn(columnKey)"
							>
								<slot
									:name="`${columnKey}_heading`"
									v-bind="{ key: columnKey, label: column.label }"
								>
									{{ column.label }}
								</slot>

								<span class="sr-only">
									<slot
										name="sort-instruction"
										v-bind="{
											label: column.label,
											sorted: columnKey === sortedColumn,
											direction: getColumnSortDirection(columnKey),
										}"
									>
										{{ getSortInstruction(columnKey) }}
									</slot>
								</span>
							</ui-button>

							<slot
								v-else
								:name="`${columnKey}_heading`"
								v-bind="{ key: columnKey, label: column.label }"
							>
								<!-- The auto-injected actions column hides its
								heading text from view. An #actions_heading slot
								replaces that text and shows it visibly. -->
								<span v-if="column.visuallyHiddenHeading" class="sr-only">
									{{ column.label }}
								</span>
								<template v-else>{{ column.label }}</template>
							</slot>
						</th>
					</tr>
				</thead>
				<tbody class="@max-xl/data-table:block @max-xl/data-table:space-y-3" role="rowgroup">
					<tr
						v-if="isLoading"
						class="border-border @max-xl/data-table:block @max-xl/data-table:rounded-lg @max-xl/data-table:border @max-xl/data-table:p-3"
						role="row"
						data-test="data-table-loading-row"
					>
						<td
							:colspan="stateRowColumnCount"
							class="py-6 text-center @max-xl/data-table:block @max-xl/data-table:w-full"
							role="cell"
						>
							<loading-indicator large data-test="data-table-loading">
								<slot name="loading-label">Loading data</slot>
							</loading-indicator>
						</td>
					</tr>

					<tr
						v-else-if="haveError"
						class="border-border @max-xl/data-table:block @max-xl/data-table:rounded-lg @max-xl/data-table:border @max-xl/data-table:p-3"
						role="row"
						data-test="data-table-error-row"
					>
						<td
							:colspan="stateRowColumnCount"
							class="py-6 @max-xl/data-table:block @max-xl/data-table:w-full"
							role="cell"
						>
							<alert-message type="error" data-test="data-table-error">
								<slot name="error" v-bind="{ error }">{{ errorMessage }}</slot>
							</alert-message>
						</td>
					</tr>

					<template v-else>
						<!--
							Narrow cards each keep their full border, so only a table layout drops the last
							row's bottom border: always at wide widths, and at narrow widths too when the
							narrow layout scrolls instead of showing cards.
						-->
						<tr
							v-for="(row, rowIndex) in paginatedRows"
							:key="row.configuration.id"
							class="border-border hover:bg-surface-subtle @max-xl/data-table:has-[[data-part=row-link]:focus-visible]:ring-primary-800 dark:@max-xl/data-table:has-[[data-part=row-link]:focus-visible]:ring-primary-400 border-b transition-colors @max-xl/data-table:relative @max-xl/data-table:rounded-lg @max-xl/data-table:border @max-xl/data-table:p-3 @max-xl/data-table:has-[[data-part=row-link]:focus-visible]:ring-2 @xl/data-table:last:border-b-0"
							:class="{
								'last:border-b-0': narrowLayout !== 'cards',
								'@max-xl/data-table:grid @max-xl/data-table:grid-cols-[auto_minmax(0,1fr)]':
									enableSelection,
								'@max-xl/data-table:block': !enableSelection,
							}"
							role="row"
							data-test="data-table-row"
						>
							<td
								v-if="enableSelection"
								class="px-4 @max-xl/data-table:col-start-1 @max-xl/data-table:block @max-xl/data-table:ps-0 @max-xl/data-table:pe-3"
								role="cell"
							>
								<form-checkbox
									v-bind="{
										displayLabel: false,
										inputAttributes: { value: getRowId(row) },
										showOptionalIndicator: false,
									}"
									v-model="selectedRowIds"
									class="shrink"
									data-test="data-table-select-row"
								>
									<slot
										name="select-row-label"
										v-bind="{ row: getRawRow(row), rowNumber: rowIndex + 1 }"
									>
										Select row {{ rowIndex + 1 }}
									</slot>
								</form-checkbox>
							</td>
							<!-- The custom card spans every data column. -->
							<td
								v-if="hasRowCard"
								:colspan="Object.keys(visibleColumnDefinitions).length"
								class="hidden @max-xl/data-table:block @max-xl/data-table:w-full @max-xl/data-table:min-w-0 @max-xl/data-table:break-words"
								:class="{ '@max-xl/data-table:col-start-2': enableSelection }"
								role="cell"
								data-test="data-table-row-card"
							>
								<slot name="row-card" v-bind="{ row: getRawRow(row), rowNumber: rowIndex + 1 }" />
								<reuse-template
									v-if="hasRowLink(row)"
									v-bind="{ row, rowIndex, link: rowLinks.get(row.configuration.id) }"
								/>
							</td>

							<!-- Narrow cells stay static, even when a cell
							class positions them, so the link covers the whole
							card. -->
							<component
								:is="column.primary ? 'th' : 'td'"
								v-for="(column, columnKey) in visibleColumnDefinitions"
								:key="columnKey"
								:scope="column.primary ? 'row' : null"
								:role="column.primary ? 'rowheader' : 'cell'"
								:class="[
									{
										'ps-3': !column.first,
										'pe-3': !column.last,
										'text-content-strong font-semibold': column.primary,
										'text-start': column.align !== 'right',
										'text-end': column.align === 'right',
										'tabular-nums': column.tabularNums,
										'@max-xl/data-table:hidden': hasRowCard,
										'@max-xl/data-table:static @max-xl/data-table:block @max-xl/data-table:w-auto @max-xl/data-table:min-w-0 @max-xl/data-table:px-0 @max-xl/data-table:py-1 @max-xl/data-table:text-start @max-xl/data-table:break-words':
											!hasRowCard,
										'@max-xl/data-table:col-start-2': enableSelection,
									},
									getCellClasses(column),
								]"
								data-test="data-table-cell"
							>
								<span
									class="text-content-strong hidden text-sm font-semibold @max-xl/data-table:block"
									aria-hidden="true"
									data-part="field-label"
									data-test="data-table-field-label"
								>
									{{ column.label }}
								</span>

								<div data-part="field-value" data-test="data-table-field-value">
									<slot
										:name="columnKey"
										v-bind="{ cell: getRowContent(row, columnKey), row: getRawRow(row) }"
									>
										{{ getRowContent(row, columnKey) }}
									</slot>
								</div>

								<reuse-template
									v-if="!hasRowCard && columnKey === rowLinkCellKey && hasRowLink(row)"
									v-bind="{ row, rowIndex, link: rowLinks.get(row.configuration.id) }"
									class="hidden @max-xl/data-table:inline"
								/>
							</component>
						</tr>
					</template>
				</tbody>
			</table>
		</div>
	</div>
</template>

<script setup>
/**
 * Render table rows with sorting, selection, and overflow controls.
 */
import { computed, inject, ref, resolveComponent, useId, useSlots, watchEffect } from "vue";
import { createReusableTemplate, useResizeObserver, useScroll } from "@vueuse/core";
import { isNonEmptySlot } from "@lewishowles/helpers/vue";
import { isNonEmptyString } from "@lewishowles/helpers/string";
import {
	getRawRow,
	getRowContent,
	getRowId,
} from "@/components/content/data-table/utilities/row.js";
import { sortDirections } from "@/components/content/data-table/composables/use-table-sort/use-table-sort.js";

// The table's state and actions, shared by its parent with the other fragments.
const {
	visibleColumnDefinitions,
	paginatedRows,
	haveTableContent,
	enableSort,
	enableSelection,
	narrowLayout,
	rowLink,
	sortedColumn,
	isAscending,
	isLoading,
	haveError,
	error,
	errorMessage,
	overflowLabel,
	selectAllIndeterminate,
	stateRowColumnCount,
	getColumnLabel,
	getColumnSortDirection,
	getHeadingClasses,
	getCellClasses,
	getSortIcon,
	sortColumn,
	toggleAllRows,
	selectAllRows,
	selectedRowIds,
} = inject("data-table");

// The user's slots, used to check whether a caption or custom card was
// provided.
const slots = useSlots();
// Whether the user passed a row card slot. This checks only that the slot
// exists, so an empty row card still hides the default cells. Checking its
// content would mean calling it, and it needs a row to render.
const hasRowCard = computed(() => Boolean(slots["row-card"]));

// The key of the primary column, whose value names each row link by default.
const primaryColumnKey = computed(() =>
	Object.keys(visibleColumnDefinitions.value).find(
		(key) => visibleColumnDefinitions.value[key].primary,
	),
);

// The column whose cell holds the row link on a default card. The actions
// column comes first, since that's where a row's own link sits at wide widths.
// Otherwise the link goes in the first column that isn't the row header, so the
// row header's accessible name stays just its value. The row header holds it
// only when it's the only visible column.
const rowLinkCellKey = computed(() => {
	// The keys of the columns currently shown.
	const columnKeys = Object.keys(visibleColumnDefinitions.value);

	if (columnKeys.includes("actions")) {
		return "actions";
	}

	return columnKeys.find((key) => key !== primaryColumnKey.value) ?? primaryColumnKey.value;
});

// The row link, written once so a custom card and a default card give the same
// link and accessible name.
const [DefineTemplate, ReuseTemplate] = createReusableTemplate({
	props: { row: Object, rowIndex: Number, link: Object },
});

// The link for each row on the current page, keyed by row ID. Unlinked rows
// map to null. Read this only from the template, because looking up RouterLink
// fails outside the component's setup and render.
const rowLinks = computed(() => {
	if (!rowLink.value) {
		return new Map();
	}

	return new Map(paginatedRows.value.map((row) => [row.configuration.id, getRowLink(row)]));
});

// Whether an explicit label is available for an overflowing table.
const haveOverflowLabel = computed(() => isNonEmptyString(overflowLabel.value));
// A reference to the horizontal scroll region.
const tableScrollWrapper = ref(null);
// Whether the table needs horizontal scrolling.
const isOverflowing = ref(false);
// The caption ID used to label the horizontal scroll region.
const captionId = useId();
// The current horizontal scroll edges for the visible overflow indicators.
const { arrivedState, measure } = useScroll(tableScrollWrapper, { observe: true });

// Classes that expose which table edges have hidden content beyond them.
const scrollIndicatorClasses = computed(() => ({
	"show-left": isOverflowing.value && !arrivedState.left,
	"show-right": isOverflowing.value && !arrivedState.right,
}));

// Recheck overflow when the scroll region resizes, since column content and
// the viewport both change whether the table fits. Narrow cards leave the
// region's overflow visible so a card's focus ring isn't clipped, and a region
// with visible overflow has nothing to scroll, so it never counts as
// overflowing.
useResizeObserver(tableScrollWrapper, () => {
	isOverflowing.value =
		getComputedStyle(tableScrollWrapper.value).overflowX !== "visible" &&
		tableScrollWrapper.value.scrollWidth > tableScrollWrapper.value.clientWidth;

	measure();
});

// Warn during development when an overflowing table has no accessible name for
// its scroll region. This reruns when overflow or the overflow label changes.
watchEffect(() => {
	if (!import.meta.env.DEV || !isOverflowing.value || hasCaption() || haveOverflowLabel.value) {
		return;
	}

	console.warn(
		"[data-table] An overflowing table needs a caption or `overflowLabel` to label its scroll region.",
	);
});

/**
 * Whether the user has provided a caption. The table checks this on every
 * render, because a caption added or removed after the table first appears
 * changes how the caption and the scroll region are labelled.
 *
 * @returns  {boolean}
 *     Whether the caption slot has content.
 */
function hasCaption() {
	return isNonEmptySlot(slots.caption);
}

/**
 * Return the link for a row. A string becomes a plain link and a router
 * location becomes the app's RouterLink. The row stays unlinked when it has no
 * destination, or when it has a router location and the app has no RouterLink.
 * Vue logs a warning about the missing RouterLink during development.
 *
 * @param  {object}  row
 *     The table row with its raw value and display content.
 *
 * @returns  {object|null}
 *     The link component and its destination attributes, or null.
 */
function getRowLink(row) {
	// Where the user's function says this row goes.
	const destination = rowLink.value(getRawRow(row));

	if (!destination) {
		return null;
	}

	if (isNonEmptyString(destination)) {
		return { component: "a", attributes: { href: destination } };
	}

	// The app's RouterLink, or just its name when vue-router is not installed.
	const routerLink = resolveComponent("RouterLink");

	return isNonEmptyString(routerLink)
		? null
		: { component: routerLink, attributes: { to: destination } };
}

/**
 * Check whether a row's narrow card opens a link, which is when getRowLink
 * found one for that row.
 *
 * @param  {object}  row
 *     The table row to check.
 *
 * @returns  {boolean}
 *     True when the row's card should show the row link.
 */
function hasRowLink(row) {
	return Boolean(rowLinks.value.get(row.configuration.id));
}

/**
 * Return the focus and naming attributes for the scroll region. An overflowing
 * table can be focused so keyboard users can scroll it, and becomes a named
 * region when a caption or overflow label is available. Called during each
 * render, because the caption slot can change after the table first appears.
 *
 * @returns  {object}
 *     The current focus and naming attributes.
 */
function getScrollRegionAttributes() {
	if (!isOverflowing.value) {
		return { tabindex: -1 };
	}

	if (hasCaption()) {
		return { tabindex: 0, role: "region", "aria-labelledby": captionId };
	}

	if (haveOverflowLabel.value) {
		return { tabindex: 0, role: "region", "aria-label": overflowLabel.value };
	}

	// A region with no name would be announced without a label, so the table
	// stays focusable without becoming a region.
	return { tabindex: 0 };
}

/**
 * Whether a column shows a sort button. Sorting must be enabled for the table
 * and for the column itself.
 *
 * @param  {object}  column
 *     The column definition to check.
 *
 * @returns  {boolean}
 *     Whether the heading should offer sorting.
 */
function isColumnSortable(column) {
	return enableSort.value && column.sortable;
}

/**
 * Describe a column's current sort and next action. The sort-instruction slot
 * can replace this text for translation.
 *
 * @param  {string}  columnKey
 *     The key of the column to describe.
 *
 * @returns  {string}
 *     The current sort state and next action for the column.
 */
function getSortInstruction(columnKey) {
	// The direction of this column's current sort, if any.
	const direction = getColumnSortDirection(columnKey);

	if (direction === null) {
		return "(sortable: activate to sort ascending)";
	}

	if (direction === sortDirections.ASCENDING) {
		return "(sorted ascending: activate to sort descending)";
	}

	return "(sorted descending: activate to sort ascending)";
}
</script>

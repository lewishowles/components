<template>
	<!--
		Narrow cards each keep their full border, so only a table layout drops
		the last row's bottom border: always at wide widths, and at narrow
		widths too when the narrow layout scrolls instead of showing cards.
	-->
	<tr
		class="border-border hover:bg-surface-subtle @max-xl/data-table:has-[[data-part=row-link]:focus-visible]:ring-primary-800 dark:@max-xl/data-table:has-[[data-part=row-link]:focus-visible]:ring-primary-400 border-b transition-colors @max-xl/data-table:relative @max-xl/data-table:rounded-lg @max-xl/data-table:border @max-xl/data-table:p-3 @max-xl/data-table:has-[[data-part=row-link]:focus-visible]:ring-2 @xl/data-table:last:border-b-0"
		:class="{
			'last:border-b-0': narrowLayout !== 'cards',
			'@max-xl/data-table:grid @max-xl/data-table:grid-cols-[auto_minmax(0,1fr)]': enableSelection,
			'@max-xl/data-table:block': !enableSelection,
		}"
		role="row"
		data-test="data-table-row"
	>
		<define-template>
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
				<slot name="select-row-label" v-bind="{ row: getRawRow(row), rowNumber: rowIndex + 1 }">
					Select row {{ rowIndex + 1 }}
				</slot>
			</form-checkbox>
		</td>
		<!-- The custom card spans every data column. -->
		<td
			v-if="hasRowCard"
			:colspan="Object.keys(visibleColumnDefinitions).length"
			class="hidden @max-xl/data-table:block @max-xl/data-table:w-full @max-xl/data-table:min-w-0 @max-xl/data-table:wrap-break-word"
			:class="{ '@max-xl/data-table:col-start-2': enableSelection }"
			role="cell"
			data-test="data-table-row-card"
		>
			<slot name="row-card" v-bind="{ row: getRawRow(row), rowNumber: rowIndex + 1 }" />
			<reuse-template v-if="link" />
		</td>

		<!-- Narrow cells stay static, even when a cell class positions them, so
		the link covers the whole card. -->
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
					'@max-xl/data-table:static @max-xl/data-table:flex @max-xl/data-table:w-auto @max-xl/data-table:min-w-0 @max-xl/data-table:items-baseline @max-xl/data-table:px-0 @max-xl/data-table:py-1 @max-xl/data-table:text-start @max-xl/data-table:break-words':
						!hasRowCard,
					'@max-xl/data-table:col-start-2': enableSelection,
				},
				getCellClasses(column),
			]"
			data-test="data-table-cell"
		>
			<!--
				In a card, a line runs from the label to its value so each pair is easy
				to follow. The line never shrinks below a short minimum, even when the
				label and value both wrap. A labelled value takes at most half the
				field, and gives up more room when a word in the label would
				otherwise be split.
			-->
			<span
				v-if="column.label"
				class="text-content-strong @max-xl/data-table:after:border-border hidden text-sm font-semibold @max-xl/data-table:flex @max-xl/data-table:flex-1 @max-xl/data-table:after:mx-2 @max-xl/data-table:after:mt-[calc(0.5lh-0.5px)] @max-xl/data-table:after:min-w-6 @max-xl/data-table:after:flex-1 @max-xl/data-table:after:border-t @max-xl/data-table:after:content-['']"
				aria-hidden="true"
				data-part="field-label"
				data-test="data-table-field-label"
			>
				<span class="break-words">{{ column.label }}</span>
			</span>

			<div
				class="@max-xl/data-table:min-w-0 @max-xl/data-table:text-end @max-xl/data-table:wrap-break-word"
				:class="column.label ? '@max-xl/data-table:max-w-1/2' : '@max-xl/data-table:w-full'"
				data-part="field-value"
				data-test="data-table-field-value"
			>
				<slot
					:name="columnKey"
					v-bind="{ cell: getRowContent(row, columnKey), row: getRawRow(row) }"
				>
					{{ getRowContent(row, columnKey) }}
				</slot>
			</div>

			<reuse-template
				v-if="!hasRowCard && columnKey === rowLinkCellKey && link"
				class="hidden @max-xl/data-table:inline"
			/>
		</component>
	</tr>
</template>

<script setup>
/**
 * Render one table row, as a table row at wide widths and a card at narrow
 * widths.
 */
import { computed, inject, resolveComponent, useSlots } from "vue";
import { createReusableTemplate } from "@vueuse/core";
import { isNonEmptyString } from "@lewishowles/helpers/string";
import {
	getRawRow,
	getRowContent,
	getRowId,
} from "@/components/content/data-table/utilities/row.js";

// The row this fragment renders and its position on the current page.
const props = defineProps({
	/**
	 * The table row to render, with its raw value and display content.
	 */
	row: {
		type: Object,
		required: true,
	},
	/**
	 * The zero-based position of the row on the current page.
	 */
	rowIndex: {
		type: Number,
		required: true,
	},
});

// The table's state and actions, which data-table shares with all its
// fragments.
const {
	visibleColumnDefinitions,
	enableSelection,
	narrowLayout,
	rowLink,
	getCellClasses,
	selectedRowIds,
} = inject("data-table");

// The user's slots, used to check whether a custom card was provided.
const slots = useSlots();
// Whether the user passed a row card slot. This checks only that the slot
// exists, so an empty row card still hides the default cells. Checking its
// content would mean calling it, and it needs a row to render.
const hasRowCard = computed(() => Boolean(slots["row-card"]));

// The key of the primary column, whose value names the row link by default.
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
const [DefineTemplate, ReuseTemplate] = createReusableTemplate();
// The link for this row, or null when the row is not linked. Read this only
// from the template, because looking up RouterLink fails outside the
// component's setup and render.
const link = computed(() => (rowLink.value ? getRowLink() : null));

/**
 * Return the link for this row. A string becomes a plain link and a router
 * location becomes the app's RouterLink. The row stays unlinked when it has no
 * destination, or when it has a router location and the app has no RouterLink.
 * Vue logs a warning about the missing RouterLink during development.
 *
 * @returns  {object|null}
 *     The link component and its destination attributes, or null.
 */
function getRowLink() {
	// Where the user's function says this row goes.
	const destination = rowLink.value(getRawRow(props.row));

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
</script>

<template>
	<nav
		v-if="!haveSinglePage"
		v-bind="{ 'aria-labelledby': internalId }"
		class="flex flex-wrap items-center gap-4 text-center"
		data-component="app-pagination"
		data-test="app-pagination"
	>
		<span class="sr-only" v-bind="{ id: internalId }">
			<slot>Pagination</slot>
		</span>

		<ui-button
			class="button--ghost max-lg:-order-2"
			v-bind="{ disabled: showingFirstPage, iconOnly: !showPageNavigationLabels }"
			icon-start="icon-arrow-left"
			data-part="previous"
			data-test="app-pagination-previous"
			@click="selectPreviousPage"
		>
			<slot name="previous-page-label">Previous</slot>
		</ui-button>

		<ui-button
			class="button--ghost lg:hidden"
			v-bind="{ disabled: showingLastPage, iconOnly: !showPageNavigationLabels }"
			icon-end="icon-arrow-right"
			data-part="next"
			data-test="app-pagination-next"
			@click="selectNextPage"
		>
			<slot name="next-page-label">Next</slot>
		</ui-button>

		<ul class="flex items-center" data-part="page-list">
			<template v-for="page in pagesToDisplay" :key="page">
				<li
					v-if="page === pageCount && displayAfterSummary"
					class="button"
					data-test="app-pagination-summary"
				>
					⋯
				</li>
				<li data-test="app-pagination-page">
					<div
						v-if="page === currentPage"
						aria-current="page"
						class="button min-w-(--control-icon-size) bg-(--control-selected-surface) px-[calc(var(--control-padding-block)-var(--control-border-width))] text-center text-(--control-selected-foreground)"
						data-test="app-pagination-page-button"
					>
						<span class="sr-only">
							<slot name="page-number-label" v-bind="{ page }">Page {{ page }}</slot>
						</span>

						<span aria-hidden="true">{{ page }}</span>
					</div>

					<button
						v-else
						type="button"
						class="button--ghost min-w-(--control-icon-size) px-[calc(var(--control-padding-block)-var(--control-border-width))]"
						data-test="app-pagination-page-button"
						@click="currentPage = page"
					>
						<span class="sr-only">
							<slot name="page-number-label" v-bind="{ page }">Page {{ page }}</slot>
						</span>

						<span aria-hidden="true">{{ page }}</span>
					</button>
				</li>
				<li
					v-if="page === 1 && displayBeforeSummary"
					class="button"
					data-test="app-pagination-summary"
				>
					⋯
				</li>
			</template>
		</ul>

		<ui-button
			class="button--ghost hidden lg:inline-block"
			v-bind="{ disabled: showingLastPage, iconOnly: !showPageNavigationLabels }"
			icon-end="icon-arrow-right"
			data-part="next"
			data-test="app-pagination-next"
			@click="selectNextPage"
		>
			<slot name="next-page-label">Next</slot>
		</ui-button>

		<span
			role="status"
			aria-live="polite"
			class="order-last w-full text-start tabular-nums lg:ms-auto lg:w-auto"
			data-test="app-pagination-showing-items-label"
		>
			<slot name="showing-items-label" v-bind="{ first: firstItem, last: lastItem, total: count }">
				Showing {{ firstItem }}&ndash;{{ lastItem }} of {{ count }} items
			</slot>
		</span>
	</nav>
</template>

<script setup>
/**
 * Let users move between pages of a collection.
 */
import { breakpointsTailwind, useBreakpoints } from "@vueuse/core";
import { computed, useId, watch } from "vue";
import { isNumber } from "@lewishowles/helpers/number";

// The collection size and current pagination state.
const props = defineProps({
	/**
	 * The number of items in the paginated collection.
	 */
	count: {
		type: Number,
		default: 0,
	},

	/**
	 * The number of items to display per page.
	 */
	itemsPerPage: {
		type: Number,
		default: 10,
	},
});

// Notify the parent when the selected page changes.
const emit = defineEmits(["update:page"]);
// Tailwind breakpoints for inspection.
const breakpoints = useBreakpoints(breakpointsTailwind);
// Whether to show page navigation labels.
const showPageNavigationLabels = breakpoints.greaterOrEqual("lg");
// An internal ID to link the pagination to its label.
const internalId = useId();

// The current page we're looking at.
const currentPage = defineModel({
	type: Number,
	default: 1,
});

// The number of pages, based on the total number of items and the items
// displayed per page.
const pageCount = computed(() => {
	if (!isNumber(props.count) || props.count <= 0 || !isNumber(props.itemsPerPage)) {
		return 1;
	}

	return Math.ceil(props.count / props.itemsPerPage);
});

// Whether all items fit onto a single page.
const haveSinglePage = computed(() => pageCount.value === 1);
// Whether we need to summarise pages before the current page. e.g. 1 ... 5 6 7.
const displayBeforeSummary = computed(() => currentPage.value > 3 && pageCount.value > 4);

// Summarise pages after the current page, such as 3 4 5 ... 10.
const displayAfterSummary = computed(
	() => currentPage.value < pageCount.value - 2 && pageCount.value > 4,
);

// Whether we are currently looking at the first page, which determines whether
// we need to display the "previous" button.
const showingFirstPage = computed(() => currentPage.value === 1);
// Whether we are currently looking at the last page, which determines whether
// we need to display the "next" button.
const showingLastPage = computed(() => currentPage.value === pageCount.value);
// Whether there is a next page to navigate to.
const hasNext = computed(() => !showingLastPage.value);
// Whether there is a previous page to navigate to.
const hasPrev = computed(() => !showingFirstPage.value);

// The pages to display. By default this includes the first page, last page,
// current page and a page either side of it, but any of those can collapse
// depending on what page we're currently on. Ideally, we always want to show a
// block of three pages for ease.
const pagesToDisplay = computed(() => {
	// If we're showing the first page, we want to show pages 1-3, if they
	// exist, and the last page. We know page 2 will exist, because pagination
	// isn't shown if there is only one page.
	if (showingFirstPage.value) {
		// Keep the first two pages visible near the start of the list.
		const pages = [1, 2];

		if (pageCount.value > 2) {
			pages.push(3);
		}

		if (pageCount.value > 3) {
			pages.push(pageCount.value);
		}

		return pages;
	}

	// If we're showing the last page, we want to show the three last pages, if
	// they exist, and the first page.
	if (showingLastPage.value) {
		// Keep the final page visible near the end of the list.
		const pages = [pageCount.value];

		if (pageCount.value > 1) {
			pages.unshift(pageCount.value - 1);
		}

		if (pageCount.value > 2) {
			pages.unshift(pageCount.value - 2);
		}

		if (pageCount.value > 3) {
			pages.unshift(1);
		}

		return pages;
	}

	// Otherwise, we base our pages on the current page.
	const pages = [1];

	// Whether we need to include a page before the current page. This would be
	// false if we're looking at the first page, where there is no previous
	// page, or the second page, where the previous page is handled by showing
	// the first page.
	if (currentPage.value > 2) {
		pages.push(currentPage.value - 1);
	}

	pages.push(currentPage.value);

	// Whether we need to include a page after the current page. The logic is
	// the same as previous, but for the last pages.
	if (currentPage.value < pageCount.value - 1) {
		pages.push(currentPage.value + 1);
	}

	pages.push(pageCount.value);

	return pages;
});

// The number of the first item being displayed based on the current pagination
// settings.
const firstItem = computed(() => (currentPage.value - 1) * props.itemsPerPage + 1);
// The number of the last item being displayed based on the current pagination
// settings. With the last item, we need to account for a single page that
// contains fewer than the number of items per page.
const lastItem = computed(() => Math.min(firstItem.value + props.itemsPerPage - 1, props.count));

/**
 * Select the previous page, limited to 1.
 */
function selectPreviousPage() {
	currentPage.value = Math.max(currentPage.value - 1, 1);
}

/**
 * Select the next page, capped at the page count.
 */
function selectNextPage() {
	currentPage.value = Math.min(currentPage.value + 1, pageCount.value);
}

/**
 * Navigate to a specific page, clamped to the valid range.
 *
 * @param  {number}  page
 *     The page number to navigate to.
 */
function goTo(page) {
	if (!isNumber(page)) {
		return;
	}

	currentPage.value = Math.max(1, Math.min(page, pageCount.value));
}

// When our current page changes, emit an event to notify the parent (if they're
// not using v-model).
watch(
	currentPage,
	() => {
		emit("update:page", currentPage.value);
	},
	{ immediate: true },
);

// Clamp the current page when either the item count or items-per-page changes,
// so we never display an out-of-range page.
watch(
	() => [props.count, props.itemsPerPage],
	() => {
		currentPage.value = Math.min(currentPage.value, pageCount.value);
	},
);

// TODO: Let callers choose the number of items shown per page.
defineExpose({
	currentPage,
	totalPages: pageCount,
	hasNext,
	hasPrev,
	next: selectNextPage,
	prev: selectPreviousPage,
	goTo,
});
</script>

<template>
	<div class="flex w-full max-w-xs items-end gap-4" data-test="data-table-search">
		<form-input
			ref="searchQueryInput"
			v-bind="{ placeholder: searchPlaceholder, showOptionalIndicator: false }"
			v-model="searchQuery"
			class="w-full shrink-0"
			data-test="data-table-search-input"
		>
			<slot name="search-label">Search</slot>

			<template #introduction>
				<slot name="search-introduction" />
			</template>

			<template #help>
				<slot name="search-help" />
			</template>
		</form-input>

		<ui-button
			v-show="haveSearchQuery"
			class="button--muted shrink-0"
			data-test="data-table-search-reset-button"
			@click="resetSearchQuery"
		>
			<slot name="reset-search-label">Reset search</slot>
		</ui-button>
	</div>
</template>

<script setup>
/**
 * Let users search the table and clear the current query.
 */
import { computed, inject, ref } from "vue";
import { isNonEmptyString } from "@lewishowles/helpers/string";
import { callComponentMethod } from "@lewishowles/helpers/vue";

// The placeholder supplied by the parent table.
const { searchPlaceholder } = inject("data-table", {});

// The current search query.
const searchQuery = defineModel({
	type: String,
});

// The search query input, allowing us to focus it when necessary.
const searchQueryInput = ref(null);
// Whether we have a search term, and thus whether the user is currently
// searching.
const haveSearchQuery = computed(() => isNonEmptyString(searchQuery.value));

/**
 * Focus on the search input.
 */
function triggerFocus() {
	callComponentMethod(searchQueryInput.value, "triggerFocus");
}

/**
 * Clear any current search query.
 */
function resetSearchQuery() {
	searchQuery.value = "";

	triggerFocus();
}

defineExpose({
	triggerFocus,
});
</script>

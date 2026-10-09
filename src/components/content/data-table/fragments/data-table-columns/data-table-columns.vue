<template>
	<div class="py-1" data-test="data-table-columns">
		<form-checkbox
			v-for="column in columns"
			:key="column.key"
			v-model="columnVisibility[column.key]"
			:show-optional-indicator="false"
			class="px-4 py-1"
			data-test="data-table-columns-checkbox"
		>
			{{ column.label }}
		</form-checkbox>
	</div>
</template>

<script setup>
/**
 * Offer the configurable columns as visibility choices.
 */
import { computed, inject } from "vue";

// The table's column definitions supply labels and visibility rules.
const { columnDefinitions } = inject("data-table", {});

// Our user-selected column visibility.
const columnVisibility = defineModel({
	type: Object,
});

// A simplified list of columns, as extracted from columnDefinitions.
const columns = computed(() => {
	// The choices to show in the column visibility picker.
	const columns = [];

	for (const columnKey in columnDefinitions.value) {
		if (!Object.prototype.hasOwnProperty.call(columnDefinitions.value, columnKey)) {
			continue;
		}

		// The current column's label and configuration.
		const definition = columnDefinitions.value[columnKey];

		// Fixed columns never appear in the visibility picker.
		if (definition.configurable === false) {
			continue;
		}

		columns.push({ key: columnKey, label: definition.label });
	}

	return columns;
});
</script>

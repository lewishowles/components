<template>
	<data-table-toolbar v-bind="toolbarProps">
		<template v-if="$slots['configure-label']" #configure-label>
			<slot name="configure-label" />
		</template>
	</data-table-toolbar>
</template>

<script setup>
/**
 * Test toolbar controls with reactive parent settings.
 */
import DataTableToolbar from "@/components/content/data-table/fragments/data-table-toolbar/data-table-toolbar.vue";
import { computed, provide, ref } from "vue";

// Parent settings that the fixture can change during a test.
const props = defineProps({
	/**
	 * Whether the table has a name, controlling display options visibility.
	 */
	haveTableName: {
		type: Boolean,
		default: true,
	},
	/**
	 * Whether the search input is shown.
	 */
	enableSearch: {
		type: Boolean,
		default: true,
	},
});

// The columns available to the toolbar's visibility control.
const columnDefinitions = ref({
	title: { label: "Title", first: true, last: false, sortable: true },
	release_year: { label: "Release year", first: false, last: true, sortable: true },
});

// Keep the toolbar and its children current when the prop changes.
const haveTableName = computed(() => props.haveTableName);

provide("data-table", {
	haveTableName,
	tableName: ref("movies"),
	searchPlaceholder: ref("Search movies"),
	columnDefinitions,
	/**
	 * Keep the test fixture independent of the table's density state.
	 */
	updateTableDensityOptions: () => {},
});

// The toolbar inputs forwarded from the fixture's own props.
const toolbarProps = computed(() => ({
	tableDensityOptions: ["compact", "standard", "relaxed"],
	columnVisibility: { title: true, release_year: true },
	enableSearch: props.enableSearch,
}));
</script>

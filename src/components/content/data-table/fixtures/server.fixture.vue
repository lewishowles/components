<template>
	<div>
		<data-table
			v-bind="{ columns, data, error, loading, totalRows }"
			v-model:state="state"
			enable-selection
			mode="server"
			row-key="uuid"
		/>

		<output data-test="data-table-server-state">{{ JSON.stringify(state) }}</output>
	</div>
</template>

<script setup>
/**
 * Simulate server pagination and expose the table's requested state.
 */
import { ref, watch } from "vue";
import DataTable from "@/components/content/data-table/data-table.vue";

// The columns displayed for each server row.
const columns = {
	title: { label: "Title", primary: true },
	email: { label: "Email" },
};

// The rows returned when the table requests its first page.
const serverPageOne = [
	{ uuid: "server-a", title: "Zulu", email: "zulu@example.com" },
	{ uuid: "server-b", title: "Alpha", email: "alpha@example.com" },
];

// The rows returned when the table requests its second page.
const serverPageTwo = [
	{ uuid: "server-c", title: "Charlie", email: "charlie@example.com" },
	{ uuid: "server-d", title: "Delta", email: "delta@example.com" },
];

// The rows currently supplied by the pretend server.
const data = ref(serverPageOne);
// The pretend server's error state.
const error = ref(null);
// Whether the pretend server is loading a page.
const loading = ref(false);

// The current page, sort, and search request sent to the server.
const state = ref({
	page: 1,
	itemsPerPage: 2,
	sort: null,
	filters: { search: "" },
});

// The total row count reported by the pretend server for pagination.
const totalRows = 20;

// Return the requested page's rows when the table changes page.
watch(
	() => state.value.page,
	(page) => {
		data.value = page === 2 ? serverPageTwo : serverPageOne;
	},
);
</script>

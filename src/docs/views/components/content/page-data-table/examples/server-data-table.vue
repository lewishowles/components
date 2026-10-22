<template>
	<data-table
		mode="server"
		v-model:state="state"
		v-bind="{ columns, data, error, loading, totalRows }"
	/>
</template>

<script setup>
/**
 * Loads table rows from a server as page and filter state changes.
 */
import { isNumber } from "@lewishowles/helpers/number";
import { isObject } from "@lewishowles/helpers/object";
import { ref, watch } from "vue";

// Describe the columns shown in the sample table.
const columns = {
	name: { label: "Name", primary: true, source: "profile.name" },
	email: { label: "Email", source: "profile.email" },
	team: {
		label: "Team",
		source: "team.name",
		sortSource: "team.name",
	},
};

// Provide sample rows for this example.
const data = ref([]);
// Track the total row count returned by the sample API.
const totalRows = ref(0);
// Show when the sample table is loading.
const loading = ref(false);
// Show request failures in the sample table.
const error = ref(null);

// Track the sample table page, sorting and filters.
const state = ref({
	page: 1,
	itemsPerPage: 10,
	sort: null,
	filters: { search: "" },
});

/**
 * Load the current page of users.
 *
 * @param  {object}  currentState
 *     The search, sort, and pagination state reported by the table.
 * @param  {AbortSignal}  signal
 *     The signal used to cancel an outdated request.
 *
 * @throws  {Error}
 *     If the request fails or returns invalid user data.
 */
async function fetchUsers(currentState, signal) {
	loading.value = true;
	error.value = null;

	try {
		// Send the current table state to the sample API.
		const params = new URLSearchParams({
			page: String(currentState.page),
			itemsPerPage: String(currentState.itemsPerPage),
			search: String(currentState.filters.search ?? ""),
			sortField: currentState.sort?.field ?? "",
			sortDirection: currentState.sort?.direction ?? "",
		});

		// Read the response to the current table request.
		const response = await fetch(`/api/users?${params}`, { signal });

		if (!response.ok) {
			throw new Error("Unable to load users.");
		}

		// Read the rows and total count from the sample API.
		const result = await response.json();

		if (!isObject(result) || !Array.isArray(result.items) || !isNumber(result.total)) {
			throw new Error("The server returned invalid user data.");
		}

		data.value = result.items;

		totalRows.value = result.total;
	} catch (requestError) {
		if (!signal.aborted) {
			error.value = requestError;
		}
	} finally {
		if (!signal.aborted) {
			loading.value = false;
		}
	}
}

// Fetch rows when pagination, sorting or filters change.
watch(
	state,
	async (currentState, _previousState, onCleanup) => {
		// Cancel the prior request when the table state changes.
		const controller = new AbortController();

		onCleanup(() => controller.abort());

		await fetchUsers(currentState, controller.signal);
	},
	{ immediate: true, deep: true },
);
</script>

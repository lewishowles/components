<template>
	<data-table v-bind="{ data, columns }" />
</template>

<script setup>
/**
 * Test a search callback that ignores spaces in cell values.
 */
import DataTable from "@/components/content/data-table/data-table.vue";

/**
 * Match a search query against a cell without its spaces or case.
 *
 * @param  {object}  options
 *     The cell and search query to compare.
 * @param  {string}  options.cell
 *     The cell text to search.
 * @param  {string}  options.searchQuery
 *     The query to match against the cell.
 *
 * @returns  {boolean}
 *     Whether the normalised cell contains the normalised query.
 */
function searchCallback({ cell, searchQuery }) {
	/**
	 * Remove spaces and case before matching test values.
	 *
	 * @param  {string}  value
	 *     The cell or query text.
	 *
	 * @returns  {string}
	 *     Text suitable for the whitespace-insensitive comparison.
	 */
	const normalise = (value) => value.replace(/\s+/g, "").toLowerCase();

	return normalise(cell).includes(normalise(searchQuery));
}

// The title column uses the whitespace-insensitive search callback.
const columns = {
	title: { label: "Title", primary: true, searchCallback },
	release_year: { label: "Release year" },
	box_office: { label: "Box office ($m)" },
};

// The spaced title lets the test search for the same text without spaces.
const data = [{ id: "ab1", title: "AB23 456", release_year: "2026", box_office: "0" }];
</script>

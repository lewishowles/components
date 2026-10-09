<template>
	<data-table v-bind="{ data, columns }" />
</template>

<script setup>
/**
 * Test extra searchable content supplied by a column callback.
 */
import DataTable from "@/components/content/data-table/data-table.vue";

/**
 * Add "buzz lightyear" to the Toy Story row's searchable content.
 *
 * @param  {string}  columnKey
 *     The column being searched.
 * @param  {object}  rowData
 *     The row supplied to the table.
 *
 * @returns  {string|undefined}
 *     The extra search text for Toy Story's title column.
 */
function searchableContentCallback(columnKey, rowData) {
	if (columnKey === "title" && rowData.title === "Toy Story") {
		return "buzz lightyear";
	}
}

// The title column supplies extra text for search matching.
const columns = {
	title: { label: "Title", primary: true, searchableContentCallback },
	release_year: { label: "Release year" },
	box_office: { label: "Box office ($m)" },
};

// The movie rows used to check callback-based searching.
const data = [
	{
		id: "2e644b4b-51e8-4519-ab31-d9a37e2d0434",
		title: "Toy Story",
		release_year: "1995",
		box_office: "373.6",
	},
	{
		id: "da9eff2a-c10e-42a3-ab3f-9f252c574384",
		title: "Aladdin",
		release_year: "1992",
		box_office: "1,054.0",
	},
	{
		id: "3ffd9ae1-ef4f-4f6e-b408-a2c5b58a3305",
		title: "The Lion King",
		release_year: "1994",
		box_office: "968.5",
	},
];
</script>

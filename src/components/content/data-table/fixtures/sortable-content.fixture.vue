<template>
	<data-table v-bind="{ data, columns }" />
</template>

<script setup>
/**
 * Test a sort callback that replaces a row's title sort value.
 */
import DataTable from "@/components/content/data-table/data-table.vue";

/**
 * Sort Toy Story first by giving it "aaa" instead of its actual title.
 *
 * @param  {string}  columnKey
 *     The column being sorted.
 * @param  {object}  rowData
 *     The row supplied to the table.
 *
 * @returns  {string|undefined}
 *     The replacement sort text for Toy Story's title column.
 */
function sortableContentCallback(columnKey, rowData) {
	if (columnKey === "title" && rowData.title === "Toy Story") {
		return "aaa";
	}
}

// The title column supplies a replacement sort value.
const columns = {
	title: { label: "Title", primary: true, sortableContentCallback },
	release_year: { label: "Release year" },
	box_office: { label: "Box office ($m)" },
};

// The movie rows used to check callback-based sorting.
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

<template>
	<div>
		<data-table v-bind="{ columns, data, rowLink }" v-model="selection" enable-selection>
			<template v-if="showRowCard" #row-card="{ row }">
				<div data-test="row-link-card-content">
					<span>{{ row.title }}</span>
					<button type="button" data-test="row-link-nested-button" @click="buttonClicks += 1">
						Save {{ row.title }}
					</button>
				</div>
			</template>
		</data-table>
		<output data-test="row-link-button-clicks">{{ buttonClicks }}</output>
	</div>
</template>

<script setup>
/**
 * Show a linked narrow card with a selection checkbox and an optional custom
 * card whose button lets browser tests check which control receives a click.
 */
import { ref } from "vue";
import DataTable from "@/components/content/data-table/data-table.vue";

defineProps({
	/**
	 * Whether the fixture supplies custom card content or uses the default
	 * cells.
	 */
	showRowCard: {
		type: Boolean,
		default: true,
	},
});

// The title names the row and link; the year gives default cards another cell.
const columns = {
	title: { label: "Title", primary: true },
	release_year: { label: "Release year" },
};

// The row opened by the card link.
const data = [{ id: "123", title: "Toy Story", release_year: "1995" }];
// The row IDs chosen through the table checkbox.
const selection = ref([]);
// The number of times the card's own button was used.
const buttonClicks = ref(0);

/**
 * Give a row a normal URL, defined inside the browser fixture because the
 * component test mount cannot transfer a function prop from Node.
 *
 * @param  {object}  row
 *     The film row whose card is linked.
 *
 * @returns  {string}
 *     The URL for that film.
 */
function rowLink(row) {
	return `/films/${row.id}`;
}
</script>

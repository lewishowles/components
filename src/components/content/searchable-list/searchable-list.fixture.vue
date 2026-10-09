<template>
	<searchable-list
		:data="data"
		:placeholder="placeholder"
		:model-value="modelValue"
		:exclude="exclude"
		:include="include"
		:search="search ?? undefined"
	>
		<template #label>Find your favourite reindeer</template>

		<template #default="{ items }">
			<ul>
				<li v-for="item in items" :key="item.name" data-test="searchable-list-demo-item">
					{{ item.name }}
				</li>
			</ul>
		</template>
	</searchable-list>
</template>

<script setup>
/**
 * Provides sample search data and options for component tests.
 */
import SearchableList from "./searchable-list.vue";

defineProps({
	/**
	 * The items shown and searched in the fixture.
	 */
	data: {
		type: Array,
		default: () => [
			{ name: "Dasher" },
			{ name: "Dancer" },
			{ name: "Prancer" },
			{ name: "Vixen" },
			{ name: "Comet" },
			{ name: "Cupid" },
			{ name: "Donner" },
			{ name: "Blitzen" },
			{ name: "Rudolph" },
		],
	},

	/**
	 * The search input hint shown to the user.
	 */
	placeholder: {
		type: String,
		default: "e.g. Dasher",
	},

	/**
	 * The initial search text for a test.
	 */
	modelValue: {
		type: String,
		default: "",
	},

	/**
	 * The item properties excluded from search.
	 */
	exclude: {
		type: Array,
		default: null,
	},

	/**
	 * The item properties included in search.
	 */
	include: {
		type: Array,
		default: null,
	},

	/**
	 * A test-supplied mapping from an item to searchable content.
	 */
	search: {
		type: Function,
		default: null,
	},
});
</script>

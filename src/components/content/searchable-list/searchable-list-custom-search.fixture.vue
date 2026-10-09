<template>
	<searchable-list :data="data" placeholder="Search" :search="searchBySearchable">
		<template #label>Search</template>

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
 * Shows searchable items whose matching text differs from their labels.
 */
import SearchableList from "./searchable-list.vue";

// The fixture gives each person separate visible and searchable details.
const data = [
	{ name: "Jean-Luc Picard", searchable: ["captain", "enterprise"] },
	{ name: "Beverly Crusher", searchable: ["doctor", "medical"] },
];

/**
 * Gets the terms used to search a person in the fixture.
 *
 * @param  {object}  item
 *     The person to search.
 *
 * @returns  {string[]}
 *     The searchable terms for that person.
 */
function searchBySearchable(item) {
	return item.searchable;
}
</script>

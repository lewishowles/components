<template>
	<div>
		<combo-box
			:items="items"
			:loading="loading"
			:display-label="displayLabel"
			:placeholder="placeholder"
			:dropdown-classes="dropdownClasses"
			@select="handleSelect"
		>
			<template #label>Search crew</template>

			<template #default="{ item }">
				<span data-test="combo-box-demo-item">{{ item.name }}</span>
			</template>
		</combo-box>

		<div data-test="selected-item" :data-selected="selectedItem?.id ?? ''"></div>
	</div>
</template>

<script setup>
/**
 * Provides combo box states for component tests.
 */
import { ref } from "vue";
import ComboBox from "./combo-box.vue";

// The options supplied to this fixture.
const props = defineProps({
	/**
	 * The results available to search in this fixture.
	 */
	items: {
		type: Array,
		default: () => [
			{ id: "1", name: "Picard" },
			{ id: "2", name: "Riker" },
			{ id: "3", name: "Data" },
		],
	},

	/**
	 * Whether to show the loading state.
	 */
	loading: {
		type: Boolean,
		default: false,
	},

	/**
	 * Whether the input label is visible.
	 */
	displayLabel: {
		type: Boolean,
		default: true,
	},

	/**
	 * The hint shown before the user types a search.
	 */
	placeholder: {
		type: String,
		default: "e.g. Picard",
	},

	/**
	 * The classes applied to the results panel.
	 */
	dropdownClasses: {
		type: String,
		default: null,
	},
});

// The item selected by the fixture's combobox.
const selectedItem = ref(null);

/**
 * Store the item chosen by the fixture's combobox.
 *
 * @param  {object}  item
 *     The selected result.
 */
function handleSelect(item) {
	selectedItem.value = item;
}
</script>

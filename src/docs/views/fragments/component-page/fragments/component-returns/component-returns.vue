<template>
	<component-tab v-bind="{ id: 'tab-returns', icon: 'icon-arrow-down' }">
		<template #title>{{ title }}</template>

		<slot />
	</component-tab>
</template>

<script setup>
/**
 * Lists the values returned by a method.
 */
import ComponentTab from "@/docs/views/fragments/component-page/fragments/component-tab/component-tab.vue";

defineProps({
	/**
	 * The tab title to show.
	 */
	title: {
		type: String,
		default: "Returned API",
	},
});
</script>

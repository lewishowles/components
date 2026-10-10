<template>
	<component-tab v-bind="{ id: 'tab-playground', icon: 'icon-code' }">
		<template #title>{{ title }}</template>

		<template #default>
			<slot name="additional-content" />
		</template>

		<template #post-content>
			<slot />
		</template>
	</component-tab>
</template>

<script setup>
/**
 * Groups the interactive examples for a component.
 */
import ComponentTab from "@/docs/views/fragments/component-page/fragments/component-tab/component-tab.vue";

defineProps({
	/**
	 * The tab title to show.
	 */
	title: {
		type: String,
		default: "Playground",
	},
});
</script>

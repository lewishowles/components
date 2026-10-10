<template>
	<component-tab v-bind="{ id: 'tab-props', icon: 'icon-object' }">
		<template #title>Props</template>

		<slot />
	</component-tab>
</template>

<script setup>
/**
 * Lists a component's public props.
 */
import ComponentTab from "@/docs/views/fragments/component-page/fragments/component-tab/component-tab.vue";
</script>

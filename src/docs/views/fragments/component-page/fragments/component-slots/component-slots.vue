<template>
	<component-tab v-bind="{ id: 'tab-slots', icon: 'icon-slot' }">
		<template #title>Slots</template>

		<slot />
	</component-tab>
</template>

<script setup>
/**
 * Lists a component's public slots.
 */
import ComponentTab from "@/docs/views/fragments/component-page/fragments/component-tab/component-tab.vue";
</script>

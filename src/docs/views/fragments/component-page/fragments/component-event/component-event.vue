<template>
	<component-tab-section>
		<template #title>
			<slot name="name" />
		</template>

		<template #type>
			<slot name="type" />
		</template>

		<template #default-value>
			<slot name="default-value" />
		</template>

		<slot />
	</component-tab-section>
</template>

<script setup>
/**
 * Describes one event emitted by a component.
 */
import ComponentTabSection from "@/docs/views/fragments/component-page/fragments/component-tab-section/component-tab-section.vue";
</script>

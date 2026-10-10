<template>
	<component-tab-section>
		<template #title>
			<slot name="name" />
		</template>

		<template #type>
			<slot name="type" />
		</template>

		<slot />
	</component-tab-section>
</template>

<script setup>
/**
 * Describes one value returned by a method.
 */
import ComponentTabSection from "@/docs/views/fragments/component-page/fragments/component-tab-section/component-tab-section.vue";
</script>

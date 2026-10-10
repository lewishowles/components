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

		<div class="prose prose-stone dark:prose-invert prose-pre:mb-10">
			<slot />
		</div>
	</component-tab-section>
</template>

<script setup>
/**
 * Describes one public component prop.
 */
import ComponentTabSection from "@/docs/views/fragments/component-page/fragments/component-tab-section/component-tab-section.vue";
</script>

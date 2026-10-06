<template>
	<component-tab-section>
		<template #title>
			<slot name="name" />
		</template>

		<slot />
	</component-tab-section>
</template>

<script setup>
import ComponentTabSection from "@/docs/views/fragments/component-page/fragments/component-tab-section/component-tab-section.vue";
</script>

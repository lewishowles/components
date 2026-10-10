<template>
	<component-playground
		v-bind="{ copy: template }"
		id="playground-relative-date"
		v-model="textSlots"
	>
		<template #title>Relative date</template>

		<template #introduction>A relative date compared with the current time.</template>

		<relative-date v-bind="componentProps" />
	</component-playground>
</template>

<script setup>
/**
 * Shows a date relative to the current time.
 */
import { computed, ref } from "vue";
import useTemplateGenerator from "@/docs/views/components/composables/use-template-generator/use-template-generator";

// Props both for the template and for the component example itself.
const props = ref({
	date: {
		label: "Date",
		value: new Date(Date.now() - 30 * 1000).toISOString(),
		type: "text",
	},
});

// Convert our props into a format that can be passed directly to our component.
const componentProps = computed(() => {
	return Object.fromEntries(Object.entries(props.value).map(([key, prop]) => [key, prop.value]));
});

// Generate the example code shown beside this playground.
const template = useTemplateGenerator("relative-date", { props });
</script>

<template>
	<component-playground
		v-bind="{ copy: template }"
		id="playground-display-date"
		v-model="textSlots"
	>
		<template #title>Simple date</template>

		<template #introduction>A simple date with default display settings.</template>

		<display-date v-bind="componentProps" />
	</component-playground>
</template>

<script setup>
/**
 * Shows a date using the default display settings.
 */
import { computed, ref } from "vue";
import useTemplateGenerator from "@/docs/views/components/composables/use-template-generator/use-template-generator";

// Props both for the template and for the component example itself.
const props = ref({
	date: {
		label: "Date",
		value: "2025-03-02",
		type: "text",
	},
});

// Convert our props into a format that can be passed directly to our component.
const componentProps = computed(() => {
	return Object.fromEntries(Object.entries(props.value).map(([key, prop]) => [key, prop.value]));
});

// Generate the example code shown beside this playground.
const template = useTemplateGenerator("display-date", { props });
</script>

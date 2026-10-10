<template>
	<component-playground v-bind="{ copy: template, componentModel }" id="playground-spark-bar">
		<template #title>Spark bar</template>

		<div aria-label="Storage used">
			<spark-bar v-bind="componentProps" v-model="componentModel" />
		</div>
	</component-playground>
</template>

<script setup>
/**
 * Shows a labelled storage metric.
 */
import { computed, ref } from "vue";
import useTemplateGenerator from "@/docs/views/components/composables/use-template-generator/use-template-generator";

// The current model value.
const componentModel = ref(null);

// Props both for the template and for the component example itself.
const props = ref({
	current: {
		label: "Current",
		value: 81,
		type: "number",
	},
	max: {
		label: "Max",
		value: 100,
		type: "number",
	},
});

// Convert our props into a format that can be passed directly to our component.
const componentProps = computed(() => {
	return Object.fromEntries(Object.entries(props.value).map(([key, prop]) => [key, prop.value]));
});

// Generate the example code shown beside this playground.
const template = useTemplateGenerator("spark-bar", { props });
</script>

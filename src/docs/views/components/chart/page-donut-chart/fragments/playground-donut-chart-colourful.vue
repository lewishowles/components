<template>
	<component-playground
		v-bind="{ copy: template }"
		id="playground-donut-chart-colourful"
		v-model="textSlots"
	>
		<template #title>Colourful chart</template>

		<template #introduction>
			A more colourful donut chart. Use with caution, as depending on the number of slices, adjacent
			slices may not be sufficiently distinct.
		</template>

		<donut-chart v-bind="componentProps">
			<template #label>
				{{ textSlots.label?.value }}
			</template>
		</donut-chart>
	</component-playground>
</template>

<script setup>
/**
 * Shows the colourful palette, where adjacent slices may be hard to tell apart.
 */
import { computed, ref } from "vue";
import useTemplateGenerator from "@/docs/views/components/composables/use-template-generator/use-template-generator";

// Our base text slots, available for the user to update.
const textSlots = ref({
	label: {
		label: "Label",
		value: "Product category breakdown",
	},
});

// Props both for the template and for the component example itself.
const props = ref({
	values: {
		label: "Values",
		value: [5, 4, 3, 2],
		type: "array",
	},
	colourful: {
		label: "Colourful",
		value: true,
		type: "boolean",
	},
	class: {
		label: "Class",
		value: "size-50",
		type: "string",
		isInline: true,
	},
});

// Convert our props into a format that can be passed directly to our component.
const componentProps = computed(() => {
	return Object.fromEntries(Object.entries(props.value).map(([key, prop]) => [key, prop.value]));
});

// Generate the example code shown beside this playground.
const template = useTemplateGenerator("donut-chart", { props, slots: textSlots });
</script>

<template>
	<component-playground v-bind="{ copy: template }" id="playground-donut-chart" v-model="textSlots">
		<template #title>Donut chart</template>

		<template #introduction>The default donut chart.</template>

		<donut-chart v-bind="componentProps">
			<template #label>
				{{ textSlots.label?.value }}
			</template>
		</donut-chart>
	</component-playground>
</template>

<script setup>
/**
 * Lets readers change the text inside the donut.
 */
import { computed, ref } from "vue";
import useTemplateGenerator from "@/docs/views/components/composables/use-template-generator/use-template-generator";

// Our base text slots, available for the user to update.
const textSlots = ref({
	label: {
		label: "Label",
		value: "Sales by region",
	},
});

// Props both for the template and for the component example itself.
const props = ref({
	values: {
		label: "Values",
		value: [5, 4, 3, 2, 1],
		type: "array",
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

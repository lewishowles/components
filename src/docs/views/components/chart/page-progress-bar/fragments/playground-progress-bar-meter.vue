<template>
	<component-playground
		v-bind="{ copy: template, componentModel }"
		id="playground-progress-bar-meter"
		v-model="textSlots"
	>
		<template #title>Meter variant</template>

		<progress-bar v-bind="componentProps" v-model="componentModel">
			{{ textSlots.default?.value }}
		</progress-bar>
	</component-playground>
</template>

<script setup>
/**
 * Shows a measured value within a range using the meter variant.
 */
import { computed, ref } from "vue";
import useTemplateGenerator from "@/docs/views/components/composables/use-template-generator/use-template-generator";

// The current model value.
const componentModel = ref(null);

// Our base text slots, available for the user to update.
const textSlots = ref({
	default: {
		label: "Label",
		value: "Disk usage",
	},
});

// Props both for the template and for the component example itself.
const props = ref({
	current: {
		label: "Current",
		value: 72,
		type: "number",
	},
	variant: {
		label: "Variant",
		value: "meter",
		type: "string",
	},
	showLabel: {
		label: "Show label",
		value: true,
		type: "boolean",
	},
	showValue: {
		label: "Show value",
		value: true,
		type: "boolean",
	},
});

// Convert our props into a format that can be passed directly to our component.
const componentProps = computed(() => {
	return Object.fromEntries(Object.entries(props.value).map(([key, prop]) => [key, prop.value]));
});

// Generate the example code shown beside this playground.
const template = useTemplateGenerator("progress-bar", { slots: textSlots, props });
</script>

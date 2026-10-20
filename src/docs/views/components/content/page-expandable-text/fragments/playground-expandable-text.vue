<template>
	<component-playground
		v-bind="{ copy: template, componentModel }"
		id="playground-expandable-text"
		v-model="textSlots"
	>
		<template #title>Simple expandable-text</template>

		<template #introduction>
			<p>A standard expandable-text.</p>
		</template>

		<expandable-text v-bind="componentProps" v-model="componentModel">
			{{ textSlots.default?.value }}
		</expandable-text>
	</component-playground>
</template>

<script setup>
/**
 * Provides an editable example for expandable-text.
 */
import { computed, ref } from "vue";
import useTemplateGenerator from "@/docs/views/components/composables/use-template-generator/use-template-generator";

// The current model value.
const componentModel = ref(null);

// Our base text slots, available for the user to update.
const textSlots = ref({
	default: {
		label: "Default slot",
		value: "Example content",
	},
});

// Props both for the template and for the component example itself.
const props = ref({
	example: {
		label: "example",
		value: null,
	},
});

// Convert our props into a format that can be passed directly to our component.
const componentProps = computed(() => {
	return Object.fromEntries(Object.entries(props.value).map(([key, prop]) => [key, prop.value]));
});

// The code sample generated from the editable example.
const template = useTemplateGenerator("expandable-text", { slots: textSlots, props });
</script>

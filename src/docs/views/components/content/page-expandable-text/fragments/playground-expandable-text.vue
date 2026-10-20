<template>
	<component-playground
		v-bind="{ copy: template }"
		id="playground-expandable-text"
		v-model="textSlots"
	>
		<template #title>Expandable text</template>

		<template #introduction>
			<p>Reveal the full text, then collapse it again. You can edit either button label.</p>
		</template>

		<expandable-text v-bind="componentProps">
			<template #show-more-label>{{ textSlots["show-more-label"]?.value }}</template>
			<template #show-less-label>{{ textSlots["show-less-label"]?.value }}</template>
		</expandable-text>
	</component-playground>
</template>

<script setup>
/**
 * Lets readers expand and collapse a long text preview and edit its button
 * labels.
 */
import { computed, ref } from "vue";
import useTemplateGenerator from "@/docs/views/components/composables/use-template-generator/use-template-generator";

// Our base text slots, available for the user to update.
const textSlots = ref({
	"show-more-label": {
		label: "Show more label",
		value: "Show more",
	},
	"show-less-label": {
		label: "Show less label",
		value: "Show less",
	},
});

// Props both for the template and for the component example itself.
const props = ref({
	text: {
		label: "text",
		value:
			"A good summary gives readers the main point at a glance. Expand this description to read the extra context, then collapse it again when you are ready to move on to the next item.",
	},
	maxLength: {
		label: "maxLength",
		type: "number",
		value: 80,
	},
});

// Convert our props into a format that can be passed directly to our component.
const componentProps = computed(() => {
	return Object.fromEntries(Object.entries(props.value).map(([key, prop]) => [key, prop.value]));
});

// The code sample generated from the editable example.
const template = useTemplateGenerator("expandable-text", { slots: textSlots, props });
</script>

<template>
	<component-playground
		v-bind="{ copy: template, componentModel }"
		id="playground-form-date"
		v-model="textSlots"
	>
		<template #title>Form date</template>

		<form-date v-bind="componentProps" v-model="componentModel" :date-helpers="dateHelpers">
			{{ textSlots.default?.value }}

			<template #introduction>
				{{ textSlots.introduction?.value }}
			</template>

			<template #help>
				{{ textSlots.help?.value }}
			</template>

			<template #error>
				{{ textSlots.error?.value }}
			</template>
		</form-date>
	</component-playground>
</template>

<script setup>
/**
 * Lets readers try date inputs and quick-select date helpers.
 */
import { computed, ref } from "vue";
import useTemplateGenerator from "@/docs/views/components/composables/use-template-generator/use-template-generator";

// The current model value.
const componentModel = ref(null);

// Our base text slots, available for the user to update.
const textSlots = ref({
	default: {
		label: "Field label",
		value: "When did you first apply?",
	},
	introduction: {
		label: "Introduction",
		value: "Please enter the date you applied, regardless of when your application was processed.",
		type: "textarea",
	},
	help: {
		label: "Help text",
		value: "If you don't know the exact date, please get as close as you can.",
		type: "textarea",
	},
	error: {
		label: "Error text",
		value: "",
		type: "textarea",
	},
});

// Quick-select date helpers, shown as buttons beneath the date inputs. Not
// user-editable in the playground UI; referenced by variable name in the
// generated template.
const dateHelpers = [
	{ label: "Today", unit: "day", value: 0 },
	{ label: "Tomorrow", unit: "day", value: 1 },
	{ label: "+2 days", unit: "day", value: 2 },
];

// Props both for the template and for the component example itself.
const props = ref({
	type: {
		label: "Type",
		value: "date",
		type: "text",
	},
	dateHelpers: {
		label: "Date helpers",
		type: "array",
	},
});

// Convert our props into a format that can be passed directly to our component.
const componentProps = computed(() => {
	return Object.fromEntries(Object.entries(props.value).map(([key, prop]) => [key, prop.value]));
});

// Generates the copyable form-date markup from the playground settings.
const template = useTemplateGenerator("form-date", { slots: textSlots, props });
</script>

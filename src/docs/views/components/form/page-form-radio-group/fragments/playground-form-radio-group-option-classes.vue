<template>
	<component-playground
		v-bind="{ copy: template, componentModel }"
		id="playground-form-radio-group-option-classes"
	>
		<template #title>Custom option classes</template>

		<template #introduction>
			<code>optionClasses</code>
			styles each option row. Use it to change the padding, border and selected colours without
			changing the option content.
		</template>

		<form-radio-group v-bind="componentProps" v-model="componentModel">
			Choose a plan
		</form-radio-group>
	</component-playground>
</template>

<script setup>
/**
 * Shows custom classes for radio option rows.
 */
import { computed, ref } from "vue";
import useTemplateGenerator from "@/docs/views/components/composables/use-template-generator/use-template-generator";

// The currently selected plan.
const componentModel = ref("startup");

// The plans and custom row classes used by this example.
const props = ref({
	options: {
		label: "Options",
		value: [
			{
				label: "Hobby",
				description: "For trying an idea or personal project.",
				value: "hobby",
			},
			{
				label: "Startup",
				description: "For a growing team building its first product.",
				value: "startup",
			},
			{
				label: "Business",
				description: "For established teams with advanced needs.",
				value: "business",
			},
		],
		type: "array",
		variableName: "plans",
	},
	"option-classes": {
		label: "Option classes",
		value:
			"w-full gap-3 rounded-xl border border-border-strong bg-surface-subtle px-5 py-4 hocus-within:border-primary has-checked:border-primary has-checked:bg-primary-subtle",
		isInline: true,
	},
});

// Convert our props into a format that can be passed directly to our component.
const componentProps = computed(() => {
	return Object.fromEntries(Object.entries(props.value).map(([key, prop]) => [key, prop.value]));
});

// Generates the copyable form-radio-group markup from the playground settings.
const template = useTemplateGenerator("form-radio-group", {
	props,
});
</script>

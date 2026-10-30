<template>
	<component-playground
		v-bind="{ copy: template, componentModel }"
		id="playground-form-radio-group-card-option"
		v-model="textSlots"
	>
		<template #title>Card variant</template>

		<template #introduction>
			Setting
			<code>variant="card"</code>
			renders each option as a bordered, selectable card.
		</template>

		<form-radio-group v-bind="componentProps" v-model="componentModel">
			Choose a plan

			<template #option="{ option }">
				<span class="flex min-w-0 flex-1 items-center justify-between gap-3">
					<span class="min-w-0">
						<span class="text-content-strong block font-bold">
							{{ option.label }}
							·
							<span class="text-content-muted font-normal">{{ option.originalOption.price }}</span>
						</span>
						<span class="text-content-muted block">{{ option.description }}</span>
					</span>
				</span>
			</template>
		</form-radio-group>
	</component-playground>
</template>

<script setup>
/**
 * Shows radio options rendered as selectable cards.
 */
import { computed, ref } from "vue";
import useTemplateGenerator from "@/docs/views/components/composables/use-template-generator/use-template-generator";

// The currently selected plan.
const componentModel = ref("startup");
// The custom option slot shown in the copied template.
const textSlots = ref({});

// The pricing tiers used by this example.
const props = ref({
	options: {
		label: "Options",
		value: [
			{
				label: "Hobby",
				description: "For trying an idea or personal project.",
				price: "£0",
				value: "hobby",
			},
			{
				label: "Startup",
				description: "For a growing team building its first product.",
				price: "£29",
				value: "startup",
			},
			{
				label: "Business",
				description: "For established teams with advanced needs.",
				price: "£99",
				value: "business",
			},
		],
		type: "array",
		variableName: "plans",
	},
	variant: {
		label: "Variant",
		value: "card",
	},
});

// Convert our props into a format that can be passed directly to our component.
const componentProps = computed(() => {
	return Object.fromEntries(Object.entries(props.value).map(([key, prop]) => [key, prop.value]));
});

// The custom option slot included in the copied template.
const optionTemplate = [
	'\t<template #option="{ option }">',
	'\t\t<span class="flex min-w-0 flex-1 items-center justify-between gap-3">',
	'\t\t\t<span class="min-w-0">',
	'\t\t\t\t<span class="text-content-strong block font-bold">',
	"\t\t\t\t\t{{ option.label }}",
	"\t\t\t\t\t·",
	'\t\t\t\t\t<span class="text-content-muted font-normal">{{ option.originalOption.price }}</span>',
	"\t\t\t\t</span>",
	'\t\t\t\t<span class="text-content-muted block">{{ option.description }}</span>',
	"\t\t\t</span>",
	"\t\t</span>",
	"\t</template>",
].join("\n");

// Generates the copyable form-radio-group markup from the playground settings.
const template = useTemplateGenerator("form-radio-group", {
	additionalContent: optionTemplate,
	props,
	slots: textSlots,
});
</script>

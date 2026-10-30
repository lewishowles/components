<template>
	<component-playground
		v-bind="{ copy: template, componentModel }"
		id="playground-form-checkbox-group-card-option"
		v-model="textSlots"
	>
		<template #title>Card variant</template>

		<template #introduction>
			Setting
			<code>variant="card"</code>
			renders each option as a bordered, selectable card.
		</template>

		<form-checkbox-group v-bind="componentProps" v-model="componentModel">
			Choose plan features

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
		</form-checkbox-group>
	</component-playground>
</template>

<script setup>
/**
 * Shows checkbox options rendered as selectable cards.
 */
import { computed, ref } from "vue";
import useTemplateGenerator from "@/docs/views/components/composables/use-template-generator/use-template-generator";

// The currently selected plan features.
const componentModel = ref(["analytics"]);
// The custom option slot shown in the copied template.
const textSlots = ref({});

// The pricing tiers used by this example.
const props = ref({
	options: {
		label: "Options",
		value: [
			{
				label: "Analytics",
				description: "Track customer behaviour and conversion trends.",
				price: "£12",
				value: "analytics",
			},
			{
				label: "Priority support",
				description: "Get a response from our support team within one business day.",
				price: "£24",
				value: "priority-support",
			},
			{
				label: "Team seats",
				description: "Invite more people to manage your workspace.",
				price: "£36",
				value: "team-seats",
			},
		],
		type: "array",
		variableName: "features",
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

// Generates the copyable form-checkbox-group markup from the playground
// settings.
const template = useTemplateGenerator("form-checkbox-group", {
	additionalContent: optionTemplate,
	props,
	slots: textSlots,
});
</script>

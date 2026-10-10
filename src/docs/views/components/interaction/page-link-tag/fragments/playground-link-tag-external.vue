<template>
	<component-playground
		v-bind="{ copy: template, componentModel }"
		id="playground-link-tag"
		v-model="textSlots"
	>
		<template #title>External link</template>

		<template #introduction>
			<p>A link to an external resource.</p>
		</template>

		<link-tag v-bind="componentProps" v-model="componentModel">
			{{ textSlots.default?.value }}
		</link-tag>
	</component-playground>
</template>

<script setup>
/**
 * Shows a link that opens an external resource.
 */
import { computed, ref } from "vue";
import useTemplateGenerator from "@/docs/views/components/composables/use-template-generator/use-template-generator";

// The current model value.
const componentModel = ref(null);

// Our base text slots, available for the user to update.
const textSlots = ref({
	default: {
		label: "Link text",
		value: "Visit the Lewis Howles portfolio website",
	},
});

// Props both for the template and for the component example itself.
const props = ref({
	href: {
		label: "href",
		value: "https://howles.dev",
	},
	external: {
		label: "external",
		value: true,
		type: "boolean",
	},
});

// Convert our props into a format that can be passed directly to our component.
const componentProps = computed(() => {
	return Object.fromEntries(Object.entries(props.value).map(([key, prop]) => [key, prop.value]));
});

// Generate the example code shown beside this playground.
const template = useTemplateGenerator("link-tag", { slots: textSlots, props });
</script>

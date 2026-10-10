<template>
	<component-playground v-bind="{ copy: template }" id="playground-image-tag" v-model="textSlots">
		<template #title>Fallback display</template>

		<template #introduction>
			An image tag with an image that fails to load, revealing the fallback.
		</template>

		<image-tag v-bind="componentProps" />
	</component-playground>
</template>

<script setup>
/**
 * Shows the default fallback after an image fails to load.
 */
import { computed, ref } from "vue";
import useTemplateGenerator from "@/docs/views/components/composables/use-template-generator/use-template-generator";

// Props both for the template and for the component example itself.
const props = ref({
	src: {
		label: "Source",
		value: "#",
		type: "text",
		isInline: true,
	},
	class: {
		label: "Class",
		value: "size-25 rounded-lg",
		type: "text",
		isInline: true,
	},
});

// Convert our props into a format that can be passed directly to our component.
const componentProps = computed(() => {
	return Object.fromEntries(Object.entries(props.value).map(([key, prop]) => [key, prop.value]));
});

// Generate the example code shown beside this playground.
const template = useTemplateGenerator("image-tag", { props });
</script>

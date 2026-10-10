import { computed, ref } from "vue";
import { deepCopy } from "@lewishowles/helpers/object";
import { isNonEmptyString, toCamelCase } from "@lewishowles/helpers/string";

import useTemplateGenerator from "@/docs/views/components/composables/use-template-generator/use-template-generator";

/**
 * Create metadata-backed state for a component playground variant.
 *
 * @param  {object}  componentMetadata
 *     Metadata for the component being rendered.
 * @param  {string}  variantName
 *     The snippet variant to display.
 *
 * @throws  {Error}
 *     If the component metadata or variant is missing.
 *
 * @returns  {object}
 *     The editable state and generated example for this variant.
 */
export function useComponentPlayground(componentMetadata, variantName) {
	if (!componentMetadata) {
		throw new Error("Component playground metadata is required.");
	}

	if (!isNonEmptyString(variantName)) {
		throw new Error("A component playground variant name is required.");
	}

	// Find the requested example in the component metadata.
	const example = componentMetadata.examples.find((example) => example.name === variantName);

	if (!example) {
		throw new Error(`Unknown ${componentMetadata.name} playground variant: ${variantName}`);
	}

	// Keep the playground text editable for the example.
	const textSlots = ref(deepCopy(example.snippet.slots));
	// Keep a copy of the example props for the preview and generated code.
	const props = ref(deepCopy(example.snippet.props ?? {}));
	// Keep editable event handlers for the example.
	const events = ref(deepCopy(example.snippet.events ?? {}));

	// Props ready to pass to the live component preview.
	const componentProps = computed(() => {
		return Object.fromEntries(
			Object.entries(props.value).map(([key, prop]) => [toCamelCase(key), prop.value]),
		);
	});

	// Generate the example code shown beside this playground.
	const template = useTemplateGenerator(componentMetadata.name, {
		slots: textSlots,
		props,
		events,
	});

	return {
		componentProps,
		events,
		example,
		props,
		template,
		textSlots,
	};
}

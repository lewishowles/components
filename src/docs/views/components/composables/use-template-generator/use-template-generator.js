import { computed, unref } from "vue";
import { isNonEmptyArray } from "@lewishowles/helpers/array";
import { isNonEmptyObject } from "@lewishowles/helpers/object";
import { isNonEmptyString } from "@lewishowles/helpers/string";
import { isNumber } from "@lewishowles/helpers/number";
import useTranslationMode from "@/docs/composables/use-translation-mode/use-translation-mode";

/**
 * Generate a component template based on the provided text slots.
 *
 * @param  {string}  componentTag
 *     The tag for this component, e.g. `form-field`.
 * @param  {object}  options
 *     Additional options.
 * @param  {ref}  options.slots
 *     The slots to add to the component code.
 * @param  {ref}  options.props
 *     Any additional props to pass to the opening component tag as a `v-model`.
 *     The template will extract the key and `.value` to generate pairs.
 * @param  {ref}  options.events
 *     Any additional events to pass to apply to the opening component tag. The
 *     template will extract the key and `.value` to generate pairs.
 * @param  {string}  options.setup
 *     Literal code, such as a variable declaration, shown above the generated
 *     template in the copy output.
 * @param  {mixed}  options.additionalContent
 *     Any additional content to add to the template (after slots). This can be
 *     a string to be used as-is, or an array of strings. It is recommended to
 *     use the output from another instance of `useTemplateGenerator` if
 *     intending to join multiple components.
 * @param  {number}  options.indent
 *     Whether to indent the output, useful when using the output of this
 *     composable in the content of another component.
 *
 * @returns  {ComputedRef}
 *     The generated component markup.
 */
export default function useTemplateGenerator(
	componentTag,
	{
		slots = null,
		props = null,
		events = null,
		setup = null,
		additionalContent = null,
		indent,
	} = {},
) {
	// Read the active translation settings for generated examples.
	const { useTranslation, translationPathPrefix } = useTranslationMode();

	// The generated component markup, including any setup code.
	const template = computed(() => {
		// Read the default slot content for the generated example.
		let internalDefaultContent = getPlaygroundSlotContent("default");

		// Normalise the setup code for the generated example.
		const internalSetupContent = getStandardisedContentString(setup);
		// Normalise the companion markup for the generated example.
		const internalAdditionalContent = getStandardisedContentString(additionalContent);
		// Track whether any slots were provided.
		const haveSlots = isNonEmptyObject(slots);
		// Track whether the example has default slot content.
		const haveDefaultContent = isNonEmptyString(internalDefaultContent);
		// Track whether the example has companion markup.
		const haveAdditionalContent = isNonEmptyString(internalAdditionalContent);

		// If this is an empty component, render it as self-closing.
		if (!haveDefaultContent && !haveSlots && !haveAdditionalContent) {
			// Apply the requested indentation to the generated markup.
			const generatedTemplate = applyIndent(
				`<${componentTag}${propsTemplate.value}${eventsTemplate.value} />`,
				indent,
			);

			return getStandardisedContentString([internalSetupContent, generatedTemplate]);
		}

		// Build the component markup, starting from the opening tag.
		let template = `<${componentTag}${propsTemplate.value}${eventsTemplate.value}>`;

		// Collect the content between the component tags.
		const templateSections = [];

		// Add the default slot content, if provided.
		if (haveDefaultContent) {
			// If the content is itself a component, its indentation needs to be
			// handled differently to if it's just text, because a component
			// will be indented as a whole.
			if (!internalDefaultContent.startsWith("\t")) {
				internalDefaultContent = applyIndent(internalDefaultContent, 1);
			}

			templateSections.push(internalDefaultContent);
		}

		// Add any existing slot templates.
		if (isNonEmptyArray(slotTemplateSegments.value)) {
			templateSections.push(...slotTemplateSegments.value.map((content) => `\t${content}`));
		}

		// Add any existing additional content.
		if (isNonEmptyString(internalAdditionalContent)) {
			templateSections.push(internalAdditionalContent);
		}

		template += `\n${getStandardisedContentString(templateSections)}`;

		template += `\n</${componentTag}>`;

		// Apply indentation if needed.
		const generatedTemplate = applyIndent(template, indent);

		return getStandardisedContentString([internalSetupContent, generatedTemplate]);
	});

	// Generate a template fragment representing the provided props, extracting
	// each prop's key and ".value" to generate pairs to use in a v-bind string.
	const propsTemplate = computed(() => {
		// Read the current prop values from a ref or plain object.
		const stableProps = unref(props);

		if (!isNonEmptyObject(stableProps)) {
			return "";
		}

		// Props that will appear inline, e.g. name="name".
		const inlineProps = [];
		// Props that will appear in a bind, e.g. v-bind="{ name: 'name' }".
		const boundProps = [];

		// For each of our props, we generate a template string and add it
		// to the template, if it contains content.
		for (const propKey in stableProps) {
			if (!Object.prototype.hasOwnProperty.call(stableProps, propKey)) {
				continue;
			}

			// Read the configuration for this prop.
			const prop = stableProps[propKey];
			// Whether this prop is written as a literal attribute.
			const isPropInline = prop.isInline === true;
			// Whether this prop is bound to a variable.
			const isPropVariable = prop.isVariable === true;

			// Prepare the value displayed for this prop.
			let propContent = prop.value;

			switch (prop.type) {
				case "boolean":
					break;
				case "select":
				case "object":
				case "array":
					// We set this to null so that the prop is defined as just a
					// variable, which is how it would be defined in most
					// occasions. This allows the playground to define real
					// options, for example, that don't show up in the template
					// and just need to be removed.
					propContent = null;

					break;
				case "number":
					// We don't want to modify numbers.
					break;
				default:
					// If the prop is inline, we don't want to wrap it in
					// further quotes.
					if (!isPropInline) {
						propContent = `'${propContent}'`;
					}

					break;
			}

			if (propContent !== null && !isPropVariable) {
				if (isPropInline === true) {
					inlineProps.push(`${propKey}="${propContent}"`);

					continue;
				}

				boundProps.push(`${propKey}: ${propContent}`);
			} else if (isNonEmptyString(prop.variableName)) {
				boundProps.push(`${propKey}: ${prop.variableName}`);
			} else {
				boundProps.push(`${propKey}`);
			}
		}

		// Collect the prop attributes for the opening tag.
		const propsStringPieces = [];

		if (isNonEmptyArray(inlineProps)) {
			propsStringPieces.push(...inlineProps);
		}

		if (isNonEmptyArray(boundProps)) {
			propsStringPieces.push(`v-bind="{ ${boundProps.join(", ")} }"`);
		}

		if (!isNonEmptyArray(propsStringPieces)) {
			return "";
		}

		return ` ${propsStringPieces.join(" ")}`;
	});

	// Generate a template fragment representing the provided events, extracting
	// each event's key and ".value" to generate pairs.
	const eventsTemplate = computed(() => {
		// Read the current event values from a ref or plain object.
		const stableEvents = unref(events);

		if (!isNonEmptyObject(stableEvents)) {
			return "";
		}

		// Collect the event handlers for the opening tag.
		const inlineEvents = [];

		// For each of our props, we generate a template string and add it to
		// the template, if it contains content.
		for (const eventKey in stableEvents) {
			if (!Object.prototype.hasOwnProperty.call(stableEvents, eventKey)) {
				continue;
			}

			// Read the configuration for this event.
			const event = stableEvents[eventKey];
			// Prepare the handler displayed for this event.
			const eventContent = event.value;

			if (isNonEmptyString(eventContent)) {
				inlineEvents.push(`@${eventKey}="${eventContent}"`);
			}
		}

		if (!isNonEmptyArray(inlineEvents)) {
			return "";
		}

		return ` ${inlineEvents.join(" ")}`;
	});

	// Generate a template fragment representing the provided slots.
	const slotTemplateSegments = computed(() => {
		// Read the current slot values from a ref or plain object.
		const stableSlots = unref(slots);

		if (!isNonEmptyObject(stableSlots)) {
			return [];
		}

		// Collect the default and named slot markup.
		let templateSegments = [];

		// For each of our text slots, we generate a template string and add it
		// to the template, if it contains content.
		for (const slotKey in stableSlots) {
			if (!Object.prototype.hasOwnProperty.call(stableSlots, slotKey)) {
				continue;
			}

			// We ignore default, as it follows a different pattern.
			if (slotKey === "default") {
				continue;
			}

			// Prepare the content displayed in this slot.
			let slotContent = getPlaygroundSlotContent(slotKey);

			if (isNonEmptyString(slotContent)) {
				// Similar to default content, if the content is itself a
				// component, its indentation needs to be handled differently to
				// if it's just text, because a component should be generated
				// using this method, and indented appropriately.
				if (!slotContent.startsWith("\t")) {
					slotContent = `\t${slotContent}`;
				}

				templateSegments.push(
					`<template #${slotKey}>\n${applyIndent(slotContent, 1)}\n\t</template>`,
				);
			}
		}

		return templateSegments;
	});

	/**
	 * Retrieve the appropriate slot content for a given slot key; either raw
	 * content, or a vue-i18n ready translation string.
	 *
	 * @param  {string}  slotKey
	 *     The key of the slot for which to retrieve slot content.
	 *
	 * @returns  {string}
	 *     The slot content or its translation expression.
	 */
	function getPlaygroundSlotContent(slotKey) {
		// Read the current slot values from a ref or plain object.
		const stableSlots = unref(slots);

		if (!isNonEmptyObject(stableSlots) || !stableSlots[slotKey]) {
			return "";
		}

		// If we're using translation mode, we return a vue-i18n ready
		// translation, combining any translationPathPrefix with the key for
		// the slot.
		if (useTranslation.value) {
			// Build the translation key for this slot.
			let slotContent = [translationPathPrefix.value, slotKey]
				.filter((pathPart) => pathPart)
				.join(".");

			slotContent = `{{ t("${slotContent}") }}`;

			return slotContent;
		}

		return getStandardisedContentString(stableSlots[slotKey].value);
	}

	/**
	 * Get a standardised form of the given content, converting refs or arrays
	 * as necessary.
	 *
	 * @param  {Array|string|object}  content
	 *     The provided content to standardise.
	 *
	 * @returns  {string}
	 *     The content with consistent surrounding blank lines.
	 */
	function getStandardisedContentString(content) {
		// Read the current content from a ref or plain value.
		const stableContent = unref(content);

		if (isNonEmptyArray(stableContent)) {
			// Strip each section's surrounding blank lines so joining the
			// sections adds exactly one blank line between them.
			return stableContent
				.map((section) => {
					// Read the current section from a ref or plain value.
					const stableSection = unref(section);

					return isNonEmptyString(stableSection)
						? stableSection.replace(/^\n+|\n+$/g, "")
						: stableSection;
				})
				.filter((section) => isNonEmptyString(section))
				.join("\n\n");
		}

		if (isNonEmptyString(stableContent)) {
			return stableContent.replace(/^\n+|\n+$/g, "");
		}

		return "";
	}

	/**
	 * If an indent is provided, indent the template output each time we
	 * encounter a new line.
	 *
	 * @param  {string}  template
	 *     The template to indent.
	 * @param  {number}  indentLevel
	 *     The base indent level for this template.
	 *
	 * @returns  {string}
	 *     The template with the requested indentation.
	 */
	function applyIndent(template, indentLevel) {
		if (!isNumber(indentLevel) || indentLevel <= 0) {
			return template;
		}

		// The tabs added at the start of each line.
		const tabString = "\t".repeat(indentLevel);

		return `${tabString}${template.replace(/\n(?!\n)/g, `\n${tabString}`)}`;
	}

	return template;
}

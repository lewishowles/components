// A prefix or suffix value matching this names an icon component, which is
// rendered instead of text.
const iconPattern = /^icon-[a-z][a-z0-9-]*$/;
// Keys that can be written without quotes in the generated fields object.
const identifierPattern = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/;

/**
 * Generates pasteable Vue source from the records returned by parseForm.
 *
 * @param  {object[]}  records
 *     Ordered fields and sections returned by parseForm.
 * @param  {object}  options
 *     Generation settings. outputMode is full (the default) for a complete
 *     component with a form-wrapper, or fields for a template with the card
 *     layout and form-field markup followed by a script with only the fields
 *     object. Fields mode has no form-wrapper or submit handling.
 *
 * @throws  {Error}
 *     When records contain no fields or the output mode is unknown.
 *
 * @returns  {string}
 *     Pasteable Vue source.
 */
function generateForm(records, options = {}) {
	// Read the requested output mode, defaulting to a complete form.
	const { outputMode = "full" } = options;

	if (!Array.isArray(records) || !records.some((record) => record.kind === "field")) {
		throw new Error("At least one parsed field is required.");
	}

	if (outputMode !== "full" && outputMode !== "fields") {
		throw new Error(`Unknown output mode: ${outputMode}`);
	}

	// Full output wraps the fields in a form-wrapper with submit handling.
	const isFull = outputMode === "full";
	// Each field's non-default settings, keyed by field name.
	const fields = {};
	// Sections in the order they appear in the form list.
	const sections = [];
	// Fields before the first section heading, rendered outside any section.
	const leadingFields = [];

	// The section that new fields join, or null before the first heading.
	let currentSection = null;

	for (const record of records) {
		if (record.kind === "section") {
			currentSection = { ...record, fields: [] };

			sections.push(currentSection);
			continue;
		}

		// The field's non-default settings.
		const settings = {};

		if (record.options) {
			settings.options = record.options;
		}

		if (record.default !== undefined) {
			settings.default = record.default;
		}

		if (record.rules) {
			settings.rules = record.rules;
		}

		if (Object.keys(settings).length) {
			fields[record.name] = settings;
		}

		if (currentSection) {
			currentSection.fields.push(record);
		} else {
			leadingFields.push(record);
		}
	}

	// The fields object as JavaScript source.
	const fieldLiteral = formatLiteral(fields);
	// The lines of the generated script block.
	const scriptLines = ["<script setup>"];

	if (isFull) {
		scriptLines.push('import { ref } from "vue";', "", "const formData = ref({});");
	}

	scriptLines.push(`const fields = ${fieldLiteral};`);

	if (isFull) {
		scriptLines.push(
			"",
			"function handleSubmit(submittedData) {",
			"\t// Save the submitted form data here.",
			"}",
		);
	}

	scriptLines.push("</script>");

	// The complete script block.
	const script = scriptLines.join("\n");
	// The card sits one level deeper when a form-wrapper surrounds it.
	const cardDepth = isFull ? 2 : 1;
	// Leading fields and sections inside the card, in order.
	const bodyParts = [];

	if (leadingFields.length) {
		bodyParts.push(renderLeadingFields(leadingFields, cardDepth + 1));
	}

	bodyParts.push(...sections.map((section) => renderSection(section, cardDepth + 1)));

	// The card contents, with a blank line between each part.
	const body = bodyParts.join("\n\n");
	// The lines of the generated template block.
	const templateLines = ["<template>"];

	if (isFull) {
		templateLines.push(
			'\t<form-wrapper v-model="formData" v-bind="{ fields }" class="max-w-2xl" @submit="handleSubmit">',
		);
	}

	templateLines.push(
		`${"\t".repeat(cardDepth)}<content-card>`,
		body,
		`${"\t".repeat(cardDepth)}</content-card>`,
	);

	if (isFull) {
		templateLines.push(
			"",
			"\t\t<template #submit-button-label>Submit</template>",
			"\t</form-wrapper>",
		);
	}

	templateLines.push("</template>");

	return [templateLines.join("\n"), script].join("\n\n");
}

/**
 * Writes field settings as JavaScript source, indenting objects with tabs and
 * keeping each array on one line for the user's formatter to wrap.
 *
 * @param  {unknown}  value
 *     A field setting, array or nested object.
 * @param  {number}  depth
 *     The current indentation depth.
 *
 * @returns  {string}
 *     The JavaScript source for the value.
 */
function formatLiteral(value, depth = 0) {
	if (Array.isArray(value)) {
		return `[${value.map(formatInlineLiteral).join(", ")}]`;
	}

	if (value !== null && typeof value === "object" && !(value instanceof RegExp)) {
		// The object's properties; an empty object is written as {}.
		const entries = Object.entries(value);

		if (entries.length === 0) {
			return "{}";
		}

		// One indented line per property.
		const properties = entries.map(([key, entry]) => {
			return `${"\t".repeat(depth + 1)}${formatKey(key)}: ${formatLiteral(entry, depth + 1)},`;
		});

		return `{\n${properties.join("\n")}\n${"\t".repeat(depth)}}`;
	}

	return formatInlineLiteral(value);
}

/**
 * Writes array values and their nested objects on one line.
 *
 * @param  {unknown}  value
 *     A value inside a generated array.
 *
 * @returns  {string}
 *     The JavaScript source for the value.
 */
function formatInlineLiteral(value) {
	if (value instanceof RegExp) {
		return value.toString();
	}

	if (Array.isArray(value)) {
		return `[${value.map(formatInlineLiteral).join(", ")}]`;
	}

	if (value !== null && typeof value === "object") {
		// Each property as key: value, for a one-line object.
		const properties = Object.entries(value).map(
			([key, entry]) => `${formatKey(key)}: ${formatInlineLiteral(entry)}`,
		);

		return properties.length ? `{ ${properties.join(", ")} }` : "{}";
	}

	// Escape < so a value containing </script> cannot end the script block.
	return JSON.stringify(value).replaceAll("<", "\\u003c");
}

/**
 * Quotes field setting keys that cannot be written as JavaScript identifiers.
 *
 * @param  {string}  key
 *     A key in the generated fields object.
 *
 * @returns  {string}
 *     The key as JavaScript source.
 */
function formatKey(key) {
	return identifierPattern.test(key) ? key : JSON.stringify(key);
}

/**
 * Renders a card section for fields before the first heading.
 *
 * @param  {object[]}  fields
 *     The fields before the first section.
 * @param  {number}  depth
 *     The number of tabs before the element.
 *
 * @returns  {string}
 *     The Vue template fragment.
 */
function renderLeadingFields(fields, depth) {
	// The tabs before each field element.
	const indent = "\t".repeat(depth);

	return [
		`${indent}<content-card-section class="p-8">`,
		fields.map((field) => renderField(field, depth + 1)).join("\n\n"),
		`${indent}</content-card-section>`,
	].join("\n");
}

/**
 * Renders a headed section and its fields inside a card section.
 *
 * @param  {object}  section
 *     A parsed section with its fields.
 * @param  {number}  depth
 *     The number of tabs before the element.
 *
 * @returns  {string}
 *     The Vue template fragment.
 */
function renderSection(section, depth) {
	// The tabs before the section element.
	const indent = "\t".repeat(depth);

	// The section markup, one entry per line.
	const lines = [
		`${indent}<content-card-section class="p-8">`,
		`${indent}\t<form-fieldset>`,
		`${indent}\t\t<template #title>${escapeHtml(section.title)}</template>`,
	];

	if (section.description) {
		lines.push(
			"",
			`${indent}\t\t<template #introduction>`,
			`${indent}\t\t\t${escapeHtml(section.description)}`,
			`${indent}\t\t</template>`,
		);
	}

	for (const field of section.fields) {
		lines.push("", renderField(field, depth + 2));
	}

	lines.push(`${indent}\t</form-fieldset>`, `${indent}</content-card-section>`);

	return lines.join("\n");
}

/**
 * Renders a form field with its label and named slots.
 *
 * @param  {object}  field
 *     A parsed field record.
 * @param  {number}  depth
 *     The number of tabs before the field.
 *
 * @returns  {string}
 *     The Vue template fragment.
 */
function renderField(field, depth) {
	// The tabs before the form-field element.
	const indent = "\t".repeat(depth);
	// Every field has a type and name; optional attributes are added below.
	const attributes = [`type="${escapeHtml(field.type)}"`, `name="${escapeHtml(field.name)}"`];

	if (field.placeholder) {
		attributes.push(`placeholder="${escapeHtml(field.placeholder)}"`);
	}

	if (field.id) {
		attributes.push(`id="${escapeHtml(field.id)}"`);
	}

	// The form-field element, with slot templates added below.
	const lines = [
		`${indent}<form-field ${attributes.join(" ")}>`,
		`${indent}\t${escapeHtml(field.label)}`,
	];

	for (const slot of ["introduction", "prefix", "suffix", "help"]) {
		if (!field[slot]) {
			continue;
		}

		// The text the form list gave for this slot.
		const content = field[slot];

		// An icon name renders as that icon; anything else is text.
		const slotContent =
			(slot === "prefix" || slot === "suffix") && iconPattern.test(content)
				? `<${content} />`
				: escapeHtml(content);

		lines.push(
			"",
			`${indent}\t<template #${slot}>`,
			`${indent}\t\t${slotContent}`,
			`${indent}\t</template>`,
		);
	}

	lines.push(`${indent}</form-field>`);

	return lines.join("\n");
}

/**
 * Escapes user text before it goes into Vue markup. It also breaks up {{ so
 * that Vue does not read the text as an interpolation.
 *
 * @param  {string}  value
 *     The text to insert.
 *
 * @returns  {string}
 *     Safe HTML text or an attribute value.
 */
function escapeHtml(value) {
	return value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&#39;")
		.replaceAll("{{", "&#123;&#123;");
}

export { generateForm };

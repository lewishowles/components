/** Prefix and suffix values that name an icon component, rendered as that component instead of text. */
const iconPattern = /^icon-[a-z][a-z0-9-]*$/;
/** Object keys that can be written without quotes in the generated fields object. */
const identifierPattern = /^[a-zA-Z_$][a-zA-Z0-9_$]*$/;

/**
 * Generates pasteable Vue source from the records returned by parseForm.
 * Throws when the records contain no fields or the output mode is unknown.
 *
 * @param  {object[]}  records
 *     Ordered fields and sections returned by parseForm.
 * @param  {object}  options
 *     Generation settings. outputMode is full (the default) for a complete
 *     component with a form-wrapper, or fields for a template with the card
 *     layout and form-field markup followed by a script with only the fields object.
 *     Fields mode has no form-wrapper or submit handling.
 * @returns {string}
 *     Pasteable Vue source.
 */
function generateForm(records, options = {}) {
	const { outputMode = "full" } = options;

	if (!Array.isArray(records) || !records.some((record) => record.kind === "field")) {
		throw new Error("At least one parsed field is required.");
	}

	if (outputMode !== "full" && outputMode !== "fields") {
		throw new Error(`Unknown output mode: ${outputMode}`);
	}

	const isFull = outputMode === "full";
	const fields = {};
	const sections = [];
	const leadingFields = [];

	let currentSection = null;

	for (const record of records) {
		if (record.kind === "section") {
			currentSection = { ...record, fields: [] };

			sections.push(currentSection);
			continue;
		}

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

	const fieldLiteral = formatLiteral(fields);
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

	const script = scriptLines.join("\n");
	const cardDepth = isFull ? 2 : 1;
	const bodyParts = [];

	if (leadingFields.length) {
		bodyParts.push(renderLeadingFields(leadingFields, cardDepth + 1));
	}

	bodyParts.push(...sections.map((section) => renderSection(section, cardDepth + 1)));

	const body = bodyParts.join("\n\n");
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
 * @returns {string}
 *     The JavaScript source for the value.
 */
function formatLiteral(value, depth = 0) {
	if (Array.isArray(value)) {
		return `[${value.map(formatInlineLiteral).join(", ")}]`;
	}

	if (value !== null && typeof value === "object" && !(value instanceof RegExp)) {
		const entries = Object.entries(value);

		if (entries.length === 0) {
			return "{}";
		}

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
 * @returns {string}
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
		const properties = Object.entries(value).map(
			([key, entry]) => `${formatKey(key)}: ${formatInlineLiteral(entry)}`,
		);

		return properties.length ? `{ ${properties.join(", ")} }` : "{}";
	}

	// Escaping < stops a value containing </script> from ending the script block early.
	return JSON.stringify(value).replaceAll("<", "\\u003c");
}

/**
 * Quotes field setting keys that cannot be written as JavaScript identifiers.
 *
 * @param  {string}  key
 *     A key in the generated fields object.
 * @returns {string}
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
 * @returns {string}
 *     The Vue template fragment.
 */
function renderLeadingFields(fields, depth) {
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
 * @returns {string}
 *     The Vue template fragment.
 */
function renderSection(section, depth) {
	const indent = "\t".repeat(depth);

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
 * @returns {string}
 *     The Vue template fragment.
 */
function renderField(field, depth) {
	const indent = "\t".repeat(depth);
	const attributes = [`type="${escapeHtml(field.type)}"`, `name="${escapeHtml(field.name)}"`];

	if (field.placeholder) {
		attributes.push(`placeholder="${escapeHtml(field.placeholder)}"`);
	}

	if (field.id) {
		attributes.push(`id="${escapeHtml(field.id)}"`);
	}

	const lines = [
		`${indent}<form-field ${attributes.join(" ")}>`,
		`${indent}\t${escapeHtml(field.label)}`,
	];

	for (const slot of ["introduction", "prefix", "suffix", "help"]) {
		if (!field[slot]) {
			continue;
		}

		const content = field[slot];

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
 * @returns {string}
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

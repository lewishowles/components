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
 *     component with a form-wrapper, or fields for the script containing the
 *     fields object and form-field markup without a form-wrapper.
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

	const fields = {};
	const topLevelItems = [];

	let currentSection = null;

	for (const record of records) {
		if (record.kind === "section") {
			currentSection = { ...record, fields: [] };

			topLevelItems.push(currentSection);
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
			topLevelItems.push(record);
		}
	}

	const fieldLiteral = formatLiteral(fields);
	const scriptLines = ["<script setup>"];

	if (outputMode === "full") {
		scriptLines.push('import { ref } from "vue";', "", "const formData = ref({});");
	}

	scriptLines.push(`const fields = ${fieldLiteral};`);

	if (outputMode === "full") {
		scriptLines.push(
			"",
			"function onSubmit(submittedData) {",
			"\t// Save the submitted form data here.",
			"}",
		);
	}

	scriptLines.push("</script>");

	const script = scriptLines.join("\n");

	const body = topLevelItems
		.map((item) => renderItem(item, outputMode === "full" ? 2 : 0))
		.join("\n\n");

	if (outputMode === "fields") {
		return [script, body].join("\n\n");
	}

	return [
		script,
		"",
		"<template>",
		'\t<form-wrapper v-model="formData" :fields="fields" @submit="onSubmit">',
		body,
		"",
		"\t\t<template #submit-button-label>Submit</template>",
		"\t</form-wrapper>",
		"</template>",
	].join("\n");
}

/**
 * Writes field settings as JavaScript source in the project's style: tab
 * indentation, unquoted keys where possible and trailing commas.
 *
 * @param  {unknown}  value
 *     A field setting, array or nested object.
 * @param  {number}  depth
 *     The current indentation depth.
 * @returns {string}
 *     The JavaScript source for the value.
 */
function formatLiteral(value, depth = 0) {
	if (value instanceof RegExp) {
		return value.toString();
	}

	if (Array.isArray(value)) {
		if (value.length === 0) {
			return "[]";
		}

		const items = value.map(
			(item) => `${"\t".repeat(depth + 1)}${formatLiteral(item, depth + 1)},`,
		);

		return `[\n${items.join("\n")}\n${"\t".repeat(depth)}]`;
	}

	if (value !== null && typeof value === "object") {
		const entries = Object.entries(value);

		if (entries.length === 0) {
			return "{}";
		}

		const properties = entries.map(([key, entry]) => {
			const name = identifierPattern.test(key) ? key : JSON.stringify(key);

			return `${"\t".repeat(depth + 1)}${name}: ${formatLiteral(entry, depth + 1)},`;
		});

		return `{\n${properties.join("\n")}\n${"\t".repeat(depth)}}`;
	}

	// Escaping < stops a value containing </script> from ending the script block early.
	return JSON.stringify(value).replaceAll("<", "\\u003c");
}

/**
 * Renders a field, or a section with its fields.
 *
 * @param  {object}  item
 *     A field or section record.
 * @param  {number}  depth
 *     The number of tabs before the element.
 * @returns {string}
 *     The Vue template fragment.
 */
function renderItem(item, depth) {
	if (item.kind === "field") {
		return renderField(item, depth);
	}

	const indent = "\t".repeat(depth);

	const lines = [
		`${indent}<form-fieldset>`,
		`${indent}\t<template #title>${escapeHtml(item.title)}</template>`,
	];

	if (item.description) {
		lines.push(`${indent}\t<template #introduction>${escapeHtml(item.description)}</template>`);
	}

	for (const field of item.fields) {
		lines.push("", renderField(field, depth + 1));
	}

	lines.push(`${indent}</form-fieldset>`);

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
	const attributes = [`name="${escapeHtml(field.name)}"`, `type="${escapeHtml(field.type)}"`];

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

		lines.push(`${indent}\t<template #${slot}>${slotContent}</template>`);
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

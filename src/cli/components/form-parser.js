import { isNonEmptyString } from "@lewishowles/helpers/string";

/** The markers that separate parts of a field line. */
const markers = new Set(["/", "@", "~", "?", "|", "<", ">", "#", "!", "[", "="]);

/** Short type symbols, each mapped to the form-field type it stands for. */
const types = {
	i: "text",
	e: "email",
	pw: "password",
	ta: "textarea",
	d: "date",
	s: "select",
	cb: "checkbox",
	cbg: "checkbox-group",
	rbg: "radio-group",
	bg: "button-group",
	co: "combo-box",
	f: "file",
};

/** Full form-field type names, which a line can use instead of a short symbol. */
const typeNames = new Set(Object.values(types));

/** Field types that take an options list. */
const optionTypes = new Set([
	"select",
	"radio-group",
	"checkbox-group",
	"button-group",
	"combo-box",
]);

/** Field types whose input shows a placeholder. */
const placeholderTypes = new Set(["text", "email", "password", "textarea", "combo-box"]);

/**
 * The slots each field type's component renders. A marker for any other slot
 * fails, so the generated form never contains a slot that shows nothing. Keep
 * this in step with the field components when their slots change.
 */
const supportedSlots = {
	text: ["introduction", "help", "prefix", "suffix"],
	email: ["introduction", "help", "prefix", "suffix"],
	password: ["introduction", "help", "prefix", "suffix"],
	textarea: ["introduction", "help"],
	date: ["introduction", "help"],
	select: ["introduction", "help"],
	checkbox: ["help"],
	"checkbox-group": ["introduction", "help"],
	"radio-group": ["introduction", "help"],
	"button-group": ["introduction", "help"],
	"combo-box": ["introduction", "help", "prefix", "suffix"],
	file: ["introduction", "help"],
};

/** The slot that each slot marker fills. */
const slotMarkers = { "~": "introduction", "?": "help", "<": "prefix", ">": "suffix" };

/** Rules that take no value, keyed by every name a line can use, including the r shorthand. */
const plainRules = {
	r: "required",
	required: "required",
	email: "email",
};

/** Rules that take one number, stored under an option with the same name as the rule. */
const numberRules = new Set(["min", "max", "size"]);
/** Rules whose value is the name of another field. */
const fieldRules = new Set(["same", "different"]);

/**
 * Every rule name a line can use. custom is listed so that it gets its own
 * error message, since its validator function cannot be written in a line.
 */
const ruleNames = new Set([
	...Object.keys(plainRules),
	...numberRules,
	...fieldRules,
	"between",
	"in",
	"not_in",
	"regexp",
	"custom",
]);

/** Field names that work as form data keys and as name attributes. */
const namePattern = /^[a-zA-Z_][a-zA-Z0-9_-]*$/;

/**
 * Turns a form list, with one field or section heading per line, into field
 * and section records in their original order.
 *
 * Throws an error naming the line and token for anything it cannot read, and
 * when the list contains no fields.
 *
 * @param  {string}  input
 *     The form list to parse.
 * @returns {object[]}
 *     Ordered section records with kind, title and description, and field
 *     records with kind, label, name and type. Fields can also have options,
 *     default, rules, introduction, help, prefix, suffix, placeholder and id.
 */
function parseForm(input) {
	if (!isNonEmptyString(input)) {
		throw new Error("No fields provided.");
	}

	const records = [];
	const names = new Set();
	const fieldReferences = [];

	for (const [index, rawLine] of input.split(/\r?\n/).entries()) {
		if (!rawLine.trim()) {
			continue;
		}

		const line = index + 1;
		const inputLine = rawLine.trimStart();
		const parts = splitLine(inputLine, line);
		// A quoted label is kept exactly as written, including its spaces.
		const label = inputLine.startsWith('"') ? parts[0].value : parts[0].value.trim();
		const namePart = parts.find((part) => part.marker === "@");
		const seenMarkers = new Set();

		for (const part of parts.slice(1)) {
			if (part.marker !== "!" && seenMarkers.has(part.marker)) {
				fail(line, `${part.marker}${part.value}`, "This marker can only appear once per line.");
			}

			seenMarkers.add(part.marker);
		}

		if (!label.trim()) {
			fail(line, rawLine, "The label is empty.");
		}

		if (!namePart) {
			const description = parts.find((part) => part.marker === "?");
			const otherPart = parts.find((part) => part.marker && part.marker !== "?");

			if (otherPart) {
				fail(
					line,
					`${otherPart.marker}${otherPart.value}`,
					"A section only accepts a description.",
				);
			}

			records.push({
				kind: "section",
				title: label,
				description: description?.value.trim() || undefined,
			});

			continue;
		}

		const name = namePart.value.trim();

		// __proto__ would set the prototype of the generated fields object instead of adding a field.
		if (!namePattern.test(name) || name === "__proto__") {
			fail(
				line,
				`@${name}`,
				"The field name must start with a letter or underscore and contain only letters, digits, underscores or hyphens.",
			);
		}

		if (names.has(name)) {
			fail(line, `@${name}`, "The field name is repeated.");
		}

		names.add(name);

		const { field, references } = parseField(parts, label, name, line);

		records.push(field);
		fieldReferences.push(...references);
	}

	if (!records.some((record) => record.kind === "field")) {
		throw new Error("No fields provided.");
	}

	for (const reference of fieldReferences) {
		if (!names.has(reference.name)) {
			fail(reference.line, reference.token, "The rule must name a field in this form.");
		}
	}

	return records;
}

/**
 * Builds one field from its line and checks each marked value against the field
 * type. Also returns the other fields it refers to, which are checked once every
 * line is read.
 *
 * @param  {object[]}  parts
 *     The label and marked parts from one field line.
 * @param  {string}  label
 *     The field label.
 * @param  {string}  name
 *     The field name, already trimmed and checked by the caller.
 * @param  {number}  line
 *     The source line number for errors.
 * @returns {object}
 *     The field record and its references to other fields.
 */
function parseField(parts, label, name, line) {
	const field = { kind: "field", label, name, type: "text" };
	const references = [];
	const slotParts = [];

	for (const part of parts.slice(1)) {
		const value = part.value.trim();

		if (!value) {
			fail(line, part.marker, "A value is required after this marker.");
		}

		if (slotMarkers[part.marker] || part.marker === "|") {
			slotParts.push(part);
		}

		switch (part.marker) {
			case "@":
				break;

			case "/":
				field.type = types[value] ?? (typeNames.has(value) ? value : undefined);

				if (!field.type) {
					fail(line, `/${value}`, "Unknown field type.");
				}

				break;

			case "[":
				if (!value.endsWith("]")) {
					const message = value.includes("]")
						? "Text after an options list needs a marker."
						: "The options list needs a closing bracket.";

					fail(line, `[${value}`, message);
				}

				field.options = value
					.slice(0, -1)
					.split(",")
					.map((option) => option.trim());

				if (field.options.some((option) => !option)) {
					fail(line, `[${value}`, "Options cannot be empty.");
				}

				break;

			case "=":
				field.default = value;

				break;

			case "!": {
				field.rules ??= [];

				const rule = parseRule(value, line);

				field.rules.push(rule);

				if (fieldRules.has(rule.rule)) {
					references.push({ line, token: `!${value}`, name: rule.field });
				}

				break;
			}

			case "?":
				field.help = value;

				break;

			case "~":
				field.introduction = value;

				break;

			case "|":
				field.placeholder = value;

				break;

			case "<":
				field.prefix = value;

				break;

			case ">":
				field.suffix = value;

				break;

			case "#":
				field.id = value;

				break;
		}
	}

	for (const part of slotParts) {
		const slot = slotMarkers[part.marker];

		if (slot && !supportedSlots[field.type].includes(slot)) {
			fail(
				line,
				`${part.marker}${part.value}`,
				`${field.type} fields do not render the ${slot} slot.`,
			);
		}

		if (part.marker === "|" && !placeholderTypes.has(field.type)) {
			fail(line, `|${part.value}`, `${field.type} fields do not render a placeholder.`);
		}
	}

	const optionsPart = parts.find((part) => part.marker === "[");
	const defaultPart = parts.find((part) => part.marker === "=");

	if (optionsPart && !optionTypes.has(field.type)) {
		fail(line, `[${optionsPart.value}`, `${field.type} fields do not use options.`);
	}

	if (defaultPart) {
		convertDefault(field, defaultPart, line);
	}

	return { field, references };
}

/**
 * Converts a field's default, in place, to the value its form control expects,
 * and checks that a default for a field with options is one of those options.
 * File fields cannot have a default.
 *
 * @param  {object}  field
 *     The field record to update.
 * @param  {object}  defaultPart
 *     The marker and value of the default.
 * @param  {number}  line
 *     The source line number for errors.
 */
function convertDefault(field, defaultPart, line) {
	const token = `=${defaultPart.value}`;

	if (field.type === "file") {
		fail(line, token, "File fields do not accept a default.");
	} else if (field.type === "checkbox") {
		if (field.default !== "true" && field.default !== "false") {
			fail(line, token, "A checkbox default must be true or false.");
		}

		field.default = field.default === "true";
	} else if (field.type === "checkbox-group") {
		field.default = field.default.split(",").map((item) => item.trim());

		if (field.default.some((item) => !item)) {
			fail(line, token, "A checkbox-group default needs non-empty items.");
		}
	}

	if (field.options) {
		const defaults = Array.isArray(field.default) ? field.default : [field.default];

		if (defaults.some((item) => !field.options.includes(item))) {
			fail(line, token, "The default must match an option.");
		}
	}
}

/**
 * Splits one line into its label and marked parts. A backslash keeps the next
 * marker character or closing bracket as text, so a pattern such as
 * ^\[A-Z\]+$ keeps both brackets. Markers inside an options list or a quoted
 * rule message are not treated as markers.
 *
 * @param  {string}  input
 *     One form list line.
 * @param  {number}  line
 *     The source line number for errors.
 * @returns {object[]}
 *     The label first, then each marker with its value.
 */
function splitLine(input, line) {
	const parts = [{ marker: null, value: "" }];

	let start = 0;

	if (input.startsWith('"')) {
		const quotedLabel = readQuotedLabel(input, line);

		parts[0].value = quotedLabel.label;
		start = quotedLabel.end;
	}

	let insideMessage = false;
	let insideOptionsList = false;

	for (let index = start; index < input.length; index++) {
		const character = input[index];
		const current = parts.at(-1);

		if (character === "\\" && (markers.has(input[index + 1]) || input[index + 1] === "]")) {
			current.value += input[++index];
			continue;
		}

		if (character === '"' && current.marker === "!") {
			insideMessage = !insideMessage;
		}

		if (!insideMessage && character === "[" && !insideOptionsList) {
			parts.push({ marker: "[", value: "" });

			insideOptionsList = true;
			continue;
		}

		if (character === "]" && insideOptionsList) {
			insideOptionsList = false;
		}

		if (!insideMessage && !insideOptionsList && markers.has(character)) {
			parts.push({ marker: character, value: "" });
			continue;
		}

		current.value += character;
	}

	if (insideMessage) {
		fail(line, parts.at(-1).value, "The rule message needs a closing quote.");
	}

	return parts;
}

/**
 * Reads a label wrapped in double quotes, keeping any marker characters inside
 * it as text. Fails when the closing quote is missing or is followed by text
 * that is not a marker.
 *
 * @param  {string}  input
 *     One form list line beginning with a quote.
 * @param  {number}  line
 *     The source line number for errors.
 * @returns {object}
 *     The literal label and the first index after its closing quote.
 */
function readQuotedLabel(input, line) {
	let label = "";

	for (let index = 1; index < input.length; index++) {
		const character = input[index];

		if (character === "\\" && (input[index + 1] === '"' || input[index + 1] === "\\")) {
			label += input[++index];
			continue;
		}

		if (character === '"') {
			let end = index + 1;

			while (input[end] === " " || input[end] === "\t") {
				end++;
			}

			if (end === input.length || markers.has(input[end])) {
				return { label, end };
			}

			while (end < input.length && !markers.has(input[end])) {
				end++;
			}

			fail(line, input.slice(index + 1, end), "Text after a quoted label needs a marker.");
		}

		label += character;
	}

	fail(line, input, "The quoted label needs a closing quote.");
}

/**
 * Turns the text after a rule marker into a form-wrapper rule. For example,
 * min:8 with the message Too short becomes a min rule with min set to 8 and
 * that message.
 *
 * @param  {string}  token
 *     The text after a rule marker.
 * @param  {number}  line
 *     The source line number for errors.
 * @returns {object}
 *     A form-wrapper field rule.
 */
function parseRule(token, line) {
	const quote = token.indexOf('"');
	const shortcut = (quote < 0 ? token : token.slice(0, quote)).trim();
	const message = quote < 0 ? undefined : token.slice(quote + 1, -1);

	if (quote >= 0 && token.indexOf('"', quote + 1) !== token.length - 1) {
		fail(line, `!${token}`, "The rule message must end after its closing quote.");
	}

	if (quote >= 0 && !message) {
		fail(line, `!${token}`, "The rule message cannot be empty.");
	}

	const colon = shortcut.indexOf(":");
	const name = colon < 0 ? shortcut : shortcut.slice(0, colon);
	const value = colon < 0 ? undefined : shortcut.slice(colon + 1);

	if (!ruleNames.has(name)) {
		fail(line, `!${token}`, "Unknown validation rule.");
	}

	if (name === "custom") {
		fail(line, `!${token}`, "A custom rule cannot be written in a line.");
	}

	const rule = { rule: plainRules[name] ?? name };

	if (Object.hasOwn(plainRules, name)) {
		if (value !== undefined) {
			fail(line, `!${token}`, "This rule does not take a value.");
		}
	} else if (!value) {
		fail(line, `!${token}`, "This rule needs a value.");
	} else if (numberRules.has(name)) {
		const number = Number(value);

		if (!Number.isFinite(number)) {
			fail(line, `!${token}`, "This rule needs a number.");
		}

		rule[name] = number;
	} else if (name === "between") {
		const values = value.split(",");
		const numbers = values.map(Number);

		if (
			values.length !== 2 ||
			values.some((item) => !item.trim()) ||
			numbers.some((number) => !Number.isFinite(number))
		) {
			fail(line, `!${token}`, "This rule needs two numbers.");
		}

		[rule.min, rule.max] = numbers;
	} else if (name === "in" || name === "not_in") {
		rule.options = value.split(",").map((option) => option.trim());

		if (rule.options.some((option) => !option)) {
			fail(line, `!${token}`, "This rule needs non-empty options.");
		}
	} else if (fieldRules.has(name)) {
		rule.field = value.trim();
	} else {
		try {
			rule.regexp = new RegExp(value);
		} catch {
			fail(line, `!${token}`, "This rule needs a valid regular expression.");
		}
	}

	if (message) {
		rule.message = message;
	}

	return rule;
}

/**
 * Throws an error naming the line and token that could not be read.
 *
 * @param  {number}  line
 *     The source line number.
 * @param  {string}  token
 *     The token that could not be parsed.
 * @param  {string}  reason
 *     The reason the token is invalid.
 */
function fail(line, token, reason) {
	throw new Error(`Line ${line}, token ${JSON.stringify(token)}: ${reason}`);
}

export { parseForm, ruleNames, types };

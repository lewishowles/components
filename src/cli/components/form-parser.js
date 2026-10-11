import { isNonEmptyString } from "@lewishowles/helpers/string";

// The markers that separate parts of a field line.
const markers = new Set(["/", "@", "~", "?", "|", "<", ">", "#", "!", "[", "="]);

// Short type symbols, each mapped to the form-field type it stands for.
const types = {
	i: "text",
	e: "email",
	pw: "password",
	ta: "textarea",
	d: "date",
	t: "time",
	s: "select",
	cb: "checkbox",
	cbg: "checkbox-group",
	rbg: "radio-group",
	bg: "button-group",
	co: "combo-box",
	f: "file",
};

// Full form-field type names, which a line can use instead of a short symbol.
const typeNames = new Set(Object.values(types));

// Field types that take an options list.
const optionTypes = new Set([
	"select",
	"radio-group",
	"checkbox-group",
	"button-group",
	"combo-box",
]);

// Field types whose input shows a placeholder.
const placeholderTypes = new Set(["text", "email", "password", "textarea", "combo-box"]);

// The slots each field type's component renders. A marker for any other
// slot fails, so the generated form never contains a slot that shows
// nothing. Keep this in step with the field components when their slots
// change.
const supportedSlots = {
	text: ["introduction", "help", "prefix", "suffix"],
	email: ["introduction", "help", "prefix", "suffix"],
	password: ["introduction", "help", "prefix", "suffix"],
	textarea: ["introduction", "help"],
	date: ["introduction", "help"],
	time: ["introduction", "help", "prefix", "suffix"],
	select: ["introduction", "help"],
	checkbox: ["help"],
	"checkbox-group": ["introduction", "help"],
	"radio-group": ["introduction", "help"],
	"button-group": ["introduction", "help"],
	"combo-box": ["introduction", "help", "prefix", "suffix"],
	file: ["introduction", "help"],
};

// The slot that each slot marker fills.
const slotMarkers = { "~": "introduction", "?": "help", "<": "prefix", ">": "suffix" };

// Rules that take no value, keyed by every name a line can use, including
// the r shorthand.
const plainRules = {
	r: "required",
	required: "required",
	email: "email",
};

// Rules that take one number, stored under an option with the same name as
// the rule.
const numberRules = new Set(["min", "max", "size"]);
// Rules whose value is the name of another field.
const fieldRules = new Set(["same", "different"]);

// Every rule name a line can use. custom is listed so that it gets its own
// error message, since its validator function cannot be written in a line.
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

// Field names that work as form data keys and as name attributes.
const namePattern = /^[a-zA-Z_][a-zA-Z0-9_-]*$/;

/**
 * Turns a form list, with one field or section heading per line, into field and
 * section records in their original order.
 *
 * Throws an error naming the line and token for anything it cannot read, and
 * when the list contains no fields.
 *
 * @param  {string}  input
 *     The form list to parse.
 *
 * @throws  {Error}
 *     When input is empty or a line contains an invalid token.
 *
 * @returns  {object[]}
 *     Ordered section records with kind, title and description, and field
 *     records with kind, label, name and type. Fields can also have options,
 *     default, rules, introduction, help, prefix, suffix, placeholder and id.
 */
function parseForm(input) {
	if (!isNonEmptyString(input)) {
		throw new Error("No fields provided.");
	}

	// Field and section records in the order their lines appear.
	const records = [];
	// Field names seen so far, so a repeated name can be rejected.
	const names = new Set();
	// Fields named by same and different rules. These are checked once every
	// line is read, so a rule can name a field that comes later.
	const fieldReferences = [];

	for (const [index, rawLine] of input.split(/\r?\n/).entries()) {
		if (!rawLine.trim()) {
			continue;
		}

		// The line number shown in errors, counting from 1.
		const line = index + 1;
		// The line without its leading indentation.
		const inputLine = rawLine.trimStart();
		// The label followed by each marker and its value.
		const parts = splitLine(inputLine, line);
		// A quoted label is kept exactly as written, including its spaces.
		const label = inputLine.startsWith('"') ? parts[0].value : parts[0].value.trim();
		// Lines with an @ name are fields; others are section headings.
		const namePart = parts.find((part) => part.marker === "@");
		// Markers already used on this line, since each can appear only once.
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
			// The section's optional ? description.
			const description = parts.find((part) => part.marker === "?");
			// Any other marker fails: a section only takes a description.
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

		// The field name from the @ marker.
		const name = namePart.value.trim();

		// __proto__ would set the generated fields object's prototype instead
		// of adding a field.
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

		// The field record, and the fields its rules refer to.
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
 * type. Also returns the other fields it refers to, which are checked once
 * every line is read.
 *
 * @param  {object[]}  parts
 *     The label and marked parts from one field line.
 * @param  {string}  label
 *     The field label.
 * @param  {string}  name
 *     The field name, already trimmed and checked by the caller.
 * @param  {number}  line
 *     The source line number for errors.
 *
 * @returns  {object}
 *     The field record and its references to other fields.
 */
function parseField(parts, label, name, line) {
	// A field is a text input unless a type marker says otherwise.
	const field = { kind: "field", label, name, type: "text" };
	// Fields named by same and different rules, returned for checking later.
	const references = [];
	// Slot markers, checked after the loop because the type marker can come
	// later in the line.
	const slotParts = [];

	for (const part of parts.slice(1)) {
		// The marker's value without surrounding spaces.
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
					// Either text follows the ], or the ] is missing.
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

				// The form-wrapper rule for this ! marker.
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
		// The slot this marker fills.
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

	// The [ options list, if the line has one.
	const optionsPart = parts.find((part) => part.marker === "[");
	// The = default value, if the line has one.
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
	// The default as written, including its = marker, for error messages.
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
		// A single default and a list of defaults are checked the same way.
		const defaults = Array.isArray(field.default) ? field.default : [field.default];

		if (defaults.some((item) => !field.options.includes(item))) {
			fail(line, token, "The default must match an option.");
		}
	}
}

/**
 * Splits one line into its label and marked parts. A backslash keeps the next
 * marker character or closing bracket as text, so a pattern such as ^\[A-Z\]+$
 * keeps both brackets. Markers inside an options list or a quoted rule message
 * are not treated as markers.
 *
 * @param  {string}  input
 *     One form list line.
 * @param  {number}  line
 *     The source line number for errors.
 *
 * @returns  {object[]}
 *     The label first, then each marker with its value.
 */
function splitLine(input, line) {
	// The label comes first and has no marker.
	const parts = [{ marker: null, value: "" }];

	// The index to start reading from, after any quoted label.
	let start = 0;

	if (input.startsWith('"')) {
		// A quoted label can contain markers, so it's read separately.
		const quotedLabel = readQuotedLabel(input, line);

		parts[0].value = quotedLabel.label;
		start = quotedLabel.end;
	}

	// True inside a quoted rule message, where markers are plain text.
	let insideMessage = false;
	// True inside an options list, where markers are plain text.
	let insideOptionsList = false;

	for (let index = start; index < input.length; index++) {
		// The character being read.
		const character = input[index];
		// The part that ordinary characters are added to.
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
 *
 * @returns  {object}
 *     The literal label and the first index after its closing quote.
 */
function readQuotedLabel(input, line) {
	// The label text without its surrounding quotes.
	let label = "";

	for (let index = 1; index < input.length; index++) {
		// The character being read.
		const character = input[index];

		if (character === "\\" && (input[index + 1] === '"' || input[index + 1] === "\\")) {
			label += input[++index];
			continue;
		}

		if (character === '"') {
			// Markers start after the closing quote and any spaces.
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
 *
 * @returns  {object}
 *     A form-wrapper field rule.
 */
function parseRule(token, line) {
	// Where an optional quoted error message starts.
	const quote = token.indexOf('"');
	// The rule and its value, without the message.
	const shortcut = (quote < 0 ? token : token.slice(0, quote)).trim();
	// The custom error message without its quotes.
	const message = quote < 0 ? undefined : token.slice(quote + 1, -1);

	if (quote >= 0 && token.indexOf('"', quote + 1) !== token.length - 1) {
		fail(line, `!${token}`, "The rule message must end after its closing quote.");
	}

	if (quote >= 0 && !message) {
		fail(line, `!${token}`, "The rule message cannot be empty.");
	}

	// Where the rule name ends and its value begins.
	const colon = shortcut.indexOf(":");
	// The rule name before any : value.
	const name = colon < 0 ? shortcut : shortcut.slice(0, colon);
	// The rule value after the colon, if there is one.
	const value = colon < 0 ? undefined : shortcut.slice(colon + 1);

	if (!ruleNames.has(name)) {
		fail(line, `!${token}`, "Unknown validation rule.");
	}

	if (name === "custom") {
		fail(line, `!${token}`, "A custom rule cannot be written in a line.");
	}

	// Shorthand names such as r become their full rule name.
	const rule = { rule: plainRules[name] ?? name };

	if (Object.hasOwn(plainRules, name)) {
		if (value !== undefined) {
			fail(line, `!${token}`, "This rule does not take a value.");
		}
	} else if (!value) {
		fail(line, `!${token}`, "This rule needs a value.");
	} else if (numberRules.has(name)) {
		// The value as a number, so it can be checked and stored as one.
		const number = Number(value);

		if (!Number.isFinite(number)) {
			fail(line, `!${token}`, "This rule needs a number.");
		}

		rule[name] = number;
	} else if (name === "between") {
		// The two ends of the range, written as min,max.
		const values = value.split(",");
		// Both ends of the range as numbers.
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
 *
 * @throws  {Error}
 *     With the line, token and reason for the invalid input.
 */
function fail(line, token, reason) {
	throw new Error(`Line ${line}, token ${JSON.stringify(token)}: ${reason}`);
}

export { parseForm, ruleNames, types };

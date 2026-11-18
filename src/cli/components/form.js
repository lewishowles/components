import { errorBlock } from "@lewishowles/cli-style";
import { readFileSync } from "node:fs";
import { PACKAGE_NAME } from "../utils/constants.js";
import { generateForm } from "./form-generator.js";
import { parseForm, ruleNames, types } from "./form-parser.js";

/**
 * Describes the form command for the root help list.
 *
 * @returns  {object}
 *     The command name and one-line description, in the Components group.
 */
export function getHelpSection() {
	return {
		commands: [{ description: "Generate a Vue form from a field list", name: "form" }],
		group: "Components",
	};
}

/**
 * Picks out the --fields and --help flags and the input file. Only the first
 * file is used, and unknown flags are ignored, as in the pattern command.
 *
 * @param  {string[]}  argv
 *     Arguments following the form command.
 *
 * @returns  {{ fields: boolean, help: boolean, file: string | null }}
 */
export function parseFormArguments(argv) {
	// Set by --fields, for the fields object without a form-wrapper.
	let fields = false;
	// Set by --help.
	let help = false;
	// The form list file, or null to read piped input.
	let file = null;

	for (const argument of argv) {
		if (argument === "--fields") {
			fields = true;
			continue;
		}

		if (argument === "--help" || argument === "-h") {
			help = true;
			continue;
		}

		if (argument.startsWith("-")) {
			continue;
		}

		if (file === null) {
			file = argument;
		}
	}

	return { fields, file, help };
}

/**
 * Prints help for the form command: its usage and options, the field-list
 * grammar, and the values the parser accepts.
 *
 * @param  {object}  ui
 *     A cli-style instance from createCliStyle().
 */
export function printFormHelp(ui) {
	// Each type symbol shown beside the form-field type it produces.
	const typeSymbols = Object.entries(types).map(([symbol, name]) => `/${symbol} ${name}`);
	// The parser knows custom only to reject it, so the help leaves it out.
	const ruleMarkers = [...ruleNames].filter((name) => name !== "custom").map((name) => `!${name}`);

	ui.print(
		ui.help({
			examples: [`npx ${PACKAGE_NAME} form fields.txt`],
			sections: [
				{
					heading: "Syntax",
					rows: [
						{
							term: "",
							description: "Label@name/type!rule?help|placeholder~introduction<prefix>suffix#id",
						},
					],
				},
				{
					heading: "Field list",
					rows: [
						{
							term: "@name",
							description: "Field name; omit it for a section heading (? adds its description)",
						},
						{
							term: "/type",
							description: "Field type; use a symbol or full type name; omitted means text",
						},
						{
							term: "!rule",
							description: "Validation rule; repeat for more rules; :value adds a rule value",
						},
						{ term: '!rule:value "message"', description: "Adds a custom validation message" },
						{
							term: "? | ~ < > #",
							description: "Help text, placeholder, introduction, prefix, suffix, and id",
						},
						{ term: "[A, B]", description: "Options list" },
						{ term: "=value", description: "Default value" },
						{ term: "\\", description: "Escapes a marker" },
					],
				},
				{
					heading: "Options",
					rows: [
						{
							term: "--fields",
							description:
								"Print the card layout and fields without the form-wrapper or submit handling",
						},
					],
				},
				{
					heading: "Types and rules",
					rows: [
						{ term: "Types", description: typeSymbols.join(", ") },
						{ term: "Rules", description: ruleMarkers.join(", ") },
						{
							term: "Values",
							description: "!min:8, !between:1,10, !in:a,b, !same:password, !different:email",
						},
						{
							term: "Pattern",
							description: "!regexp:^\\d{4}$ matches a pattern. Custom rules need code.",
						},
					],
				},
				{
					heading: "Example fields.txt",
					rows: [
						{ term: "", description: "Account?Who will use this form" },
						{ term: "", description: "Role@role/s[Admin, Editor]=Editor!r" },
						{ term: "", description: "Email@email/e!r!email?We will send updates here" },
					],
				},
			],
			tagline: "Read one field per line from a file or piped input. Full Vue form by default.",
			title: `${PACKAGE_NAME} form`,
			usage: `npx ${PACKAGE_NAME} form [file] [--fields]`,
		}),
	);
}

/**
 * Prints Vue source generated from a field list in a file or piped input, or
 * the cheat sheet when --help is given. Errors print as a styled block to
 * stderr.
 *
 * @param  {string[]}  rawArguments
 *     Arguments following the form command.
 * @param  {object}  ui
 *     A cli-style instance from createCliStyle().
 * @param  {object}  input
 *     The file reader, input stream, and stderr writer, replaceable in tests.
 *
 * @returns  {number}
 *     The exit code: 0 on success, or 1 when there is no input, the input
 *     cannot be read, or a line is invalid.
 */
export function runForm(rawArguments, ui, input = {}) {
	// Tests can replace the file reader, input stream and error output.
	const { readFile = readFileSync, stdin = process.stdin, writeError = console.error } = input;
	// The output mode, help flag and input file from the arguments.
	const { fields, file, help } = parseFormArguments(rawArguments);

	if (help) {
		printFormHelp(ui);

		return 0;
	}

	if (file === null && stdin.isTTY) {
		printFormError("Provide a file or pipe a field list.", ui, writeError, [
			`Usage: npx ${PACKAGE_NAME} form [file]`,
		]);

		return 1;
	}

	// The form list text, from the file or piped input.
	let source;

	try {
		source = readFile(file ?? 0, "utf8");
	} catch (error) {
		// The input that could not be read, for the error message.
		const label = file === null ? "piped input" : `file ${JSON.stringify(file)}`;

		printFormError(`Could not read ${label}: ${error.message}`, ui, writeError);

		return 1;
	}

	try {
		// Fields only with --fields, otherwise a full form.
		const outputMode = fields ? "fields" : "full";
		// The generated Vue source.
		const output = generateForm(parseForm(source), { outputMode });

		ui.print(output);

		return 0;
	} catch (error) {
		printFormError(error.message, ui, writeError);

		return 1;
	}
}

/**
 * Prints a form command error to stderr without changing the parser's message.
 *
 * @param  {string}  message
 *     The error to show.
 * @param  {object}  ui
 *     A cli-style instance from createCliStyle().
 * @param  {Function}  writeError
 *     Writes the error to stderr; console.error unless a test replaces it.
 * @param  {string[]}  details
 *     Optional lines with a way to correct the error.
 */
function printFormError(message, ui, writeError, details = []) {
	writeError(`\n${errorBlock(message, details, ui.options)}`);
}

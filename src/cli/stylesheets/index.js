import { errorBlock, hint } from "@lewishowles/cli-style";
import { CSS_DIR, DEFAULT_DEST, PACKAGE_NAME, VERSION } from "../utils/constants.js";
import { existsSync, readdirSync } from "node:fs";
import { printHelp } from "../help.js";
import { printUnknownItemError } from "../utils/unknown-item-error.js";

/**
 * Returns the list of available stylesheet names (without extension), sorted
 * alphabetically. Exits early if the CSS directory doesn't exist.
 *
 * @param  {object}  ui
 *     The cli-style instance used to print an error if the CSS directory is
 *     missing.
 *
 * @returns  {string[]}
 */
export function getSheets(ui) {
	if (!existsSync(CSS_DIR)) {
		// The error saying the CSS directory is missing.
		const missingDirectory = errorBlock("CSS directory not found.", [], ui.options);
		// The advice to build the package, which creates the directory.
		const buildAdvice = hint("Run `bun run build` first.", ui.options);

		// The path goes below the panel so it copies whole.
		console.error(`\n${missingDirectory}\n${CSS_DIR}\n${buildAdvice}`);

		process.exit(1);
	}

	return readdirSync(CSS_DIR)
		.filter((file) => file.endsWith(".css"))
		.map((file) => file.replace(".css", ""))
		.sort();
}

/**
 * Builds the note added to the top of every copied file.
 *
 * @param  {string}  filename
 *     The stylesheet filename, e.g. `buttons.css`.
 *
 * @returns  {string}
 */
export function buildCopiedFileHeader(filename) {
	// The sheet name without its .css extension.
	const name = filename.replace(".css", "");

	return `/* Copied from ${PACKAGE_NAME}@${VERSION}: ${filename}. Compare: npx ${PACKAGE_NAME} stylesheet diff ${name} */\n`;
}

/**
 * Strips the copied-file note from the top of a CSS string so the remaining
 * content can be compared against the installed version.
 *
 * @param  {string}  content
 *     Raw CSS content, with or without a copied-file note.
 *
 * @returns  {string}
 */
export function stripCopiedFileHeader(content) {
	return content.replace(/^\/\* Copied from [^\n]+\*\/\n/, "");
}

/**
 * Parses CLI arguments into named flags and sheet names.
 *
 * @param  {string[]}  argv
 *     Arguments following the subcommand name.
 *
 * @returns  {{ names: string[], flags: object }}
 *     The sheet names and flags: boolean all, force and help, and string dest.
 */
export function parseSheetArguments(argv) {
	// Flags for copy and diff, with their defaults.
	const flags = { all: false, dest: DEFAULT_DEST, force: false, help: false };
	// The stylesheet names given as arguments.
	const names = [];

	for (let i = 0; i < argv.length; i++) {
		// The argument being read.
		const arg = argv[i];

		if (arg === "--all") {
			flags.all = true;
		} else if (arg === "--force" || arg === "-f") {
			flags.force = true;
		} else if (arg === "--help" || arg === "-h") {
			flags.help = true;
		} else if ((arg === "--dest" || arg === "-d") && argv[i + 1]) {
			flags.dest = argv[++i];
		} else if (!arg.startsWith("-")) {
			names.push(arg.replace(/\.css$/, ""));
		}
	}

	return { flags, names };
}

/**
 * Validates that all names are known sheets. Exits with an error if any are
 * not, printing the same listing `stylesheet --help` shows.
 *
 * @param  {string[]}  names
 *     Names to validate.
 * @param  {string[]}  sheets
 *     All available sheet names.
 * @param  {object}  ui
 *     A cli-style instance from createCliStyle().
 */
export function validateSheetNames(names, sheets, ui) {
	// Names that don't match a published stylesheet.
	const invalid = names.filter((name) => !sheets.includes(name));

	if (!invalid.length) {
		return;
	}

	printUnknownItemError("sheet(s)", invalid.join(", "), ui);
	printHelp([getHelpSection(ui)], ui);
	process.exit(1);
}

/**
 * Returns the help section for the stylesheet commands.
 *
 * @param  {object}  ui
 *     The cli-style instance used to print an error if the CSS directory is
 *     missing.
 *
 * @returns  {{ commands: { annotation?: string, description: string, name: string }[], group: string }}
 *     The stylesheet commands, with the names of the available stylesheets
 *     noted beside the copy command.
 */
export function getHelpSection(ui) {
	// The stylesheets to list in the help text.
	const sheets = getSheets(ui);

	return {
		commands: [
			{
				annotation: `Available: ${sheets.join(", ")}`,
				description: "Copy stylesheets into your project",
				name: "stylesheet copy",
			},
			{
				description: "Compare local copies against the installed version",
				name: "stylesheet diff",
			},
		],
		group: "Stylesheets",
	};
}

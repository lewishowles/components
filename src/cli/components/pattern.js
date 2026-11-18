import { divider, errorBlock, table } from "@lewishowles/cli-style";
import { PACKAGE_NAME } from "../utils/constants.js";
import { cancel, intro, isCancel, select } from "@clack/prompts";
import { groupBy } from "@lewishowles/helpers/array";
import { capitalise } from "@lewishowles/helpers/string";
import { highlight } from "cli-highlight";
import { patterns, patternsByName } from "./patterns.js";
import { printUnknownItemError } from "../utils/unknown-item-error.js";

/**
 * Describes the pattern command for the root help list.
 *
 * @returns  {object}
 *     The command name and one-line description, in the Components group.
 */
export function getHelpSection() {
	return {
		commands: [{ description: "Generate multi-component UI patterns", name: "pattern" }],
		group: "Components",
	};
}

/**
 * Parses pattern command arguments into flags and an optional pattern name.
 *
 * @param  {string[]}  argv
 *     Arguments following the `pattern` subcommand.
 *
 * @returns  {{ flags: { help: boolean, list: boolean }, name: string | null }}
 */
export function parsePatternArguments(argv) {
	// Set by --help and --list.
	const flags = { help: false, list: false };

	// The pattern to print, or null to choose one interactively.
	let name = null;

	for (const argument of argv) {
		if (argument === "--list" || argument === "-l") {
			flags.list = true;
			continue;
		}

		if (argument === "--help" || argument === "-h") {
			flags.help = true;
			continue;
		}

		if (argument.startsWith("-")) {
			continue;
		}

		if (name === null) {
			name = argument;
		}
	}

	return { flags, name };
}

/**
 * Looks up a pattern by name. Exits with an error if the name is not found.
 *
 * @param  {string}  name
 *     The pattern name to look up.
 * @param  {object}  ui
 *     A cli-style instance from createCliStyle().
 *
 * @returns  {object}
 */
export function lookupPattern(name, ui) {
	// The pattern record, or undefined for an unknown name.
	const pattern = patternsByName[name];

	if (!pattern) {
		printUnknownItemError("pattern", name, ui);
		printPatterns(ui);
		process.exit(1);
	}

	return pattern;
}

/**
 * Returns the template string for a named pattern, prefixed with a stability
 * comment and a leading blank line so the output is visually separate from the
 * terminal prompt.
 *
 * @param  {object}  pattern
 *     A pattern record.
 *
 * @returns  {string}
 */
export function generatePattern(pattern) {
	// A note at the top of the output that shows the pattern's stability and
	// asks the user to adapt it.
	const stabilityNote = `<!-- [${pattern.stability}] Adapt field names, labels, and validation to your requirements. -->`;
	// The pattern markup with terminal syntax colours.
	const template = highlight(pattern.template, { language: "html", ignoreIllegals: true });

	return `\n${stabilityNote}\n${template}`;
}

/**
 * Prints all available patterns grouped by category, with a single illustrative
 * note as a footer.
 *
 * @param  {object}  ui
 *     A cli-style instance from createCliStyle().
 */
export function printPatterns(ui) {
	// Pattern names, summaries and categories for the listing.
	const items = getPatternItems();

	if (!items.length) {
		ui.print(`\n${ui.text("secondary", "No patterns available.")}\n`);

		return;
	}

	// Patterns keyed by category.
	const grouped = groupBy(items, "category");
	// The printed listing, starting with its heading.
	const lines = ["", ui.text("title", "Available patterns")];

	for (const [category, categoryItems] of Object.entries(grouped)) {
		lines.push(
			"",
			divider({ label: capitalise(category), ...ui.options }),
			table({
				columns: [
					{ key: "name", label: "Name" },
					{ key: "summary", label: "Summary" },
				],
				rows: categoryItems,
				...ui.options,
			}),
		);
	}

	lines.push(
		"",
		ui.text("secondary", "All patterns are illustrative, adapt to your requirements."),
		"",
		divider({ label: "Usage", ...ui.options }),
		"",
		`  ${ui.text("command", `npx ${PACKAGE_NAME} pattern`)} ${ui.text("placeholder", "<name>")}`,
		"",
	);

	ui.print(lines.join("\n"));
}

/**
 * Discovers or generates a pattern. With --list or --help, prints available
 * patterns. With a pattern name, prints the template. With no arguments and an
 * interactive terminal, prompts the user to pick from a numbered list.
 *
 * @param  {string[]}  rawArguments
 *     Arguments following the `pattern` subcommand.
 * @param  {object}  ui
 *     A cli-style instance from createCliStyle().
 */
export async function runPattern(rawArguments, ui) {
	// The pattern name and --help and --list flags from the arguments.
	const { flags, name } = parsePatternArguments(rawArguments);

	if (flags.help || (flags.list && name === null)) {
		printPatterns(ui);

		return;
	}

	if (name !== null) {
		console.log(generatePattern(lookupPattern(name, ui)));

		return;
	}

	if (!process.stdin.isTTY) {
		console.error(
			`\n${errorBlock("Name a pattern to print.", [`Usage: npx ${PACKAGE_NAME} pattern <name>`], ui.options)}`,
		);

		process.exit(1);
	}

	// The pattern the user picked.
	const selected = await promptPattern();

	console.log(generatePattern(lookupPattern(selected, ui)));
}

/**
 * Shows an interactive prompt to pick a pattern. When there are multiple
 * categories, the user picks a category first, then a pattern within it. With a
 * single category the category step is skipped.
 *
 * @returns  {Promise<string>}
 *     The selected pattern name.
 */
async function promptPattern() {
	// Every pattern, as prompt choices.
	const items = getPatternItems();
	// Patterns keyed by category.
	const grouped = groupBy(items, "category");
	// The categories, which decide whether a category prompt is needed.
	const categories = Object.keys(grouped);

	intro(PACKAGE_NAME);

	// The category to list patterns from: the user's pick, or the only one.
	let selectedCategory;

	if (categories.length > 1) {
		// The category the user picked.
		const categoryChoice = await select({
			message: "What kind of pattern?",
			options: categories.map((category) => ({
				label: capitalise(category),
				value: category,
			})),
		});

		if (isCancel(categoryChoice)) {
			cancel("Cancelled.");
			process.exit(0);
		}

		selectedCategory = categoryChoice;
	} else {
		selectedCategory = categories[0];
	}

	if (grouped[selectedCategory].length === 1) {
		return grouped[selectedCategory][0].name;
	}

	// The pattern the user picked from that category.
	const patternChoice = await select({
		message: `Choose a ${selectedCategory} pattern`,
		options: grouped[selectedCategory].map((item) => ({
			hint: item.summary,
			label: item.name,
			value: item.name,
		})),
	});

	if (isCancel(patternChoice)) {
		cancel("Cancelled.");
		process.exit(0);
	}

	return patternChoice;
}

/**
 * Gets display-ready items from pattern data, sorted alphabetically by name
 * within each category.
 *
 * @returns  {{ category: string, name: string, summary: string }[]}
 */
function getPatternItems() {
	return patterns
		.map((pattern) => ({
			category: pattern.category,
			name: pattern.name,
			summary: pattern.summary,
		}))
		.sort((a, b) => a.name.localeCompare(b.name));
}

// Private helpers, exported only for unit tests.
export const _test = { getPatternItems };

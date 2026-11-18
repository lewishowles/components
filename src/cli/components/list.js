import { divider, table } from "@lewishowles/cli-style";
import { PACKAGE_NAME } from "../utils/constants.js";
import { groupBy } from "@lewishowles/helpers/array";
import { componentMetadata } from "../../components/component-metadata.js";

/**
 * Describes the list command for the root help list.
 *
 * @returns  {object}
 *     The command name and one-line description, in the Components group.
 */
export function getHelpSection() {
	return {
		commands: [{ description: "Browse all available components", name: "list" }],
		group: "Components",
	};
}

/**
 * Prints all components grouped by category, each with a one-line summary.
 *
 * @param  {string[]}  _argv
 *     Arguments following the `list` subcommand (reserved for future flags).
 * @param  {object}  ui
 *     A cli-style instance from createCliStyle().
 */
export function runList(_argv, ui) {
	printAllComponents(componentMetadata, ui);
}

/**
 * Prints all components grouped by category. Within each category, components
 * are sorted alphabetically by name.
 *
 * @param  {object[]}  components
 *     Component metadata records.
 * @param  {object}  ui
 *     A cli-style instance from createCliStyle().
 */
export function printAllComponents(components, ui) {
	// Components grouped by category, in print order.
	const groups = groupByCategory(components);
	// The printed listing, starting with its heading.
	const lines = ["", ui.text("title", "Available components")];

	for (const [category, items] of groups) {
		lines.push(
			"",
			divider({ label: category, ...ui.options }),
			table({
				columns: [
					{ key: "name", label: "Name" },
					{ key: "summary", label: "Summary" },
				],
				rows: items,
				...ui.options,
			}),
		);
	}

	lines.push(
		"",
		divider({ label: "Usage", ...ui.options }),
		"",
		`  ${ui.text("command", `npx ${PACKAGE_NAME} info`)} ${ui.text("placeholder", "<component>")}`,
		`  ${ui.text("command", `npx ${PACKAGE_NAME} snippet`)} ${ui.text("placeholder", "<component>")}`,
		"",
	);

	ui.print(lines.join("\n"));
}

/**
 * Groups component metadata records by category, sorted alphabetically within
 * each group. Returns an ordered Map so insertion order determines print order.
 *
 * @param  {object[]}  components
 *     Component metadata records.
 *
 * @returns  {Map<string, { name: string, summary: string }[]>}
 */
function groupByCategory(components) {
	// Components ordered by category, then by name within each category.
	const sorted = [...components].sort((a, b) => {
		// The category order; names break ties when this is 0.
		const categoryOrder = a.category.localeCompare(b.category);

		if (categoryOrder !== 0) {
			return categoryOrder;
		}

		return a.name.localeCompare(b.name);
	});

	// Components keyed by category, keeping the sorted order.
	const grouped = groupBy(sorted, "category");

	return new Map(
		Object.entries(grouped).map(([category, items]) => [
			category,
			items.map(({ name, summary }) => ({ name, summary })),
		]),
	);
}

// Private helpers, exported only for unit tests.
export const _test = { groupByCategory };

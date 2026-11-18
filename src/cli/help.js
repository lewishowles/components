import { PACKAGE_NAME } from "./utils/constants.js";

/**
 * Prints command help, listing each command under its group heading.
 *
 * @param  {object[]}  sections
 *     The command groups to list. Each group has a `group` heading and a list
 *     of `commands`, each with a `name`, a `description` and an optional
 *     `annotation`, which appears dimmed after the description.
 * @param  {object}  ui
 *     The cli-style instance used to render and print help.
 */
export function printHelp(sections, ui) {
	ui.print(
		ui.help({
			hint: "Run a command with --help for details.",
			sections: sections.map((section) => ({
				heading: section.group,
				rows: section.commands.map((command) => ({
					annotation: command.annotation,
					description: command.description,
					term: command.name,
				})),
			})),
			title: PACKAGE_NAME,
			usage: `${PACKAGE_NAME} <command>`,
		}),
	);
}

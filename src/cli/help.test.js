import { describe, expect, test, vi } from "vite-plus/test";
import { printHelp } from "./help.js";

/**
 * Builds a fake cli-style instance that captures printed output.
 *
 * @param  {object}  options
 *     Overrides for the fake terminal options.
 *
 * @returns  {object}
 *     The fake UI with a print spy.
 */
function createUi(options = {}) {
	return {
		help: vi.fn((data) => data),
		options: { colour: false, unicode: true, width: 80, ...options },
		print: vi.fn(),
	};
}

describe("printHelp", () => {
	test("passes the package title, usage, and command sections to cli-style", () => {
		const ui = createUi();

		const sections = [
			{
				commands: [
					{ description: "Show component info", name: "info" },
					{ description: "List components", name: "list" },
				],
				group: "Components",
			},
		];

		printHelp(sections, ui);

		expect(ui.help).toHaveBeenCalledWith({
			hint: "Run a command with --help for details.",
			sections: [
				{
					heading: "Components",
					rows: [
						{ annotation: undefined, description: "Show component info", term: "info" },
						{ annotation: undefined, description: "List components", term: "list" },
					],
				},
			],
			title: "@lewishowles/components",
			usage: "@lewishowles/components <command>",
		});
		expect(ui.print).toHaveBeenCalledWith(ui.help.mock.results[0].value);
	});

	test("passes a command's annotation through to its row", () => {
		const ui = createUi();

		const sections = [
			{
				commands: [{ annotation: "Available: theme", description: "Copy files", name: "copy" }],
				group: "Stylesheets",
			},
		];

		printHelp(sections, ui);

		expect(ui.help.mock.calls[0][0].sections[0].rows).toEqual([
			{ annotation: "Available: theme", description: "Copy files", term: "copy" },
		]);
	});
});

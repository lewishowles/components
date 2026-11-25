import { describe, expect, test, vi } from "vite-plus/test";
import { CSS_DIR } from "../utils/constants.js";
import { runCopy } from "./copy.js";

// Reports two stylesheets in the published stylesheet folder, so the help tests
// pass without building the library first.
vi.mock("node:fs", async (importOriginal) => {
	// The real fs module, used for every path except the published stylesheet
	// folder.
	const actual = await importOriginal();

	return {
		...actual,
		existsSync: vi.fn((path) => (path === CSS_DIR ? true : actual.existsSync(path))),
		readdirSync: vi.fn((directory) => {
			if (directory === CSS_DIR) {
				return ["buttons.css", "theme.css"];
			}

			return actual.readdirSync(directory);
		}),
	};
});

/**
 * Builds a fake cli-style instance that captures printed output.
 *
 * @returns  {object}
 *     The fake UI with a print spy.
 */
function createUi() {
	return {
		help: vi.fn((data) => data),
		options: { colour: false, unicode: true, width: 80 },
		print: vi.fn(),
	};
}

describe("runCopy", () => {
	test("prints help through the provided ui instance instead of crashing", async () => {
		const ui = createUi();

		await runCopy(["--help"], ui);

		expect(ui.help).toHaveBeenCalledOnce();
		expect(ui.print).toHaveBeenCalledWith(ui.help.mock.results[0].value);
	});

	test("prints help when no sheet names are given", async () => {
		const ui = createUi();

		await runCopy([], ui);

		expect(ui.help).toHaveBeenCalledOnce();
		expect(ui.print).toHaveBeenCalledWith(ui.help.mock.results[0].value);
	});
});

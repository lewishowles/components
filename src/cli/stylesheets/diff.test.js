import { describe, expect, test, vi } from "vite-plus/test";
import { runDiff } from "./diff.js";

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

describe("runDiff", () => {
	test("prints help through the provided ui instance instead of crashing", () => {
		const ui = createUi();

		runDiff(["--help"], ui);

		expect(ui.help).toHaveBeenCalledOnce();
		expect(ui.print).toHaveBeenCalledWith(ui.help.mock.results[0].value);
	});
});

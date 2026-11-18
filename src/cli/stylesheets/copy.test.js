import { describe, expect, test, vi } from "vite-plus/test";
import { runCopy } from "./copy.js";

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

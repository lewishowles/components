import { describe, expect, test, vi } from "vite-plus/test";
import { getHelpSection, parseFormArguments, printFormHelp, runForm } from "./form.js";
import { ruleNames, types } from "./form-parser.js";

/**
 * Creates a stand-in for the cli-style instance that records everything
 * printed, with colour off so output can be matched as plain text.
 *
 * @returns  {object}
 */
function createUi() {
	return {
		options: { colour: false, unicode: true, width: 80 },
		print: vi.fn(),
	};
}

describe("Form command arguments", () => {
	test("Reads the first file and known flags in any order", () => {
		const parsedArguments = parseFormArguments([
			"--unknown",
			"--fields",
			"fields.txt",
			"other.txt",
			"-h",
		]);

		expect(parsedArguments).toEqual({ fields: true, file: "fields.txt", help: true });
	});

	test("Defaults to no file and no flags", () => {
		expect(parseFormArguments([])).toEqual({ fields: false, file: null, help: false });
	});
});

describe("Form command help", () => {
	test("Registers the command in the component help section", () => {
		expect(getHelpSection().commands).toEqual([
			{ description: "Generate a Vue form from a field list", name: "form" },
		]);
	});

	test("Shows every usable type and rule from the parser with all markers", () => {
		const ui = createUi();

		printFormHelp(ui);

		const output = ui.print.mock.calls[0][0];

		for (const [symbol, name] of Object.entries(types)) {
			expect(output).toContain(`/${symbol} ${name}`);
		}

		for (const name of ruleNames) {
			if (name !== "custom") {
				expect(output).toContain(`!${name}`);
			}
		}

		expect(output).toContain("Label@name/type!rule?help|placeholder~introduction<prefix>suffix#id");
		expect(output).toContain("[A, B] options list; =value default; \\ escapes a marker");
		expect(output).toContain("Role@role/s[Admin, Editor]=Editor!r");
		expect(output).toContain("Usage: npx @lewishowles/components form [file] [--fields]");
		expect(output).toContain("use a symbol or full type name");
		expect(output).toContain("!same:password");
		expect(output).toContain("!different:email");
		expect(output).toContain("!regexp:^\\d{4}$");
	});
});

describe("Form command output", () => {
	test("Reads a file and prints the full form", () => {
		const ui = createUi();
		const readFile = vi.fn(() => "Email@email/e!r");

		const code = runForm(["fields.txt"], ui, { readFile, stdin: { isTTY: true } });

		expect(code).toBe(0);
		expect(readFile).toHaveBeenCalledWith("fields.txt", "utf8");
		expect(ui.print.mock.calls[0][0]).toContain("<form-wrapper");
		expect(ui.print.mock.calls[0][0]).toContain('name="email"');
	});

	test("Reads piped input and prints fields without a wrapper", () => {
		const ui = createUi();
		const readFile = vi.fn(() => "Role@role/s[Admin, Editor]=Editor!r");

		const code = runForm(["--fields"], ui, { readFile, stdin: { isTTY: false } });

		expect(code).toBe(0);
		expect(readFile).toHaveBeenCalledWith(0, "utf8");
		expect(ui.print.mock.calls[0][0]).toContain("<script setup>");
		expect(ui.print.mock.calls[0][0]).toContain('name="role"');
		expect(ui.print.mock.calls[0][0]).not.toContain("<form-wrapper");
	});

	test("Prints help without reading input", () => {
		const ui = createUi();
		const readFile = vi.fn();

		const code = runForm(["--help"], ui, { readFile, stdin: { isTTY: true } });

		expect(code).toBe(0);
		expect(readFile).not.toHaveBeenCalled();
		expect(ui.print.mock.calls[0][0]).toContain("Usage:");
	});
});

describe("Form command errors", () => {
	test("Asks for a file or piped input when stdin is a terminal", () => {
		const ui = createUi();
		const readFile = vi.fn();
		const writeError = vi.fn();

		const code = runForm([], ui, { readFile, stdin: { isTTY: true }, writeError });

		expect(code).toBe(1);
		expect(readFile).not.toHaveBeenCalled();
		expect(writeError.mock.calls[0][0]).toContain("Provide a file or pipe a field list");
		expect(writeError.mock.calls[0][0]).toContain("Usage: npx @lewishowles/components form [file]");
		expect(ui.print).not.toHaveBeenCalled();
	});

	test("Names an unreadable file", () => {
		const ui = createUi();
		const writeError = vi.fn();
		const readFile = vi.fn(() => {
			throw new Error("ENOENT");
		});

		const code = runForm(["missing.txt"], ui, { readFile, writeError });

		expect(code).toBe(1);
		expect(writeError.mock.calls[0][0]).toContain('Could not read file "missing.txt": ENOENT');
		expect(ui.print).not.toHaveBeenCalled();
	});

	test("Preserves the parser's line and token error", () => {
		const ui = createUi();
		const readFile = vi.fn(() => "Email@email/not-a-type");
		const writeError = vi.fn();

		const code = runForm([], ui, { readFile, stdin: { isTTY: false }, writeError });

		expect(code).toBe(1);
		expect(writeError.mock.calls[0][0]).toContain(
			'Line 1, token "/not-a-type": Unknown field type.',
		);
		expect(ui.print).not.toHaveBeenCalled();
	});

	test("Reports empty piped input", () => {
		const ui = createUi();
		const readFile = vi.fn(() => "\n");
		const writeError = vi.fn();

		const code = runForm([], ui, { readFile, stdin: { isTTY: false }, writeError });

		expect(code).toBe(1);
		expect(writeError.mock.calls[0][0]).toContain("No fields provided.");
		expect(ui.print).not.toHaveBeenCalled();
	});
});

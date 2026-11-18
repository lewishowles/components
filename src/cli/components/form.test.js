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
		help: vi.fn((data) => data),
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

		const help = ui.help.mock.calls[0][0];
		const syntaxRows = help.sections.find((section) => section.heading === "Syntax").rows;
		const fieldRows = help.sections.find((section) => section.heading === "Field list").rows;
		const ruleRows = help.sections.find((section) => section.heading === "Types and rules").rows;
		const optionRows = help.sections.find((section) => section.heading === "Options").rows;

		const exampleRows = help.sections.find(
			(section) => section.heading === "Example fields.txt",
		).rows;

		for (const [symbol, name] of Object.entries(types)) {
			expect(ruleRows.find((row) => row.term === "Types").description).toContain(
				`/${symbol} ${name}`,
			);
		}

		for (const name of ruleNames) {
			if (name !== "custom") {
				expect(ruleRows.find((row) => row.term === "Rules").description).toContain(`!${name}`);
			}
		}

		expect(syntaxRows.find((row) => row.term === "").description).toBe(
			"Label@name/type!rule?help|placeholder~introduction<prefix>suffix#id",
		);
		expect(fieldRows.find((row) => row.term === "/type").description).toContain(
			"use a symbol or full type name",
		);
		expect(fieldRows.find((row) => row.term === "[A, B]").description).toBe("Options list");
		expect(fieldRows.find((row) => row.term === "=value").description).toBe("Default value");
		expect(fieldRows.find((row) => row.term === "\\").description).toBe("Escapes a marker");
		expect(ruleRows.find((row) => row.term === "Values").description).toContain("!same:password");
		expect(ruleRows.find((row) => row.term === "Values").description).toContain("!different:email");
		expect(ruleRows.find((row) => row.term === "Pattern").description).toContain(
			"!regexp:^\\d{4}$",
		);
		expect(ruleRows.find((row) => row.term === "Pattern").description).not.toContain("escape");
		expect(optionRows.find((row) => row.term === "--fields").description).toContain(
			"without the form-wrapper or submit handling",
		);
		expect(exampleRows.map((row) => row.description)).toEqual([
			"Account?Who will use this form",
			"Role@role/s[Admin, Editor]=Editor!r",
			"Email@email/e!r!email?We will send updates here",
		]);
		expect(help.examples).toEqual(["npx @lewishowles/components form fields.txt"]);
		expect(help.tagline).toBe(
			"Read one field per line from a file or piped input. Full Vue form by default.",
		);
		expect(help.usage).toBe("npx @lewishowles/components form [file] [--fields]");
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
		expect(ui.help).toHaveBeenCalledOnce();
		expect(ui.print).toHaveBeenCalledWith(ui.help.mock.results[0].value);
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

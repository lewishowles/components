import { describe, expect, test, vi } from "vite-plus/test";
import { capitalise } from "@lewishowles/helpers/string";
import {
	_test,
	generatePattern,
	lookupPattern,
	parsePatternArguments,
	printPatterns,
} from "./pattern.js";
import { patterns } from "./patterns.js";

// The private helper under test.
const { getPatternItems } = _test;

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
		options: { colour: false, unicode: true, width: 80, ...options },
		print: vi.fn(),
		text: vi.fn((_role, value) => value),
	};
}

describe("parsePatternArguments", () => {
	test("Returns null name and both flags false when no args are given", () => {
		const { flags, name } = parsePatternArguments([]);

		expect(name).toBe(null);
		expect(flags.help).toBe(false);
		expect(flags.list).toBe(false);
	});

	test("Sets list flag with --list", () => {
		const { flags } = parsePatternArguments(["--list"]);

		expect(flags.list).toBe(true);
	});

	test("Sets list flag with -l shorthand", () => {
		const { flags } = parsePatternArguments(["-l"]);

		expect(flags.list).toBe(true);
	});

	test("Sets help flag with --help", () => {
		const { flags } = parsePatternArguments(["--help"]);

		expect(flags.help).toBe(true);
	});

	test("Sets help flag with -h shorthand", () => {
		const { flags } = parsePatternArguments(["-h"]);

		expect(flags.help).toBe(true);
	});

	test("Collects the pattern name", () => {
		const { name } = parsePatternArguments(["login-form"]);

		expect(name).toBe("login-form");
	});

	test("Ignores unknown flags", () => {
		const { flags, name } = parsePatternArguments(["--unknown", "login-form"]);

		expect(name).toBe("login-form");
		expect(flags.help).toBe(false);
		expect(flags.list).toBe(false);
	});
});

describe("generatePattern", () => {
	const pattern = {
		name: "test-pattern",
		label: "Test pattern",
		summary: "A test pattern.",
		stability: "illustrative",
		template: '<form-wrapper>\n  <form-field name="name">Name</form-field>\n</form-wrapper>',
	};

	test("Starts with a blank line", () => {
		const output = generatePattern(pattern);

		expect(output.startsWith("\n")).toBe(true);
	});

	test("Includes a stability comment on the second line", () => {
		const output = generatePattern(pattern);
		const secondLine = output.split("\n")[1];

		expect(secondLine).toMatch(/^<!--/);
		expect(secondLine).toContain("[illustrative]");
	});

	test("Includes the template after the stability comment", () => {
		const output = generatePattern(pattern);
		const lines = output.split("\n");

		expect(lines.slice(2).join("\n")).toBe(pattern.template);
	});
});

describe("patterns", () => {
	test("contains the consolidated pattern roster", () => {
		const names = patterns.map((pattern) => pattern.name);

		expect(names).toEqual(["data-table-example", "data-table-server-example", "form-example"]);
	});

	test("server data table example handles stale requests and validates responses", () => {
		const pattern = patterns.find(({ name }) => name === "data-table-server-example");

		expect(pattern.template).toContain("new AbortController()");
		expect(pattern.template).toContain("onCleanup(() => controller.abort())");
		expect(pattern.template).toContain("{ signal }");
		expect(pattern.template).toContain("isObject(result)");
	});
});

describe("lookupPattern", () => {
	test("Returns a pattern for a known name", () => {
		const firstName = patterns[0].name;
		const pattern = lookupPattern(firstName);

		expect(pattern.name).toBe(firstName);
	});
});

describe("getPatternItems", () => {
	test("Returns one item per pattern", () => {
		const items = getPatternItems();

		expect(items).toHaveLength(patterns.length);
	});

	test("Items are sorted alphabetically by name", () => {
		const items = getPatternItems();
		const names = items.map((item) => item.name);

		expect(names).toEqual([...names].sort());
	});

	test("Each item has name, category, and summary", () => {
		const items = getPatternItems();

		for (const item of items) {
			expect(item).toHaveProperty("name");
			expect(item).toHaveProperty("category");
			expect(item).toHaveProperty("summary");
		}
	});
});

describe("printPatterns", () => {
	test("prints every pattern grouped under its category", () => {
		const ui = createUi();

		printPatterns(ui);

		const output = ui.print.mock.calls[0][0];
		const categories = [...new Set(patterns.map(({ category }) => capitalise(category)))];

		for (const category of categories) {
			expect(output).toContain(category);
		}

		for (const pattern of patterns) {
			expect(output).toContain(pattern.name);
		}
	});

	test("prints the usage hint", () => {
		const ui = createUi();

		printPatterns(ui);

		expect(ui.print.mock.calls[0][0]).toContain("pattern <name>");
	});
});

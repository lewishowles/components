import { describe, expect, test, vi } from "vite-plus/test";
import { _test, buildTemplateAttributes, printExamples } from "./index.js";

// The private helper under test.
const { getExampleItems } = _test;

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
	};
}

describe("getExampleItems", () => {
	test("Returns example items for a component", () => {
		const items = getExampleItems({
			examples: [
				{
					name: "default",
					summary: "A default example.",
				},
				{
					name: "icon",
					summary: "An icon example.",
				},
			],
		});

		expect(items).toEqual([
			{
				name: "default",
				summary: "A default example.",
			},
			{
				name: "icon",
				summary: "An icon example.",
			},
		]);
	});
});

describe("buildTemplateAttributes", () => {
	test("Returns an empty array for an empty snippet", () => {
		expect(buildTemplateAttributes({})).toEqual([]);
	});

	test("Renders an inline prop as a plain string attribute", () => {
		const attrs = buildTemplateAttributes({
			props: { class: { value: "button--primary", isInline: true } },
		});

		expect(attrs).toEqual(['class="button--primary"']);
	});

	test("Renders a variable prop as a v-bind attribute", () => {
		const attrs = buildTemplateAttributes({
			props: { pressed: { value: "isMuted", isVariable: true } },
		});

		expect(attrs).toEqual([':pressed="isMuted"']);
	});

	test("Renders a boolean true prop as a bare attribute", () => {
		const attrs = buildTemplateAttributes({
			props: { reactive: { value: true, type: "boolean" } },
		});

		expect(attrs).toEqual(["reactive"]);
	});

	test("Renders a boolean false prop as a bound false attribute", () => {
		const attrs = buildTemplateAttributes({
			props: { disabled: { value: false, type: "boolean" } },
		});

		expect(attrs).toEqual([':disabled="false"']);
	});

	test("Renders an undecorated prop as a bound expression", () => {
		const attrs = buildTemplateAttributes({
			props: { href: { value: "/home" } },
		});

		expect(attrs).toEqual([':href="/home"']);
	});

	test("Converts camelCase prop names to kebab-case", () => {
		const attrs = buildTemplateAttributes({
			props: { iconOnly: { value: true, type: "boolean" } },
		});

		expect(attrs).toEqual(["icon-only"]);
	});

	test("Renders an event as an @event attribute", () => {
		const attrs = buildTemplateAttributes({
			events: { click: { value: "handleClick" } },
		});

		expect(attrs).toEqual(['@click="handleClick"']);
	});

	test("Orders props before events", () => {
		const attrs = buildTemplateAttributes({
			props: { class: { value: "btn", isInline: true } },
			events: { click: { value: "handleClick" } },
		});

		expect(attrs).toEqual(['class="btn"', '@click="handleClick"']);
	});
});

describe("printExamples", () => {
	test("prints each example with its summary", () => {
		const ui = createUi();

		printExamples(
			{
				name: "ui-button",
				examples: [
					{ name: "default", summary: "A standard button." },
					{ name: "icon", summary: "A button with an icon." },
				],
			},
			ui,
		);

		const output = ui.print.mock.calls[0][0];

		expect(output).toContain("ui-button");
		expect(output).toContain("default");
		expect(output).toContain("A standard button.");
		expect(output).toContain("icon");
		expect(output).toContain("A button with an icon.");
	});

	test("prints the usage hint with the component name", () => {
		const ui = createUi();

		printExamples(
			{ name: "ui-button", examples: [{ name: "default", summary: "A standard button." }] },
			ui,
		);

		expect(ui.print.mock.calls[0][0]).toContain("snippet ui-button <example>");
	});
});
